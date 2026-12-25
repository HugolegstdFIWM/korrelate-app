import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { readPrices } from '../prices';
import { retryDelay } from '../retry';

const at = (iso: string) => Date.parse(iso) / 1000;
const LATER = Date.parse('2025-03-01');
function answer(rows: [string, unknown][], meta: object = {}) {
  return { chart: { result: [{
    meta: { exchangeTimezoneName: 'America/New_York', ...meta },
    timestamp: rows.map(([t]) => at(t)),
    indicators: { quote: [{ close: rows.map(([, c]) => c) }] },
  }] } };
}

describe('readPrices', () => {
  it('sorts the days and leaves out whatever is not a price', () => {
    const rows: [string, unknown][] = [
      ['2025-01-03T15:00Z', 110], ['2025-01-02T15:00Z', 100], ['2025-01-06T15:00Z', '120'],
      ['2025-01-07T15:00Z', null], ['2025-01-08T15:00Z', -5], ['2025-01-09T15:00Z', 0],
    ];
    expect(readPrices(answer(rows), LATER)).toEqual({ dates: ['2025-01-02', '2025-01-03'], prices: [100, 110] });
  });
  it('keeps the latest of two prices of the same day', () => {
    const rows: [string, unknown][] = [['2025-01-02T15:00Z', 100], ['2025-01-03T20:00Z', 112], ['2025-01-03T15:00Z', 110]];
    expect(readPrices(answer(rows), LATER)!.prices).toEqual([100, 112]);
  });
  it('uses the date of the exchange: midnight in London is the day before in UTC, in summer', () => {
    const rows: [string, unknown][] = [['2025-06-30T23:00Z', 1.1], ['2025-07-01T23:00Z', 1.2]];
    expect(readPrices(answer(rows, { exchangeTimezoneName: 'Europe/London' }), Date.parse('2025-08-01'))!.dates)
      .toEqual(['2025-07-01', '2025-07-02']);
  });
  it('leaves out a day whose session is still open, and keeps it once closed', () => {
    const rows: [string, unknown][] = [['2025-01-02T14:30Z', 100], ['2025-01-03T14:30Z', 110], ['2025-01-06T17:12Z', 90]];
    const meta = { currentTradingPeriod: { regular: { start: at('2025-01-06T14:30Z'), end: at('2025-01-06T21:00Z') } } };
    expect(readPrices(answer(rows, meta), Date.parse('2025-01-06T17:12Z'))!.prices).toEqual([100, 110]);
    expect(readPrices(answer(rows, meta), Date.parse('2025-01-06T22:00Z'))!.prices).toEqual([100, 110, 90]);
  });
  it('leaves out only today when the hours of the session are missing', () => {
    const rows: [string, unknown][] = [['2025-01-02T14:30Z', 100], ['2025-01-03T14:30Z', 110], ['2025-01-06T15:00Z', 90]];
    expect(readPrices(answer(rows), Date.parse('2025-01-06T16:00Z'))!.prices).toEqual([100, 110]);
    expect(readPrices(answer(rows), Date.parse('2025-01-07T16:00Z'))!.prices).toEqual([100, 110, 90]);
  });
  it('gives null without a time zone, rather than using the one of the server', () => {
    const rows: [string, unknown][] = [['2025-01-02T15:00Z', 100], ['2025-01-03T15:00Z', 110]];
    expect(readPrices(answer(rows, { exchangeTimezoneName: undefined }), LATER)).toBeNull();
  });
  it('gives null for an empty or broken answer', () => {
    for (const bad of [null, {}, { chart: { result: null } }, answer([]), answer([['2025-01-02T15:00Z', 1], ['2025-01-03T15:00Z', 2]], { exchangeTimezoneName: 'Nowhere/Land' })])
      expect(readPrices(bad, LATER)).toBeNull();
  });
});

describe('retryDelay', () => {
  it('reads seconds, a date, or nothing', () => {
    const now = Date.parse('2025-01-01T00:00:00Z');
    expect(retryDelay('1800', now)).toBe(1_800_000);
    expect(retryDelay('Wed, 01 Jan 2025 00:02:00 GMT', now)).toBe(120_000);
    expect(retryDelay(null, now)).toBeNull();
    expect(retryDelay('soon', now)).toBeNull();
  });
});

describe('the price route', () => {
  const ask = async (symbol: string) => {
    const { GET } = await import('../../app/api/market-data/route');
    return GET(new NextRequest(`http://localhost/api/market-data?symbol=${encodeURIComponent(symbol)}`));
  };
  const good = () => Response.json(answer([['2025-01-02T15:00Z', 100], ['2025-01-03T15:00Z', 110]]));
  beforeEach(() => { vi.resetModules(); vi.spyOn(console, 'error').mockImplementation(() => {}); });
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  it('refuses an unknown symbol without asking Yahoo', async () => {
    const yahoo = vi.fn(); vi.stubGlobal('fetch', yahoo);
    expect((await ask('NOPE')).status).toBe(400);
    expect(yahoo).not.toHaveBeenCalled();
  });
  it('asks once for visitors who arrive together, then answers from memory', async () => {
    const yahoo = vi.fn(async () => good()); vi.stubGlobal('fetch', yahoo);
    const answers = await Promise.all([ask('TLT'), ask('TLT'), ask('TLT')]);
    expect(answers.map((a) => a.status)).toEqual([200, 200, 200]);
    await ask('TLT');
    expect(yahoo).toHaveBeenCalledTimes(1);
  });
  it('keeps the detail of an error to itself, and can try again', async () => {
    const yahoo = vi.fn(async () => { throw new Error('secret detail'); }); vi.stubGlobal('fetch', yahoo);
    const failed = await ask('TLT');
    expect(failed.status).toBe(503);
    expect(failed.headers.get('Retry-After')).toBe('1');
    expect(await failed.json()).toEqual({ error: 'prices-unavailable' });
    // straight away: Yahoo is left alone. A little later: it is asked again.
    const back = vi.fn(async () => good()); vi.stubGlobal('fetch', back);
    expect((await ask('TLT')).status).toBe(503);
    expect(back).not.toHaveBeenCalled();
    const later = Date.now() + 1100;
    vi.spyOn(Date, 'now').mockReturnValue(later);
    expect((await ask('TLT')).status).toBe(200);
  });
  it('stops asking when Yahoo says to slow down', async () => {
    const yahoo = vi.fn(async () => new Response('', { status: 429, headers: { 'Retry-After': '1800' } }));
    vi.stubGlobal('fetch', yahoo);
    await ask('TLT');
    expect(Number((await ask('GC=F')).headers.get('Retry-After'))).toBeGreaterThan(1790);
    expect(yahoo).toHaveBeenCalledTimes(1);
  });
});
