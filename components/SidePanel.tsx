'use client';

import { useEffect, useMemo, useRef } from 'react';
import { ASSET_CATALOG } from '@/lib/catalog';
import { shortDate, signed } from '@/lib/i18n';
import { computeRollingCorrelation, pairStats, plausibleRange, strengthOf } from '@/lib/math';
import type { DataStore, TimeWindow } from '@/lib/types';
import { useMarketData } from './DataProvider';
import { DayCloud } from './DayCloud';
import { usePrefs } from './Prefs';
import { RollingCorrChart } from './RollingCorrChart';
import { ScaleLegend } from './ScaleLegend';

interface Props {
  sym1: string;
  sym2: string;
  data: DataStore;
  timeWindow: TimeWindow;
  onClose: () => void;
}

export function SidePanel({ sym1, sym2, data, timeWindow, onClose }: Props) {
  const { t, lang } = usePrefs();
  const { status } = useMarketData();
  const failed = [sym1, sym2].filter((sym) => status[sym] === 'failed');
  const [a, b] = [ASSET_CATALOG[sym1], ASSET_CATALOG[sym2]];
  const stats = useMemo(() => pairStats(data, sym1, sym2, timeWindow.days), [data, sym1, sym2, timeWindow]);
  const rolling = useMemo(() => computeRollingCorrelation(data, sym1, sym2, timeWindow.days), [data, sym1, sym2, timeWindow]);

  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape' && !e.defaultPrevented) onClose(); };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [onClose]);

  // On a small screen the panel covers the page: the keyboard goes into it.
  useEffect(() => {
    if (window.matchMedia('(max-width: 1100px)').matches) closeRef.current?.focus();
  }, [sym1, sym2]);

  const corr = stats?.corr ?? null;
  const [low, high] = stats && corr !== null ? plausibleRange(corr, stats.n) : [0, 0];
  const share = stats && stats.moved ? stats.together / stats.moved : 0.5;
  const date = (d: string) => shortDate(d, lang, true);

  return (
    <aside className="side-panel" aria-label={`${a.name[lang]} / ${b.name[lang]}`}>
      <div className="side-head">
        <h2>{a.name[lang]} <span>/</span> {b.name[lang]}</h2>
        <button ref={closeRef} className="theme-btn" onClick={onClose} title={t.panel.close} aria-label={t.panel.close}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
      </div>

      {!stats || corr === null ? <p className="empty">{failed.length ? t.corr.failed(failed.map((sym) => ASSET_CATALOG[sym].name[lang]).join(', '))
        : !data[sym1] || !data[sym2] ? t.corr.loading
        : <>{stats?.missing === 'flat' ? t.panel.flat : t.panel.tooFew}{stats && <><br />{t.panel.span(stats.n, date(stats.from), date(stats.to))}</>}</>}</p> : (
        <>
          <p className="faint">{t.corr.over[timeWindow.id]}. {t.panel.span(stats.n, date(stats.from), date(stats.to))}</p>
          <ScaleLegend value={corr} />
          <p className="side-verdict">{t.panel.verdict(a.name[lang], b.name[lang], corr, strengthOf(corr))}</p>
          {stats.n < 100 && (
            <p className="side-noise">{t.panel.range(stats.n, signed(low, 2, lang), signed(high, 2, lang), low < 0 && high > 0)}</p>
          )}

          <h3>{t.learn.scatter}</h3>
          <p className="side-days">{stats.moved ? <>{t.panel.days(stats.together, stats.moved)[0]}<b>{t.panel.days(stats.together, stats.moved)[1]}</b></> : t.panel.never}</p>
          {strengthOf(corr) !== 'none' && (corr > 0 ? share < 0.5 : share > 0.5) && <p className="side-text">{t.panel.paradox}</p>}
          <p className="side-text">{t.quarters}</p>
          <DayCloud x={stats.x} y={stats.y} labelX={a.name[lang]} labelY={b.name[lang]} title={`${t.learn.scatter}: ${a.name[lang]} / ${b.name[lang]}`} />

          {rolling.length > 1 && (
            <>
              <h3>{t.panel.rollingTitle}</h3>
              <p className="side-text">{t.panel.rollingSub}</p>
              <RollingCorrChart rolling={rolling} />
            </>
          )}
        </>
      )}

      <h3>{t.panel.why}</h3>
      <p className="side-text"><b>{a.name[lang]}</b> {a.desc[lang]}</p>
      <p className="side-text"><b>{b.name[lang]}</b> {b.desc[lang]}</p>
      <p className="side-cause">{t.panel.cause}</p>
    </aside>
  );
}
