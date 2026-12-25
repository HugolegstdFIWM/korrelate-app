import type { AssetData, DataStore, RollingPoint } from './types';

export const ROLLING_WINDOW = 30;
/** Below this many changes, no correlation is given: two changes always make exactly +1 or -1. */
export const MIN_CHANGES = 10;

export function getReturns(prices: number[]): number[] {
  return prices.slice(1).map((p, i) => Math.log(p / prices[i]));
}

/** Pearson's correlation, or `null` when a series does not vary: it is then undefined, not zero. */
export function pearsonCorr(x: number[], y: number[]): number | null {
  const n = Math.min(x.length, y.length);
  if (n < 2) return null;
  let mx = 0, my = 0;
  for (let i = 0; i < n; i++) { mx += x[i] / n; my += y[i] / n; }
  let sxy = 0, sxx = 0, syy = 0, x2 = 0, y2 = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[i] - mx, dy = y[i] - my;
    sxy += dx * dy; sxx += dx * dx; syy += dy * dy;
    x2 += x[i] * x[i]; y2 += y[i] * y[i];
  }
  // what is left of a constant series is rounding noise, tiny beside the values themselves
  if (sxx <= x2 * 1e-18 || syy <= y2 * 1e-18) return null;
  const corr = sxy / Math.sqrt(sxx * syy);
  return Number.isFinite(corr) ? Math.max(-1, Math.min(1, corr)) : null;
}

function daysBefore(date: string, days: number): string {
  return new Date(Date.parse(date) - days * 86_400_000).toISOString().slice(0, 10);
}

const indexes = new WeakMap<AssetData, Map<string, number>>();
/** Prices by date, built once per series. */
function priceIndex(asset: AssetData): Map<string, number> {
  let index = indexes.get(asset);
  if (!index) {
    index = new Map(asset.dates.map((d, i) => [d, asset.prices[i]]));
    indexes.set(asset, index);
  }
  return index;
}

export interface Aligned {
  dates: string[];
  prices: Record<string, number[]>;
}

/**
 * The prices of several assets on the dates they all share.
 *
 * Bitcoin trades seven days a week, stocks five, and holidays differ by country. Pairing the
 * series by position instead of by date compared different days: S&P 500 / Bitcoin read
 * -0.07 when it was +0.40.
 */
export function alignOnDates(data: DataStore, symbols: string[], days?: number): Aligned {
  const known = symbols.filter((s) => data[s]);
  if (!known.length) return { dates: [], prices: {} };

  const byDate = known.map((s) => priceIndex(data[s]));
  let dates = data[known[0]].dates.filter((d) => byDate.every((m) => m.has(d)));
  if (days !== undefined && dates.length) {
    const from = daysBefore(dates[dates.length - 1], days);
    dates = dates.filter((d) => d >= from);
  }
  const prices: Record<string, number[]> = {};
  known.forEach((s, k) => { prices[s] = dates.map((d) => byDate[k].get(d)!); });
  return { dates, prices };
}

export interface PairStats {
  corr: number | null;
  /** Why there is no correlation: too few shared days, or a price that did not vary. */
  missing: 'days' | 'flat' | null;
  /** Number of changes compared, each between two shared dates. */
  n: number;
  from: string;
  to: string;
  /** Changes in which both moved, and those in which they moved the same way. */
  moved: number;
  together: number;
  /** The changes themselves. */
  x: number[];
  y: number[];
}

/** Everything the page says about a pair comes from here, so that two places never disagree. */
export function pairStats(data: DataStore, a: string, b: string, days: number): PairStats | null {
  const { dates, prices } = alignOnDates(data, [a, b], days);
  if (dates.length < 2 || !prices[a] || !prices[b]) return null;
  const x = getReturns(prices[a]);
  const y = getReturns(prices[b]);
  let moved = 0, together = 0;
  x.forEach((change, i) => {
    if (change === 0 || y[i] === 0) return;
    moved++;
    if ((change > 0) === (y[i] > 0)) together++;
  });
  const enough = x.length >= MIN_CHANGES;
  const corr = enough ? pearsonCorr(x, y) : null;
  return { corr, missing: corr !== null ? null : enough ? 'flat' : 'days', n: x.length, from: dates[0], to: dates[dates.length - 1], moved, together, x, y };
}

/** `null` where a pair cannot be computed: a missing number is not a correlation of zero. */
export function computeCorrelationMatrix(
  data: DataStore,
  symbols: string[],
  days: number
): Record<string, Record<string, number | null>> {
  const matrix: Record<string, Record<string, number | null>> = {};
  // an asset is worth 1 with itself, except when its price never varies: it is then undefined
  for (const s of symbols) matrix[s] = { [s]: pairStats(data, s, s, days)?.corr == null ? null : 1 };
  symbols.forEach((a, i) => {
    for (const b of symbols.slice(i + 1)) {
      const corr = pairStats(data, a, b, days)?.corr ?? null;
      matrix[a][b] = corr;
      matrix[b][a] = corr;
    }
  });
  return matrix;
}

