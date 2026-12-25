'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ASSET_CATALOG, DEFAULT_SYMBOLS, QUESTIONS, TIME_WINDOWS } from '@/lib/catalog';
import { assignSlots, MAX_ASSETS } from '@/lib/colors';
import { shortDate } from '@/lib/i18n';
import { computeCorrelationMatrix } from '@/lib/math';
import type { PanelState, TimeWindow } from '@/lib/types';
import { AssetSearch } from './AssetSearch';
import { CorrelationMatrix, Highlights } from './CorrelationMatrix';
import { useMarketData } from './DataProvider';
import { usePrefs } from './Prefs';
import { PriceChart } from './PriceChart';
import { ScaleLegend } from './ScaleLegend';
import { SidePanel } from './SidePanel';

const START = { symbols: DEFAULT_SYMBOLS, slots: assignSlots(DEFAULT_SYMBOLS) };

export function CorrelationsPage() {
  const { t, lang } = usePrefs();
  const { data, status, load } = useMarketData();
  // the colours travel with the selection: an asset keeps its own while it is displayed
  const [{ symbols, slots }, setShown] = useState(START);
  const [timeWindow, setTimeWindow] = useState<TimeWindow>(TIME_WINDOWS[2]);
  const [panel, setPanel] = useState<PanelState | null>(null);

  const change = useCallback((edit: (prev: string[]) => string[]) => {
    setShown((prev) => {
      const next = edit(prev.symbols);
      return { symbols: next, slots: assignSlots(next, prev.slots) };
    });
  }, []);
  // the assets displayed are read when they appear, and again if old when the visitor comes back
  useEffect(() => {
    const read = () => { if (document.visibilityState === 'visible') symbols.forEach(load); };
    symbols.forEach(load);
    document.addEventListener('visibilitychange', read);
    return () => document.removeEventListener('visibilitychange', read);
  }, [symbols, load]);

  const ready = useMemo(() => symbols.filter((sym) => data[sym]), [symbols, data]);
  const failed = symbols.filter((sym) => status[sym] === 'failed');
  const outdated = symbols.filter((sym) => status[sym] === 'outdated');
  const oldest = Math.min(...ready.map((sym) => data[sym].readAt ?? Infinity));
  const loading = symbols.some((sym) => !data[sym] && status[sym] !== 'failed');
  const matrix = useMemo(() => computeCorrelationMatrix(data, ready, timeWindow.days), [data, ready, timeWindow]);
  const name = (sym: string) => ASSET_CATALOG[sym].name[lang];

  // the keyboard goes back to the last button that opened the panel
  const opener = useRef<HTMLElement | null>(null);
  const open = useCallback((sym1: string, sym2: string) => {
    opener.current = document.activeElement as HTMLElement | null;
    setPanel({ sym1, sym2 });
  }, []);
  const close = useCallback(() => {
    setPanel(null);
    if (opener.current?.isConnected) opener.current.focus({ preventScroll: true });
  }, []);
  const remove = (sym: string) => {
    change((prev) => prev.filter((s) => s !== sym));
    if (panel && [panel.sym1, panel.sym2].includes(sym)) setPanel(null);
  };
  const ask = (pair: [string, string]) => {
    change((prev) => [...pair, ...prev.filter((s) => !pair.includes(s))].slice(0, MAX_ASSETS));
    open(...pair);
  };

  return (
    <div className={`page wide ${panel ? 'has-panel' : ''}`}>
      <header className="page-head"><h1>{t.corr.title}</h1><p>{t.corr.sub}</p></header>
      <div className="corr-layout">
        <div className="corr-main">
          <details className="card guide" open>
            <summary>{t.corr.guideTitle}</summary>
            <ol>{t.corr.guide.map(([title, text]) => <li key={title}><b>{title}</b><p>{text}</p></li>)}</ol>
            <Link href="/learn">{t.corr.guideMore}</Link>
          </details>

          <div className="questions">
            <p className="faint">{t.corr.questionsTitle}</p>
            <div>
              {QUESTIONS.map(({ id, pair }) => (
                <button key={id} onClick={() => ask(pair)}>{t.corr.questions[id]}</button>
              ))}
            </div>
          </div>

          <div className="controls">
            <div className="chips">
              {symbols.map((sym) => (
                <span key={sym} className={`chip ${status[sym] === 'failed' ? 'failed' : ''}`}>
                  <i style={{ background: `var(--s${slots[sym]})` }} />
                  {name(sym)}
                  {!data[sym] && status[sym] !== 'failed' && <span className="faint">…</span>}
                  <button onClick={() => remove(sym)} title={t.corr.remove(name(sym))} aria-label={t.corr.remove(name(sym))}>×</button>
                </span>
              ))}
              <AssetSearch selectedSymbols={symbols} onAdd={(sym) => change((prev) => [...prev, sym])} />
            </div>
            <div className="time-btns">
              {TIME_WINDOWS.map((tw) => (
                <button key={tw.id} aria-pressed={timeWindow.id === tw.id} onClick={() => setTimeWindow(tw)}>
                  {t.corr.windows[tw.id]}
                </button>
              ))}
            </div>
          </div>
          {failed.length > 0 && (
            <p className="notice">
              {t.corr.failed(failed.map(name).join(', '))}{' '}
              <button onClick={() => failed.forEach(load)}>{t.corr.retry}</button>
            </p>
          )}

          {outdated.length > 0 && (
            <p className="notice">
              {t.corr.outdated(outdated.map(name).join(', '))}{' '}
              <button onClick={() => outdated.forEach(load)}>{t.corr.retry}</button>
            </p>
          )}

          <section className="card">
            <h2>{t.corr.matrixTitle}</h2>
            <p className="card-sub">{t.corr.matrixSub}</p>
            {ready.length < 2 && loading
              ? <p className="empty">{t.corr.loading}</p>
              : <CorrelationMatrix matrix={matrix} symbols={ready} selected={panel} onSelect={open} />}
            {ready.length > 1 && <ScaleLegend />}
            {Number.isFinite(oldest) && <p className="faint read-at">{t.corr.readAt(shortDate(oldest, lang))}</p>}
          </section>

          {ready.length > 2 && !loading && (
            <section className="card">
              <h2>{t.corr.readTitle}</h2>
              <p className="card-sub">{t.corr.over[timeWindow.id]}. {t.corr.readNote}</p>
              <Highlights matrix={matrix} symbols={ready} onSelect={open} />
            </section>
          )}

          <section className="card">
            <h2>{t.corr.priceTitle}</h2>
            <p className="card-sub">{t.corr.priceSub}</p>
            {ready.length
              ? <PriceChart data={data} symbols={ready} slots={slots} timeWindow={timeWindow} />
              : <p className="empty">{loading ? t.corr.loading : t.corr.matrixEmpty}</p>}
          </section>
        </div>

        {panel && <SidePanel {...panel} data={data} timeWindow={timeWindow} onClose={close} />}
      </div>
    </div>
  );
}
