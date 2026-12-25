'use client';

import Link from 'next/link';
import { usePrefs } from './Prefs';

export function Footer() {
  const { t } = usePrefs();
  return (
    <footer className="footer">
      <span>{t.legal} <Link href="/legal">{t.legalLink}</Link></span>
      <span>
        {t.author}{' '}
        <a href="https://www.linkedin.com/in/hugo-legrand-njal/" target="_blank" rel="noopener">Hugo Legrand</a>
        {' · '}{t.design}{' '}
        <a href="https://quantpad.ai/" target="_blank" rel="noopener">QuantPad</a>
      </span>
    </footer>
  );
}
