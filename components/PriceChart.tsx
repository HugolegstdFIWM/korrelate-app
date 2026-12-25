'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Chart, { type Plugin } from 'chart.js/auto';
import { ASSET_CATALOG } from '@/lib/catalog';
import { DASHED, INK, SERIES } from '@/lib/colors';
import { num, shortDate } from '@/lib/i18n';
import { alignOnDates } from '@/lib/math';
import type { DataStore, TimeWindow } from '@/lib/types';
import { usePrefs } from './Prefs';

interface Props {
  data: DataStore;
  symbols: string[];
  slots: Record<string, number>;
  timeWindow: TimeWindow;
}

/** Puts one line forward and fades the others; with `null`, all are equal again. */
function highlight(chart: Chart<'line'>, colors: string[], active: number | null) {
  chart.data.datasets.forEach((set, i) => {
    const faded = active !== null && i !== active;
    set.borderColor = faded ? `${colors[i]}30` : colors[i]; // two more digits: the opacity
    set.borderWidth = i === active ? 3 : 2;
    set.order = i === active ? 0 : 1;
  });
  chart.update('none');
}

/** The name of each line at its end, moved apart when two lines finish close together. */
const endLabels: Plugin<'line'> = {
  id: 'endLabels',
  afterDatasetsDraw(chart) {
    const { ctx, chartArea } = chart;
    const GAP = 14;
    const ends = chart.data.datasets
      .map((set, i) => ({
        text: String(set.label), color: String(set.borderColor),
        y: chart.getDatasetMeta(i).data.at(-1)?.y ?? NaN,
        faded: String(set.borderColor) !== String(set.backgroundColor),
      }))
      .filter((e) => !Number.isNaN(e.y))
      .sort((a, b) => a.y - b.y);
    ends.forEach((e, i) => { if (i) e.y = Math.max(e.y, ends[i - 1].y + GAP); });
    for (let i = ends.length - 1; i >= 0; i--) {
      keepInside(ends, i, chartArea.bottom, GAP);
    }
    ctx.save();
    ctx.font = "500 11px 'IBM Plex Mono', monospace";
    ctx.textBaseline = 'middle';
    for (const e of ends) {
      ctx.fillStyle = e.color;
      ctx.beginPath();
      ctx.arc(chartArea.right + 11, e.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = String(chart.options.color);
      ctx.globalAlpha = e.faded ? 0.3 : 1;
      ctx.fillText(e.text, chartArea.right + 19, e.y);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  },
};

/** Pushes a label back up when it went below the chart. */
function keepInside(ends: { y: number }[], i: number, bottom: number, gap: number) {
  const max = i === ends.length - 1 ? bottom : ends[i + 1].y - gap;
  ends[i].y = Math.min(ends[i].y, max);
}

export function PriceChart({ data, symbols, slots, timeWindow }: Props) {
  const { theme, lang, t } = usePrefs();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart<'line'> | null>(null);
  // pointing at a name shows its line for a moment, a click keeps it
  const [pointed, setPointed] = useState<string | null>(null);
  const [kept, setKept] = useState<string | null>(null);
  const wanted = symbols.indexOf(pointed ?? kept ?? '');
  const active = wanted < 0 ? null : wanted;
  const colors = useMemo(() => symbols.map((sym) => SERIES[theme][slots[sym] - 1]), [symbols, slots, theme]);

  const { dates, levels } = useMemo(() => {
    const { dates, prices } = alignOnDates(data, symbols, timeWindow.days);
    return { dates, levels: symbols.map((sym) => (prices[sym] ?? []).map((p) => (p / prices[sym][0]) * 100)) };
  }, [data, symbols, timeWindow]);

  useEffect(() => {
    if (!canvasRef.current || !dates.length) return;
    const ink = INK[theme];
    Chart.defaults.font.family = "'IBM Plex Mono', ui-monospace, monospace";

    const chart = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        labels: dates,
        datasets: symbols.map((sym, i) => ({
          label: ASSET_CATALOG[sym].short,
          data: levels[i],
          borderColor: colors[i],
          backgroundColor: colors[i],
          borderDash: DASHED.has(slots[sym]) ? [7, 4] : [],
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 4,
        })),
      },
      options: {
        color: ink.text,
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { right: 72 } },
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: ink.surface, borderColor: ink.axis, borderWidth: 1,
            titleColor: ink.muted, bodyColor: ink.text, padding: 12, usePointStyle: true, boxHeight: 7,
            itemSort: (a, b) => (b.parsed.y ?? 0) - (a.parsed.y ?? 0),
            callbacks: {
              title: (items) => shortDate(dates[items[0].dataIndex], lang, true),
              label: (item) => ` ${item.dataset.label} ${num(item.parsed.y ?? 0, 1, lang)}`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false }, border: { color: ink.axis },
            ticks: {
              color: ink.muted, maxTicksLimit: 7, autoSkipPadding: 14, maxRotation: 0, font: { size: 11 },
              callback: (_, i) => shortDate(dates[i], lang, timeWindow.days > 365),
            },
          },
          y: {
            border: { display: false },
            grid: { color: (c) => (c.tick?.value === 100 ? ink.axis : ink.grid) },
            ticks: { color: ink.muted, font: { size: 11 }, maxTicksLimit: 7 },
          },
        },
        animation: { duration: 300 },
      },
      plugins: [endLabels],
    });
    chartRef.current = chart;
    return () => { chartRef.current = null; chart.destroy(); };
  }, [dates, levels, symbols, slots, colors, timeWindow, theme, lang]);

  // after the effect above, so that a chart drawn again keeps the line put forward
  useEffect(() => {
    if (chartRef.current) highlight(chartRef.current, colors, active);
  }, [active, colors, dates, levels, lang]);

  if (dates.length < 2) return <p className="empty">{t.corr.missing}</p>;
  const name = (sym: string) => ASSET_CATALOG[sym].name[lang];
  const span = t.corr.priceDates(shortDate(dates[0], lang, true), shortDate(dates[dates.length - 1], lang, true));
  /** The lowest or highest level, and its day. */
  const extreme = (level: number[], pick: typeof Math.min) => {
    const value = level.reduce((m, v) => pick(m, v));
    return `${num(value, 1, lang)} (${shortDate(dates[level.indexOf(value)], lang, true)})`;
  };
  return (
    <>
      <div className="line-names" role="group" aria-label={t.corr.lineNames}>
        {symbols.map((sym, i) => (
          <button key={sym} className={active !== null && i !== active ? 'faded' : ''} aria-pressed={kept === sym}
            onPointerEnter={(e) => { if (e.pointerType === 'mouse') setPointed(sym); }} onPointerLeave={() => setPointed(null)}
            onClick={() => { setPointed(null); setKept(kept === sym ? null : sym); }}>
            <svg width="18" height="4" aria-hidden="true">
              <path d="M0 2H18" stroke={colors[i]} strokeWidth="3" strokeDasharray={DASHED.has(slots[sym]) ? '5 3' : undefined} />
            </svg>
            {name(sym)}
          </button>
        ))}
        <span className="faint">{t.corr.lineHint}</span>
      </div>
      <div className="chart-box tall">
        <canvas ref={canvasRef} role="img" aria-label={`${t.corr.priceTitle}: ${symbols.map(name).join(', ')}. ${span}`} />
      </div>
      <p className="faint">{span}</p>
      <details className="figures">
        <summary>{t.corr.figures}</summary>
        <div className="matrix-wrap">
          <table>
            <thead><tr>{t.corr.figuresHead.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>
              {symbols.map((sym, i) => (
                <tr key={sym}>
                  <th scope="row">{name(sym)}</th>
                  <td>{num(levels[i][levels[i].length - 1], 1, lang)}</td>
                  <td>{extreme(levels[i], Math.min)}</td>
                  <td>{extreme(levels[i], Math.max)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
