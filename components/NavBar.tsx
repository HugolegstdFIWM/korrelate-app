'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { usePrefs } from './Prefs';

// The flags are drawn: Windows shows flag emojis as two letters.
const FLAGS = {
  fr: (
    <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">
      <path fill="#fff" d="M0 0h18v12H0z" /><path fill="#0055a4" d="M0 0h6v12H0z" /><path fill="#ef4135" d="M12 0h6v12h-6z" />
    </svg>
  ),
  en: (
    <svg width="18" height="12" viewBox="0 0 60 40" aria-hidden="true">
      <path fill="#012169" d="M0 0h60v40H0z" />
      <path stroke="#fff" strokeWidth="8" d="M0 0l60 40M60 0L0 40" /><path stroke="#c8102e" strokeWidth="4" d="M0 0l60 40M60 0L0 40" />
      <path stroke="#fff" strokeWidth="13" d="M30 0v40M0 20h60" /><path stroke="#c8102e" strokeWidth="8" d="M30 0v40M0 20h60" />
    </svg>
  ),
};

export function NavBar() {
  const pathname = usePathname();
  const { t, lang, setLang, theme, toggleTheme } = usePrefs();
  const other = lang === 'en' ? 'fr' : 'en';

  const tab = (href: string, label: string) => (
    <Link href={href} className={`nav-tab ${pathname === href ? 'active' : ''}`} aria-current={pathname === href ? 'page' : undefined}>
      {label}
    </Link>
  );

  return (
    <nav className="navbar">
      <Link href="/" className="nav-brand">
        <img src="/logo.png" alt="" width={24} height={24} />
        <span>Korrelate</span>
      </Link>
      <div className="nav-right">
        {tab('/learn', t.nav.learn)}
        {tab('/correlations', t.nav.correlations)}
        <span className="nav-tab is-soon">{t.nav.soon}</span>
        <div className="nav-tools">
          <button className="nav-lang" onClick={() => setLang(other)} title={t.nav.other} aria-label={t.nav.other}>
            {FLAGS[other]}{other.toUpperCase()}
          </button>
          <button className="theme-btn" onClick={toggleTheme} title={t.nav.theme} aria-label={t.nav.theme}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {theme === 'dark'
                ? <><circle cx="12" cy="12" r="5" /><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" /></>
                : <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />}
            </svg>
          </button>
        </div>
      </div>
    </nav>
  );
}
