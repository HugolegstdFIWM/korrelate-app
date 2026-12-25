import { NextRequest, NextResponse } from 'next/server';
import { ASSET_CATALOG } from '@/lib/catalog';
import { readPrices } from '@/lib/prices';
import { retryDelay } from '@/lib/retry';
import type { AssetData } from '@/lib/types';

const TTL = 15 * 60 * 1000;
// Vercel keeps an answer 15 minutes for everyone, so that Yahoo is asked rarely.
const CACHE = { headers: { 'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600' } };

const cache = new Map<string, { payload: AssetData; expiresAt: number }>();
const pending = new Map<string, Promise<AssetData>>();
/** Yahoo asked us to slow down: nothing is sent before this time. */
let pausedUntil = 0;
/** After a failure the same asset waits, longer each time: 1 s, 2 s, 4 s... up to a minute. */
const failures = new Map<string, { count: number; until: number }>();

async function readFromYahoo(symbol: string): Promise<AssetData> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=3y`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Accept': 'application/json',
    },
    signal: AbortSignal.timeout(8000),
  });
  if (res.status === 429) {
    const wait = retryDelay(res.headers.get('Retry-After')) ?? 60_000;
    pausedUntil = Math.max(pausedUntil, Date.now() + wait);
  }
  if (!res.ok) throw new Error(`Yahoo returned ${res.status}`);
  const prices = readPrices(await res.json());
  if (!prices) throw new Error('no usable price in the answer');
  const payload = { ...prices, readAt: Date.now() };
  cache.set(symbol, { payload, expiresAt: Date.now() + TTL });
  return payload;
}

/** No answer for now. `Retry-After` tells the browser when it is worth asking again. */
function unavailable(waitUntil: number) {
  const seconds = Math.max(1, Math.ceil((waitUntil - Date.now()) / 1000));
  return NextResponse.json(
    { error: 'prices-unavailable' },
    { status: 503, headers: { 'Retry-After': String(seconds), 'Cache-Control': 'no-store' } }
  );
}

/** Three years of daily closing prices for one asset of the catalog. */
export async function GET(req: NextRequest) {
  const symbol = req.nextUrl.searchParams.get('symbol') ?? '';
  if (!Object.hasOwn(ASSET_CATALOG, symbol)) return NextResponse.json({ error: 'unknown-symbol' }, { status: 400 });

  const cached = cache.get(symbol);
  if (cached && Date.now() < cached.expiresAt) return NextResponse.json(cached.payload, CACHE);

  const waitUntil = Math.max(pausedUntil, failures.get(symbol)?.until ?? 0);
  if (Date.now() < waitUntil) return unavailable(waitUntil);

  // visitors who ask for the same asset at the same time share one request
  let request = pending.get(symbol);
  if (!request) {
    request = readFromYahoo(symbol)
      .then((payload) => { failures.delete(symbol); return payload; })
      .catch((err) => {
        const count = (failures.get(symbol)?.count ?? 0) + 1;
        failures.set(symbol, { count, until: Date.now() + Math.min(60_000, 1000 * 2 ** (count - 1)) });
        throw err;
      })
      .finally(() => pending.delete(symbol));
    pending.set(symbol, request);
  }
  try {
    return NextResponse.json(await request, CACHE);
  } catch (err) {
    // the detail stays in the server's log
    console.error(`market-data ${symbol}:`, err instanceof Error ? err.message : err);
    return unavailable(Math.max(pausedUntil, failures.get(symbol)?.until ?? 0));
  }
}
