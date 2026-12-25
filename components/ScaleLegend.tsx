'use client';

import { num, signed } from '@/lib/i18n';
import { usePrefs } from './Prefs';

/** The −1 … +1 scale, with an optional mark at its real place. */
export function ScaleLegend({ value }: { value?: number }) {
  const { t, lang } = usePrefs();
  return (
    <div className={`scale ${value === undefined ? '' : 'marked'}`}>
      <div className="scale-bar">
        {value !== undefined && (
          <span className="scale-mark" style={{ left: `${(value + 1) * 50}%` }}><b>{signed(value, 2, lang)}</b></span>
        )}
      </div>
      <div className="scale-ends">
        <span><b>{num(-1, 0, lang)}</b> {t.scale.opposite}</span>
        <span><b>0</b> {t.scale.none}</span>
        <span>{t.scale.together} <b>+1</b></span>
      </div>
    </div>
  );
}
