'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { LANG_COOKIE, TEXT } from '@/lib/i18n';
import type { Lang, Theme } from '@/lib/types';

const THEME_KEY = 'korrelate-theme';

interface PrefsValue {
  lang: Lang;
  t: (typeof TEXT)['en'];
  setLang: (lang: Lang) => void;
  theme: Theme;
  toggleTheme: () => void;
}

const PrefsContext = createContext<PrefsValue | null>(null);

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs must be used inside PrefsProvider');
  return ctx;
}

/** Language and theme. The language comes from a cookie, so the server already writes the right one. */
export function PrefsProvider({ initialLang, children }: { initialLang: Lang; children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const [theme, setTheme] = useState<Theme>('light');

  // the script in <head> has already chosen the theme, before the first paint
  useEffect(() => {
    setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    document.documentElement.lang = next;
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
  }, []);

  const toggleTheme = useCallback(() => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem(THEME_KEY, next); } catch { /* private window */ }
    setTheme(next);
  }, []);

  const value = useMemo(
    () => ({ lang, t: TEXT[lang], setLang, theme, toggleTheme }),
    [lang, setLang, theme, toggleTheme]
  );
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}
