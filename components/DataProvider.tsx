'use client';

import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { retryDelay } from '@/lib/retry';
import type { AssetData, DataStore } from '@/lib/types';

/** `outdated`: older prices are on screen, and reading newer ones failed. */
type Status = 'loading' | 'ready' | 'failed' | 'outdated';

/** Prices older than this are read again when they are needed. */
const STALE = 60 * 60 * 1000;
/** The browser waits for a second try, but not longer than this. */
const PATIENCE = 3000;

interface DataContextValue {
  data: DataStore;
  status: Record<string, Status>;
  /** Reads the prices of an asset, unless recent ones are there or on their way. */
  load: (sym: string) => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function useMarketData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useMarketData must be used inside DataProvider');
  return ctx;
}

async function readPrices(sym: string): Promise<AssetData> {
  const url = `/api/market-data?symbol=${encodeURIComponent(sym)}`;
  let res = await fetch(url);
  if (!res.ok) {
    // Yahoo is sometimes slow to answer: one more try, when the server says it is worth it
    const wait = Math.max(1500, retryDelay(res.headers.get('Retry-After')) ?? 0);
    if (wait > PATIENCE) throw new Error(String(res.status));
    await new Promise((done) => setTimeout(done, wait));
    res = await fetch(url);
  }
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

/** Real prices only. An asset that cannot be read is reported missing, never replaced by invented prices. */
export function DataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<DataStore>({});
  const [status, setStatus] = useState<Record<string, Status>>({});
  const pending = useRef(new Set<string>());
  const readAt = useRef(new Map<string, number>());

  const load = useCallback(async (sym: string) => {
    const last = readAt.current.get(sym);
    if (pending.current.has(sym) || (last !== undefined && Date.now() - last < STALE)) return;
    pending.current.add(sym);
    const set = (value: Status) => setStatus((prev) => ({ ...prev, [sym]: value }));
    if (last === undefined) set('loading'); // otherwise the prices already there stay on screen
    try {
      const prices = await readPrices(sym);
      readAt.current.set(sym, Date.now());
      setData((prev) => ({ ...prev, [sym]: prices }));
      set('ready');
    } catch {
      set(last === undefined ? 'failed' : 'outdated');
    } finally {
      pending.current.delete(sym);
    }
  }, []);

  return <DataContext.Provider value={{ data, status, load }}>{children}</DataContext.Provider>;
}
