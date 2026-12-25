'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { num, percent, signed } from '@/lib/i18n';
import { BANDS, inventedPair, mixRisk, pearsonCorr, strengthOf } from '@/lib/math';
import { DayCloud } from './DayCloud';
import { usePrefs } from './Prefs';
import { ScaleLegend } from './ScaleLegend';

function path(steps: number[]): string {
  let level = 0;
  const levels = [0, ...steps.map((s) => (level += s))];
  return levels.map((v, i) => `${i ? 'L' : 'M'}${((i / steps.length) * 320).toFixed(1)} ${(110 - v * 7).toFixed(1)}`).join('');
}

function Playground({ corr, setCorr }: { corr: number; setCorr: (v: number) => void }) {
  const { t, lang } = usePrefs();
  const { x, y } = useMemo(() => inventedPair(corr), [corr]);
  return (
    <div className="card">
      <div className="play-control">
        <label htmlFor="corr">{t.learn.slider}</label>
        <input id="corr" type="range" min={-1} max={1} step={0.05} value={corr}
          aria-valuetext={`${signed(corr, 2, lang)}, ${t.bands[strengthOf(corr)]}`}
          onChange={(e) => setCorr(Number(e.target.value))} />
      </div>
      <ScaleLegend value={corr} />
      <p className="play-says" aria-live="polite">{t.learn.playSays(corr, strengthOf(corr))}</p>
      <div className="play-charts">
        <figure>
          <figcaption>{t.learn.scatter}</figcaption>
          <DayCloud x={x} y={y} labelX={t.learn.assetA} labelY={t.learn.assetB} title={t.learn.scatter} />
        </figure>
        <figure>
          <figcaption>{t.learn.paths}</figcaption>
          <svg viewBox="0 0 320 220" role="img" aria-label={t.learn.paths}>
            <path className="axis" d="M0 110H320" />
            <path className="line-a" d={path(x)} />
            <path className="line-b" d={path(y)} />
          </svg>
          <p className="keys"><span><i style={{ background: 'var(--s1)' }} />{t.learn.assetA}</span><span><i style={{ background: 'var(--s2)' }} />{t.learn.assetB}</span></p>
        </figure>
      </div>
      <p className="faint">{t.quarters} {t.learn.invented}</p>
    </div>
  );
}

/** B is A squared, around its average: fully linked, and a correlation of exactly zero. */
const CURVE_X = Array.from({ length: 41 }, (_, i) => (i - 20) / 10);
const CURVE_MEAN = CURVE_X.reduce((s, x) => s + x * x, 0) / CURVE_X.length;
const CURVE_Y = CURVE_X.map((x) => x * x - CURVE_MEAN);

/** 18 small days in opposite ways, then two very large ones in the same way. */
const SMALL = Array.from({ length: 18 }, (_, i) => (i < 9 ? -1 : 1) * (0.4 + (i % 9) * 0.15));
const BIG = [-10, 10];

function BigDays() {
  const { t, lang } = usePrefs();
  const [big, setBig] = useState(true);
  const x = big ? [...SMALL, ...BIG] : SMALL;
  const y = big ? [...SMALL.map((v) => -v), ...BIG] : SMALL.map((v) => -v);
  return (
    <div className="card curve">
      <div>
        <h3>{t.learn.big[0]}</h3>
        <p>{t.learn.big[1]}</p>
        <label className="big-toggle"><input type="checkbox" checked={big} onChange={(e) => setBig(e.target.checked)} /> {t.learn.bigToggle}</label>
        <p aria-live="polite">{t.learn.slider} <b className="big-corr">{signed(pearsonCorr(x, y)!, 2, lang)}</b></p>
      </div>
      <DayCloud x={x} y={y} labelX={t.learn.assetA} labelY={t.learn.assetB} title={t.learn.big[0]} />
    </div>
  );
}

function Quiz() {
  const { t } = usePrefs();
  const [picked, setPicked] = useState<Record<number, number>>({});
  return (
    <ol className="quiz">
      {t.learn.quizList.map((item, i) => {
        const mine = picked[i];
        const done = mine !== undefined;
        return (
          <li key={i} className="card">
            <p className="quiz-q">{item.q}</p>
            <div className="quiz-answers">
              {item.a.map((answer, k) => (
                <button key={k} aria-pressed={mine === k}
                  className={done && k === item.right ? 'right' : done && k === mine ? 'wrong' : ''}
                  onClick={() => setPicked((prev) => ({ ...prev, [i]: k }))}>
                  <span aria-hidden="true">{done && k === item.right ? '✓' : done && k === mine ? '✕' : ''}</span>{answer}
                </button>
              ))}
            </div>
            <p className="quiz-why" aria-live="polite">
              {done && <><b>{mine === item.right ? t.learn.right : t.learn.wrong}</b> {item.why}</>}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

export function LearnPage() {
  const { t, lang } = usePrefs();
  const [corr, setCorr] = useState(0.8);
  const [before, share, after] = t.learn.mix(percent(mixRisk(corr), lang), signed(corr, 2, lang));
  const n = (v: number) => num(v, 1, lang);
  return (
    <div className="page">
      <header className="page-head"><h1>{t.learn.title}</h1><p>{t.learn.sub}</p></header>
      <div className="reading">
        <h2>{t.learn.what}</h2>
        {t.learn.whatText.map((p) => <p key={p}>{p}</p>)}

        <h2>{t.learn.play}</h2>
        <p>{t.learn.playText}</p>
        <Playground corr={corr} setCorr={setCorr} />

        <h2>{t.learn.bandsTitle}</h2>
        <p>{t.learn.bandsText}</p>
        <table className="bands">
          <tbody>
            <tr><th>{t.learn.band(n(0), n(BANDS.loose))}</th><td>{t.bands.none}</td></tr>
            <tr><th>{t.learn.band(n(BANDS.loose), n(BANDS.clear))}</th><td>{t.bands.loose}</td></tr>
            <tr><th>{t.learn.band(n(BANDS.clear), n(BANDS.strong))}</th><td>{t.bands.clear}</td></tr>
            <tr><th>{t.learn.band(n(BANDS.strong), null)}</th><td>{t.bands.strong}</td></tr>
          </tbody>
        </table>

        <h2>{t.learn.use}</h2>
        <p>{t.learn.useText}</p>
        <div className="card mix">
          <p>{before}<b>{share}</b>{after}</p>
          <div className="mix-bar"><i style={{ width: `${mixRisk(corr) * 100}%` }} /></div>
          <p className="faint">{t.learn.mixNote}</p>
        </div>

        <h2>{t.learn.traps}</h2>
        <div className="traps">
          {t.learn.trapList.map(([title, text]) => (
            <div key={title} className="card"><h3>{title}</h3><p>{text}</p></div>
          ))}
          <div className="card curve">
            <div><h3>{t.learn.curve[0]}</h3><p>{t.learn.curve[1]}</p></div>
            <DayCloud plain x={CURVE_X} y={CURVE_Y} labelX={t.learn.assetA} labelY={t.learn.assetB} title={t.learn.curve[0]} />
          </div>
          <BigDays />
        </div>

        <h2>{t.learn.quiz}</h2>
        <Quiz />

        <details className="method">
          <summary>{t.learn.method}</summary>
          <ul>{t.learn.methodList.map((line) => <li key={line}>{line}</li>)}</ul>
        </details>
        <Link href="/correlations" className="button">{t.learn.go} →</Link>
      </div>
    </div>
  );
}
