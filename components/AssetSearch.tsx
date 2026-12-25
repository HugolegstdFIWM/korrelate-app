'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ASSET_CATALOG } from '@/lib/catalog';
import { MAX_ASSETS } from '@/lib/colors';
import { CATEGORY } from '@/lib/i18n';
import type { AssetInfo } from '@/lib/types';
import { usePrefs } from './Prefs';

interface Props {
  selectedSymbols: string[];
  onAdd: (sym: string) => void;
}

const plain = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function AssetSearch({ selectedSymbols, onAdd }: Props) {
  const { t, lang } = usePrefs();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const full = selectedSymbols.length >= MAX_ASSETS;

  // The whole list, by family, as soon as the field is opened: a beginner does not know what to type.
  const groups = useMemo(() => {
    const q = plain(query.trim());
    const found = new Map<AssetInfo['cat'], [string, AssetInfo][]>();
    for (const [sym, info] of Object.entries(ASSET_CATALOG)) {
      if (selectedSymbols.includes(sym)) continue;
      const text = plain(`${sym} ${info.short} ${info.name.en} ${info.name.fr} ${CATEGORY.en[info.cat]} ${CATEGORY.fr[info.cat]}`);
      if (text.includes(q)) found.set(info.cat, [...(found.get(info.cat) ?? []), [sym, info]]);
    }
    return Array.from(found);
  }, [query, selectedSymbols]);

  useEffect(() => {
    const outside = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', outside);
    return () => document.removeEventListener('mousedown', outside);
  }, []);

  const add = (sym: string) => { onAdd(sym); setQuery(''); setOpen(false); };

  return (
    <div className="search-wrap" ref={ref} onKeyDown={(e) => {
      // the list closes first; the panel behind it stays
      if (e.key === 'Escape' && open) { e.preventDefault(); setOpen(false); }
    }}>
      <div className="search-input-wrap">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.3-4.3" />
        </svg>
        <input
          placeholder={t.corr.add}
          aria-label={t.corr.add}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onKeyDown={(e) => { if (e.key === 'Enter' && query && !full && groups.length) add(groups[0][1][0][0]); }}
        />
      </div>
      {open && (
        <div className="search-dropdown">
          {full ? <p className="search-note">{t.corr.full(MAX_ASSETS)}</p>
            : !groups.length ? <p className="search-note">{t.corr.nothing}</p>
            : groups.map(([cat, items]) => (
              <div key={cat}>
                <p className="search-cat">{CATEGORY[lang][cat]}</p>
                {items.map(([sym, info]) => (
                  <button key={sym} className="search-item" onClick={() => add(sym)}>
                    <span>{info.name[lang]}</span><small>{info.short}</small>
                  </button>
                ))}
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
