import type { AssetData } from './types';

const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/**
 * Reads an answer of Yahoo Finance. Nothing in it is trusted: anything that is not a real price
 * at a real time is left out, and the dates come out sorted, one price per day.
 * Returns `null` when nothing usable is left.
 */
export function readPrices(json: unknown, now = Date.now()): AssetData | null {
  const result = (json as { chart?: { result?: any[] } } | null)?.chart?.result?.[0];
  const times: unknown = result?.timestamp;
  const closes: unknown = result?.indicators?.quote?.[0]?.close;
  if (!Array.isArray(times) || !Array.isArray(closes)) return null;

  // The date of a session is the one at its exchange. In UTC, London midnight falls on the
  // day before all summer long, which shifted the currencies by a day.
  // Without its time zone the server's own would be used, and the dates would depend on the host.
  const timeZone: unknown = result.meta?.exchangeTimezoneName;
  if (typeof timeZone !== 'string' || !timeZone) return null;
  let day: Intl.DateTimeFormat;
  try {
    day = new Intl.DateTimeFormat('en-CA', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
    });
  } catch {
    return null;
  }

  // While a session is open its last price is not a closing price: that day is left out.
  // If the hours are not given, today's price is left out: nothing says that it is final.
  const session = result.meta?.currentTradingPeriod?.regular;
  const known = isNumber(session?.start) && isNumber(session?.end);
  const today = day.format(now);
  const provisional = (time: number) =>
    known ? now < session.end * 1000 && time >= session.start : day.format(time * 1000) >= today;

  // A day without a price is left out too. Repeating the previous price would invent a day
  // without any move, and pull every correlation towards zero.
  const rows = times
    .map((time, i) => ({ time, close: closes[i] }))
    .filter((r): r is { time: number; close: number } => isNumber(r.time) && isNumber(r.close) && r.close > 0)
    .filter((r) => !provisional(r.time))
    .sort((a, b) => a.time - b.time);

  // two prices on the same day: the latest wins
  const byDate = new Map(rows.map((r) => [day.format(r.time * 1000), r.close]));
  if (byDate.size < 2) return null;
  return { dates: Array.from(byDate.keys()), prices: Array.from(byDate.values()) };
}
