import { ASSET_CATALOG } from '../catalog';
import { describe, it, expect } from 'vitest';
import {
  alignOnDates, computeCorrelationMatrix, computeRollingCorrelation, getReturns, inventedPair,
  MIN_CHANGES, mixRisk, pairStats, pearsonCorr, plausibleRange, rollingExtremes, standouts, strengthOf,
} from '../math';
import { TEXT } from '../i18n';
import type { AssetData, DataStore } from '../types';

const DAY = 86_400_000;
const START = Date.parse('2025-01-06'); // a Monday

/** `count` calendar days of prices built from `change(day)`; weekends are left out on demand. */
function series(count: number, change: (day: number) => number, weekends = true): AssetData {
  const out: AssetData = { dates: [], prices: [] };
  let price = 100;
  for (let day = 0; day < count; day++) {
    price *= Math.exp(change(day));
    if (!weekends && day % 7 >= 5) continue;
    out.dates.push(new Date(START + day * DAY).toISOString().slice(0, 10));
    out.prices.push(price);
  }
  return out;
}
const wave = (day: number) => Math.sin(day * 1.7) / 50;

describe('pearsonCorr', () => {
  it('is 1 for identical series and -1 for opposite ones', () => {
    expect(pearsonCorr([1, 2, 3, 4], [1, 2, 3, 4])).toBeCloseTo(1, 5);
    expect(pearsonCorr([1, 2, 3, 4], [4, 3, 2, 1])).toBeCloseTo(-1, 5);
  });
  it('is undefined, not zero, for a series that does not vary', () => {
    expect(pearsonCorr([1, 1, 1], [1, 2, 3])).toBeNull();
    expect(pearsonCorr([0, 0, 0], [1, 2, 3])).toBeNull();
    // a price that grows by the same rate every day: only rounding noise is left
    const steady = getReturns(Array.from({ length: 50 }, (_, i) => 100 * 1.01 ** i));
    expect(pearsonCorr(steady, steady.map((_, i) => Math.sin(i)))).toBeNull();
  });
  it('is 0 for a curve that is fully linked but not in a straight line', () => {
    expect(pearsonCorr([-2, -1, 0, 1, 2], [4, 1, 0, 1, 4])).toBeCloseTo(0, 12);
  });
});

describe('getReturns', () => {
  it('returns log returns', () => {
    const returns = getReturns([100, 110, 99]);
    expect(returns).toHaveLength(2);
    expect(returns[0]).toBeCloseTo(Math.log(1.1), 10);
  });
});

describe('dates', () => {
  const store: DataStore = { stock: series(300, wave, false), coin: series(300, wave) };

  it('compares the same days when one asset also trades on weekends', () => {
    // the two follow exactly the same path: paired by position, this fell close to zero
    expect(pairStats(store, 'stock', 'coin', 365)!.corr).toBeCloseTo(1, 6);
    expect(computeCorrelationMatrix(store, ['stock', 'coin'], 90).stock.coin).toBeCloseTo(1, 6);
  });

  it('keeps only shared dates, over calendar days', () => {
    const { dates, prices } = alignOnDates(store, ['coin', 'stock'], 30);
    expect(dates.every((d) => store.stock.dates.includes(d))).toBe(true);
    expect(dates.length).toBeLessThanOrEqual(23);
    expect(prices.coin).toHaveLength(dates.length);
  });

  it('ignores an unknown asset', () => {
    expect(alignOnDates(store, ['nope']).dates).toEqual([]);
    expect(pairStats(store, 'stock', 'nope', 30)).toBeNull();
  });
});

describe('computeCorrelationMatrix', () => {
  it('is symmetric, with 1 on the diagonal', () => {
    const store = { a: series(100, wave), b: series(100, (d) => Math.cos(d) / 60) };
    const m = computeCorrelationMatrix(store, ['a', 'b'], 90);
    expect(m.a.a).toBe(1);
    expect(m.a.b).toBe(m.b.a);
  });
  it('gives null, not zero, when two assets share no date', () => {
    const late = series(20, wave);
    late.dates = late.dates.map((d) => d.replace('2025', '1999'));
    expect(computeCorrelationMatrix({ a: series(20, wave), late }, ['a', 'late'], 30).a.late).toBeNull();
  });
});

