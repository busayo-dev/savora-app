import type { Campaign } from '@/lib/campaign';
import { ui } from '@/data/ui';
import { Header } from './public/Header';
import { Track } from './Track';

export function CampaignShell({ c, children, preview = false }: { c: Campaign; children: React.ReactNode; preview?: boolean }) {
  const t = c.text, u = ui(c.locale), base = `/${c.slug}`;
  const closed = c.status === 'closed' || new Date(c.endsAt).getTime() < Date.now();
  return (
    <div className="campaign" lang={c.locale} style={c.theme as React.CSSProperties}>
      <Header slug={c.slug} text={t} t={u} endsAt={c.endsAt} closed={closed} />
      {!preview && <Track slug={c.slug} />}
      {children}
      <footer className="foot">
        <span className="mark" aria-hidden="true">SAVORA</span>
        <nav aria-label="Footer"><a href={`${base}/winners`}>{u.winners}</a><a href={`${base}/terms`}>{u.terms}</a></nav>
        <p>{t.footer}</p>
      </footer>
    </div>
  );
}
