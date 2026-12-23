import Image from 'next/image';
import type { Campaign } from '@/lib/campaign';
import type { Winner } from '@/lib/winners';

export function WinnersView({ c, winners }: { c: Campaign; winners: Winner[] }) {
  const t = c.text, list = [...winners].reverse(); // newest first
  return (
    <main className="winners">
      <h1>{t.winnersTitle}</h1>
      <p className="winners__intro">{t.winnersIntro}</p>
      {!list.length ? (
        <div className="winners__empty"><p>{t.winnersEmpty}</p><a className="btn" href={`/${c.slug}/enter`}>{t.enter}</a></div>
      ) : (
        <ol className="wall">
          {list.map((w, k) => (
            <li key={w.display_name + k} className={w.photo_id ? 'winner' : 'winner winner--nophoto'}>
              <div className="arch">{w.photo_id ? <Image src={w.photo_id} fill sizes="(min-width: 900px) 30vw, 60vw" alt={`${w.display_name}, ${w.country}`} /> : <span aria-hidden="true">{w.display_name.charAt(0)}</span>}</div>
              <span className="winner__week">{w.week_label}</span>
              <h2>{w.display_name}</h2>
              <p>{w.country}</p>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
