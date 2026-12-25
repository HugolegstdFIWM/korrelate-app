'use client';

import { useMemo } from 'react';
import { ASSET_CATALOG } from '@/lib/catalog';
import { corrBackground } from '@/lib/colors';
import { signed } from '@/lib/i18n';
import { standouts, strengthOf } from '@/lib/math';
import type { PanelState } from '@/lib/types';
import { usePrefs } from './Prefs';

interface Props {
  matrix: Record<string, Record<string, number | null>>;
  symbols: string[];
  selected: PanelState | null;
  onSelect: (a: string, b: string) => void;
}

export function CorrelationMatrix({ matrix, symbols, selected, onSelect }: Props) {
  const { t, lang } = usePrefs();
  const name = (sym: string) => ASSET_CATALOG[sym].name[lang];

  if (symbols.length < 2) return <p className="empty">{t.corr.matrixEmpty}</p>;

  return (
    <div className="matrix-wrap">
      <table className="matrix">
        <thead>
          <tr>
            <td />
            {symbols.map((sym) => <th key={sym} scope="col" title={name(sym)}>{ASSET_CATALOG[sym].short}</th>)}
          </tr>
        </thead>
        <tbody>
          {symbols.map((row) => (
            <tr key={row}>
              <th scope="row">{name(row)}<small>{ASSET_CATALOG[row].short}</small></th>
              {symbols.map((col) => {
                const v = matrix[row]?.[col] ?? null;
                if (row === col) return <td key={col}><span className="cell diag" title={v === null ? t.corr.missing : t.corr.self}>{v === null ? '–' : 1}</span></td>;
                const on = selected && [selected.sym1, selected.sym2].includes(row) && [selected.sym1, selected.sym2].includes(col);
                // without a number the cell still opens: the panel says why
                const says = `${name(row)} / ${name(col)}: ${v === null ? t.corr.missing : `${signed(v, 2, lang)}, ${t.bands[strengthOf(v)]}`}`;
                return (
                  <td key={col}>
                    <button className={`cell ${v === null ? 'diag' : ''} ${on ? 'on' : ''}`} style={v === null ? undefined : { background: corrBackground(v) }}
                      title={says} aria-label={says} onClick={() => onSelect(row, col)}>
                      {v === null ? '–' : signed(v, 2, lang)}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface HighlightsProps {
  matrix: Props['matrix'];
  symbols: string[];
  onSelect: Props['onSelect'];
}

/** The pairs worth looking at first, written out. */
export function Highlights({ matrix, symbols, onSelect }: HighlightsProps) {
  const { t, lang } = usePrefs();
  const picks = useMemo(() => standouts(matrix, symbols), [matrix, symbols]);

  if (!picks.length) return null;
  return (
    <div className="highlights">
      {picks.map(({ a, b, corr, is }) => (
        <button key={a + b} onClick={() => onSelect(a, b)}>
          <span className="faint">{is.map((kind) => t.corr.standout[kind]).join(' · ')}</span>
          <b>{ASSET_CATALOG[a].name[lang]} · {ASSET_CATALOG[b].name[lang]}</b>
          <span><i>{signed(corr, 2, lang)}</i> {t.bands[strengthOf(corr)]}</span>
        </button>
      ))}
    </div>
  );
}
