import { usePrefs } from './Prefs';

/** One point per day. Blue quarters: both assets went the same way. Red quarters: opposite ways. */
export function DayCloud({ x, y, labelX, labelY, title, plain = false }: {
  x: number[]; y: number[]; labelX: string; labelY: string; title: string;
  /** Without the quarters, when they would only distract. */
  plain?: boolean;
}) {
  const { t } = usePrefs();
  // each asset has its own scale, so that a calm one and a wild one both fill the drawing
  const scale = (v: number[]) => 100 / (Math.max(...v.map(Math.abs)) || 1);
  const [kx, ky] = [scale(x), scale(y)];
  return (
    <svg className="day-cloud" viewBox="-126 -108 234 236" role="img" aria-label={title}>
      {!plain && <path className="same" d="M0 0H108V-108H0ZM0 0H-108V108H0Z" />}
      {!plain && <path className="against" d="M0 0H-108V-108H0ZM0 0H108V108H0Z" />}
      <path className="axis" d="M-108 0H108M0 -108V108" />
      {x.map((e, i) => <circle key={i} cx={(e * kx).toFixed(1)} cy={(-y[i] * ky).toFixed(1)} r={x.length > 300 ? 2 : 3} />)}
      {/* along each axis: falls, the name of the asset, rises. The second axis reads upwards. */}
      {[labelX, labelY].map((label, i) => (
        <g key={i} transform={i ? 'rotate(-90)' : undefined}>
          <text x="-108" y={i ? -115 : 122}>← {t.falls}</text>
          <text className="name" y={i ? -115 : 122} textAnchor="middle">{label}</text>
          <text x="108" y={i ? -115 : 122} textAnchor="end">{t.rises} →</text>
        </g>
      ))}
    </svg>
  );
}