describe('computeRollingCorrelation', () => {
  const store = { a: series(200, wave), b: series(200, (d) => Math.cos(d) / 60) };
  it('has points on the 30-day view, all inside the period', () => {
    const rolling = computeRollingCorrelation(store, 'a', 'b', 30);
    expect(rolling).toHaveLength(31);
    expect(rolling.at(-1)!.date).toBe(store.a.dates.at(-1));
    expect(rolling.every((p) => p.value !== null && Math.abs(p.value) <= 1)).toBe(true);
  });
});

describe('the Learn page', () => {
  it('draws exactly the correlation it announces', () => {
    for (const r of [-1, -0.6, 0, 0.35, 0.8, 1]) {
      const { x, y } = inventedPair(r);
      expect(pearsonCorr(x, y)).toBeCloseTo(r, 6);
    }
  });
  it('the mix moves as announced', () => {
    for (const r of [-0.6, 0, 0.8]) {
      const { x, y } = inventedPair(r);
      const mix = x.map((e, i) => (e + y[i]) / 2);
      expect(Math.sqrt(mix.reduce((s, e) => s + e * e, 0) / mix.length)).toBeCloseTo(mixRisk(r), 6);
    }
  });
  it('reads the bands the same way on both sides of zero', () => {
    expect([0.1, 0.3, 0.6, 0.9].map(strengthOf)).toEqual(['none', 'loose', 'clear', 'strong']);
    expect(strengthOf(-0.6)).toBe(strengthOf(0.6));
  });
});

describe('catalog', () => {
  it('gives every asset a distinct short name, a valid colour and both languages', () => {
    const assets = Object.values(ASSET_CATALOG);
    expect(new Set(assets.map((a) => a.short)).size).toBe(assets.length);
    for (const a of assets) {
      expect(a.slot).toBeGreaterThanOrEqual(1);
      expect(a.slot).toBeLessThanOrEqual(8);
      expect(a.name.en && a.name.fr && a.desc.en && a.desc.fr).toBeTruthy();
    }
  });
});

describe('what a correlation does not say', () => {
  // B is always A minus 5: a perfect correlation, and never a day in the same direction
  const up = Array.from({ length: 12 }, (_, i) => (1 + (i % 4)) / 100);
  const path = (changes: number[]): AssetData => series(13, (d) => (d ? changes[d - 1] : 0));

  it('can be +1 when the two never rise together, and -1 when they always do', () => {
    const plus = pairStats({ a: path(up), b: path(up.map((u) => u - 0.05)) }, 'a', 'b', 365)!;
    expect(plus.corr).toBeCloseTo(1, 6);
    expect([plus.together, plus.moved]).toEqual([0, 12]);
    const minus = pairStats({ a: path(up), b: path(up.map((u) => 0.05 - u)) }, 'a', 'b', 365)!;
    expect(minus.corr).toBeCloseTo(-1, 6);
    expect([minus.together, minus.moved]).toEqual([12, 12]);
  });

  it('is therefore described against the usual day, never as "the same direction"', () => {
    for (const s of ['none', 'loose', 'clear', 'strong'] as const) for (const r of [0.9, -0.9]) {
      expect(TEXT.en.panel.verdict('A', 'B', r, s)).not.toMatch(/same (way|direction)|rose|fell/);
      expect(TEXT.fr.panel.verdict('A', 'B', r, s)).not.toMatch(/même sens|mont|baiss/);
    }
  });
});

describe('too few days', () => {
  it('gives no number at all below the minimum', () => {
    const cos = (d: number) => Math.cos(d) / 60;
    expect(pairStats({ a: series(3, wave), b: series(3, cos) }, 'a', 'b', 30)!.corr).toBeNull();
    expect(pairStats({ a: series(MIN_CHANGES, wave), b: series(MIN_CHANGES, cos) }, 'a', 'b', 30)!.corr).toBeNull();
    expect(pairStats({ a: series(MIN_CHANGES + 1, wave), b: series(MIN_CHANGES + 1, cos) }, 'a', 'b', 30)!.corr).not.toBeNull();
  });
  it('gives a plausible range that narrows with time', () => {
    const [low, high] = plausibleRange(0.5, 28); // atanh(0.5) = 0.5493, margin 1.96 / 5
    expect(low).toBeCloseTo(0.156, 3);
    expect(high).toBeCloseTo(0.736, 3);
    const long = plausibleRange(0.5, 750);
    expect(long[1] - long[0]).toBeLessThan(0.12);
    expect(plausibleRange(1, 30)[1]).toBeLessThanOrEqual(1);
  });
});

