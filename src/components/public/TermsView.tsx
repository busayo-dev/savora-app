import type { Campaign } from '@/lib/campaign';

// Paragraphs written as "Heading: text" get a heading and a contents link; anything else stays a plain paragraph.
const split = (p: string) => { const m = p.match(/^([^:.]{3,40}?)\s?:\s+([\s\S]+)$/); return m ? { h: m[1], body: m[2].charAt(0).toUpperCase() + m[2].slice(1) } : { h: '', body: p }; };

export function TermsView({ c }: { c: Campaign }) {
  const t = c.text, parts = t.terms.map(split);
  return (
    <main className="terms">
      <div className="terms__head">
        <h1>{t.termsTitle}</h1>
        <p className="terms__note">{t.termsNote}</p>
        <nav aria-label={t.termsTitle}>{parts.map((p, i) => p.h && <a key={i} href={`#t${i}`}>{p.h}</a>)}</nav>
      </div>
      <div className="terms__body">
        {parts.map((p, i) => <section key={i} id={`t${i}`}>{p.h && <h2>{p.h}</h2>}<p>{p.body}</p></section>)}
      </div>
    </main>
  );
}