/**
 * The correlation of the last `window` shared sessions, day after day. The sessions before the
 * displayed period feed its first points; otherwise the 30-day view would have none.
 */
export function computeRollingCorrelation(
  data: DataStore,
  a: string,
  b: string,
  days: number,
  window = ROLLING_WINDOW
): RollingPoint[] {
  const { dates, prices } = alignOnDates(data, [a, b]);
  if (!prices[a] || !prices[b] || !dates.length) return [];
  const ra = getReturns(prices[a]);
  const rb = getReturns(prices[b]);
  const from = daysBefore(dates[dates.length - 1], days);
  const rolling: RollingPoint[] = [];
  for (let i = window; i <= ra.length; i++) {
    if (dates[i] < from) continue;
    rolling.push({ date: dates[i], value: pearsonCorr(ra.slice(i - window, i), rb.slice(i - window, i)) });
  }
  return rolling;
}

/**
 * Where the link could really be, given the number of days (95% interval, Fisher's method).
 * An order of magnitude: it supposes independent days and moves close to a bell curve.
 */
export function plausibleRange(corr: number, n: number): [number, number] {
  if (n <= 3) return [-1, 1];
  const z = Math.atanh(Math.max(-0.999999, Math.min(0.999999, corr)));
  const margin = 1.96 / Math.sqrt(n - 3);
  return [Math.tanh(z - margin), Math.tanh(z + margin)];
}

export type Strength = 'none' | 'loose' | 'clear' | 'strong';

/** Lower limits of the reading bands. A convention of this site, not a law: the Learn page says so. */
export const BANDS = { loose: 0.2, clear: 0.5, strong: 0.8 };

/** Read on the number as displayed, with two decimals: +0.50 on screen is always in the band of 0.50. */
export function strengthOf(corr: number): Strength {
  const size = Number(Math.abs(corr).toFixed(2));
  return size < BANDS.loose ? 'none' : size < BANDS.clear ? 'loose' : size < BANDS.strong ? 'clear' : 'strong';
}

export interface Pick { a: string; b: string; corr: number; is: ('highest' | 'lowest' | 'closest')[] }

/** The highest, the lowest and the closest to zero of all pairs. One pair may be two of them. */
export function standouts(matrix: Record<string, Record<string, number | null>>, symbols: string[]): Pick[] {
  const pairs: Pick[] = [];
  symbols.forEach((a, i) => symbols.slice(i + 1).forEach((b) => {
    const corr = matrix[a]?.[b] ?? null;
    if (corr !== null) pairs.push({ a, b, corr, is: [] });
  }));
  if (pairs.length < 2) return [];
  const best = (score: (p: Pick) => number) => pairs.reduce((m, p) => (score(p) > score(m) ? p : m));
  best((p) => p.corr).is.push('highest');
  best((p) => -p.corr).is.push('lowest');
  best((p) => -Math.abs(p.corr)).is.push('closest');
  return pairs.filter((p) => p.is.length).sort((p, q) => q.corr - p.corr);
}

/** The lowest and highest points of a rolling correlation, with their days. */
export function rollingExtremes(rolling: RollingPoint[]): { low: RollingPoint; high: RollingPoint } | null {
  const points = rolling.filter((p) => p.value !== null);
  if (!points.length) return null;
  const pick = (sign: number) => points.reduce((m, p) => (sign * p.value! > sign * m.value! ? p : m));
  return { low: pick(-1), high: pick(1) };
}

/** Volatility of a half-and-half mix, as a share of that of one asset, when both are as volatile. */
export function mixRisk(corr: number): number {
  return Math.sqrt(Math.max(0, (1 + corr) / 2));
}

/** Small seeded generator: the drawing is the same on the server, in the browser, at each visit. */
function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Two invented series whose correlation is exactly `corr`, for the Learn page. */
export function inventedPair(corr: number, n = 90, seed = 7): { x: number[]; y: number[] } {
  const next = seeded(seed);
  // a sum of uniforms is close enough to a bell curve, without Math.log or Math.cos
  const draw = () => Array.from({ length: n }, () => next() + next() + next() + next() - 2);
  const standard = (v: number[]) => {
    const mean = v.reduce((s, e) => s + e, 0) / n;
    const sd = Math.sqrt(v.reduce((s, e) => s + (e - mean) ** 2, 0) / n);
    return v.map((e) => (e - mean) / sd);
  };
  const x = standard(draw());
  const raw = standard(draw());
  const shared = raw.reduce((s, e, i) => s + e * x[i], 0) / n;
  const own = standard(raw.map((e, i) => e - shared * x[i]));
  const rest = Math.sqrt(1 - corr * corr);
  return { x, y: x.map((e, i) => corr * e + rest * own[i]) };
}
