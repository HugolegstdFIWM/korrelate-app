'use client';

import { usePrefs } from './Prefs';

export function LegalPage() {
  const { t } = usePrefs();
  const n = t.notice;
  return (
    <div className="page legal">
      <header className="page-head"><h1>{n.title}</h1><p>{n.sub}</p></header>
      {n.sections.map(([title, paragraphs]) => (
        <section key={title}>
          <h2>{title}</h2>
          {paragraphs.map((text) => <p key={text}>{text}</p>)}
        </section>
      ))}
      <section>
        <h2>{n.credits}</h2>
        <p>{n.designCredit[0]}<a href="https://quantpad.ai/" target="_blank" rel="noopener">QuantPad</a>{n.designCredit[1]}</p>
        <p>{n.software}</p>
        <p>{n.code}</p>
      </section>
    </div>
  );
}
