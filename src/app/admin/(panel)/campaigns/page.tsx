import { requireUser } from '@/lib/auth';
import { admin } from '@/lib/supabase';
import { COOK_EN, THEMES, type Content } from '@/data/content';
import Image from 'next/image';
import { Icon } from '@/components/Icon';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Campaigns' };
const day = (d: string) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'Africa/Lagos' }).format(new Date(d));

export default async function Campaigns() {
  await requireUser(['admin']);
  const { data } = await admin().from('campaigns').select('id, slug, name, type, locale, status, ends_at, theme, content').order('created_at');
  return (
    <>
      <div className="phead"><h1>Campaigns</h1><a className="btn btn--small" href="/admin/campaigns/new"><Icon name="plus" size={16} />New campaign</a></div>
      {!data?.length && <p className="empty">No campaigns yet. Create the first one from a template.</p>}
      <ul className="camps">
        {(data ?? []).map((c) => {
          const t = (c.content ?? COOK_EN) as Content;
          return (
            <li key={c.id} className="camp" style={(c.theme ?? THEMES.red) as React.CSSProperties}>
              <a className="camp__art" href={`/admin/campaigns/${c.id}`} tabIndex={-1} aria-hidden="true"><Image src={t.hero.desktop.src} width={t.hero.desktop.width} height={t.hero.desktop.height} alt="" sizes="(min-width: 800px) 24rem, 92vw" /></a>
              <div className="camp__body">
                <span className={`badge badge--${c.status}`}>{c.status}</span>
                <h2><a href={`/admin/campaigns/${c.id}`}>{c.name}</a></h2>
                <dl><div><dt>Template</dt><dd>{c.type === 'code' ? 'Pack code' : 'Photo and receipt'}</dd></div><div><dt>Language</dt><dd>{c.locale === 'fr' ? 'French' : 'English'}</dd></div><div><dt>Closes</dt><dd>{day(c.ends_at)}</dd></div></dl>
                <div className="camp__go"><a className="btn btn--small" href={`/admin/campaigns/${c.id}`}>Edit and preview</a><a className="textlink" href={`/${c.slug}`} target="_blank">/{c.slug}</a></div>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
