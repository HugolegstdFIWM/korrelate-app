'use client';

import Link from 'next/link';
import { inventedPair } from '@/lib/math';
import { usePrefs } from './Prefs';
import { ScaleLegend } from './ScaleLegend';

/** A small cloud of points, one day each, for a given correlation. */
function Cloud({ corr, className = '' }: { corr: number; className?: string }) {
  const { x, y } = inventedPair(corr, 34, 11);
  return (
    <svg className={className} viewBox="-40 -40 80 80" aria-hidden="true">
      <path className="s3" d="M-38 0H38M0 -38V38" />
      {x.map((e, i) => <circle key={i} className="f1" cx={(e * 14).toFixed(1)} cy={(-y[i] * 14).toFixed(1)} r="1.9" />)}
    </svg>
  );
}

// strength of each cell of the grid sketch, row by row
const GRID = [1, 0.7, 0.2, 0.45, 0.7, 1, 0.3, 0.15, 0.2, 0.3, 1, 0.6, 0.45, 0.15, 0.6, 1];

export function HomePage() {
  const { t } = usePrefs();
  return (
    <div className="home-page">
      <div className="home-hero">
        <p className="label">{t.home.welcome}</p>
        <h1 className="home-title">Korrelate</h1>
        <p className="home-display">{t.home.statement} <span>{t.home.detail}</span></p>
        <p className="home-sub">{t.home.text}</p>
      </div>

      {/* a sheet of glass: when the page scrolls, it slides over the name, which stays in place */}
      <div className="glass-sheet">
        <h2 className="label">{t.home.where}</h2>
        <div className="doors">
          <Link href="/learn" className="door">
            <div className="door-top sketch">
              <Cloud corr={-0.9} /><Cloud corr={0} /><Cloud corr={0.9} />
            </div>
            <div className="door-body">
              <span className="door-tag">{t.home.learnTag}</span>
              <h3>{t.home.learnTitle}</h3>
              <p>{t.home.learnText}</p>
              <span className="door-open">{t.home.open} →</span>
            </div>
          </Link>
          <Link href="/correlations" className="door">
            <div className="door-top sketch">
              <svg viewBox="0 0 250 80" aria-hidden="true">
                <path className="s3" d="M0 10H150M0 40H150M0 70H150" />
                <path className="s1" strokeWidth="1.8" d="M0 52 15 47 30 50 45 38 60 41 75 30 90 34 105 22 120 27 135 15 150 18" />
                <path className="s2" strokeWidth="1.8" d="M0 52 15 50 30 54 45 45 60 49 75 40 90 45 105 36 120 42 135 31 150 35" />
                {GRID.map((share, i) => (
                  <rect key={i} className="f1" opacity={share * 0.85} x={174 + (i % 4) * 19} y={3 + Math.floor(i / 4) * 19} width="16" height="16" rx="2.5" />
                ))}
              </svg>
            </div>
            <div className="door-body">
              <h3>{t.home.corrTitle}</h3>
              <p>{t.home.corrText}</p>
              <span className="door-open">{t.home.open} →</span>
            </div>
          </Link>
          <div className="door is-soon">
            <div className="door-top sketch">
              <svg viewBox="0 0 250 80" aria-hidden="true">
                <rect className="s2" x="95" y="10" width="60" height="60" rx="8" strokeDasharray="4 5" strokeWidth="1.6" />
                <path className="s2" strokeWidth="1.8" d="M125 28V52M113 40H137" />
              </svg>
            </div>
            <div className="door-body">
              <h3>{t.nav.soon}</h3>
              <p>{t.home.soonText}</p>
            </div>
          </div>
        </div>

        <h2 className="label">{t.home.ideaTitle}</h2>
        <div className="ideas">
          {t.home.ideas.map(([title, text], i) => (
            <div key={title} className="idea">
              <Cloud corr={[0.9, 0, -0.9][i]} className="sketch" />
              <div><h3>{title}</h3><p>{text}</p></div>
            </div>
          ))}
        </div>
        <ScaleLegend />
      </div>
    </div>
  );
}
