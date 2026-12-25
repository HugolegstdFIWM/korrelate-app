'use client';

import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { INK, ROLLING_COLOR } from '@/lib/colors';
import { shortDate, signed } from '@/lib/i18n';
import { rollingExtremes } from '@/lib/math';
import type { RollingPoint } from '@/lib/types';
import { usePrefs } from './Prefs';

export function RollingCorrChart({ rolling }: { rolling: RollingPoint[] }) {
  const { theme, lang, t } = usePrefs();
  const extremes = rollingExtremes(rolling);
  const say = (p: RollingPoint) => `${signed(p.value!, 2, lang)} (${shortDate(p.date, lang, true)})`;
  const range = extremes ? t.panel.rollingRange(say(extremes.low), say(extremes.high)) : '';
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !rolling.length) return;
    const ink = INK[theme];
    const withYear = Date.parse(rolling[rolling.length - 1].date) - Date.parse(rolling[0].date) > 370 * 86_400_000;
    Chart.defaults.font.family = "'IBM Plex Mono', ui-monospace, monospace";

    const chart = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        labels: rolling.map((r) => r.date),
        datasets: [{
          data: rolling.map((r) => r.value),
          borderColor: ROLLING_COLOR[theme], backgroundColor: ROLLING_COLOR[theme],
          borderWidth: 2, pointRadius: 0, pointHoverRadius: 4,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: ink.surface, borderColor: ink.axis, borderWidth: 1, displayColors: false,
            titleColor: ink.muted, bodyColor: ink.text, padding: 10,
            callbacks: {
              title: (items) => shortDate(rolling[items[0].dataIndex].date, lang, true),
              label: (item) => signed(item.parsed.y ?? 0, 2, lang),
            },
          },
        },
        scales: {
          x: {
            grid: { display: false }, border: { color: ink.axis },
            ticks: {
              color: ink.muted, maxTicksLimit: 4, autoSkipPadding: 14, maxRotation: 0, font: { size: 10 },
              callback: (_, i) => shortDate(rolling[i].date, lang, withYear),
            },
          },
          y: {
            min: -1, max: 1, border: { display: false },
            grid: { color: (c) => (c.tick?.value === 0 ? ink.muted : ink.grid) },
            ticks: { color: ink.muted, stepSize: 0.5, font: { size: 10 }, callback: (v) => signed(Number(v), 1, lang) },
          },
        },
        animation: { duration: 250 },
      },
    });
    return () => chart.destroy();
  }, [rolling, theme, lang]);

  return (
    <>
    <div className="chart-box">
      <canvas ref={canvasRef} role="img" aria-label={`${t.panel.rollingTitle} ${range}`} />
    </div>
    <p className="faint">{range}</p>
    </>
  );
}