describe('rolling gaps', () => {
  it('leaves a hole where an asset did not move, instead of a zero', () => {
    const flat = series(80, (d) => (d > 20 && d < 60 ? 0 : wave(d)));
    const values = computeRollingCorrelation({ a: flat, b: series(80, (d) => Math.cos(d) / 60) }, 'a', 'b', 80).map((p) => p.value);
    expect(values).toContain(null);
    expect(values.at(-1)).not.toBeNull();
  });
});

describe('reading a grid', () => {
  const grid = (ab: number, ac: number, bc: number) => ({ a: { b: ab, c: ac }, b: { a: ab, c: bc }, c: { a: ac, b: bc } });
  it('finds the pair closest to zero among all of them, extremes included', () => {
    const picks = standouts(grid(0.7, 0.4, 0.1), ['a', 'b', 'c']);
    expect(picks.map((p) => [p.corr, p.is])).toEqual([[0.7, ['highest']], [0.1, ['lowest', 'closest']]]);
  });
  it('puts a number in the band of what is displayed', () => {
    expect(strengthOf(0.499)).toBe('clear'); // shown as 0.50
    expect(strengthOf(0.494)).toBe('loose'); // shown as 0.49
  });
});

describe('the counter-examples of the second review', () => {
  const build = (changes: number[]) => series(changes.length + 1, (d) => (d ? changes[d - 1] / 100 : 0));
  const x = [10, -10, ...Array(9).fill(1), ...Array(9).fill(-1)];
  const y = [10, -10, ...Array(9).fill(-1), ...Array(9).fill(1)];

  it('two large days outweigh eighteen small ones, and the verdict claims no frequency', () => {
    const s = pairStats({ a: build(x), b: build(y) }, 'a', 'b', 365)!;
    expect(s.corr).toBeCloseTo(182 / 218, 6);
    expect([s.together, s.moved]).toEqual([2, 20]);
    for (const lang of ['en', 'fr'] as const) for (const r of [0.9, -0.9]) for (const b of ['none', 'loose', 'clear', 'strong'] as const) {
      expect(TEXT[lang].panel.verdict('A', 'B', r, b)).not.toMatch(/often|usual|most|tend|better|souvent|habitude|plupart|meilleur/i);
    }
  });
  it('counts no day at all when the two take turns', () => {
    const turns = Array.from({ length: 20 }, (_, i) => (i % 4 < 2 ? 1 : -1));
    const s = pairStats({ a: build(turns.map((v, i) => (i % 2 ? 0 : v))), b: build(turns.map((v, i) => (i % 2 ? v : 0))) }, 'a', 'b', 365)!;
    expect(s.corr).not.toBeNull();
    expect(s.moved).toBe(0);
  });
  it('says why there is no number, and gives none on the diagonal either', () => {
    const data = { a: series(30, wave), flat: series(30, () => 0), short: series(5, wave) };
    expect(pairStats(data, 'a', 'flat', 365)).toMatchObject({ corr: null, missing: 'flat', n: 29 });
    expect(pairStats(data, 'a', 'short', 365)).toMatchObject({ corr: null, missing: 'days' });
    const matrix = computeCorrelationMatrix(data, ['a', 'flat'], 365);
    expect([matrix.a.a, matrix.flat.flat]).toEqual([1, null]);
  });
  it('dates the extremes of a rolling correlation, past its holes', () => {
    const p = (date: string, value: number | null) => ({ date, value });
    expect(rollingExtremes([p('d1', null), p('d2', 0.2), p('d3', -0.4), p('d4', 0.6)])).toEqual({ low: p('d3', -0.4), high: p('d4', 0.6) });
    expect(rollingExtremes([p('d1', null)])).toBeNull();
  });
});
