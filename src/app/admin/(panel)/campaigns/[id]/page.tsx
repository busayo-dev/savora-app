import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { admin } from '@/lib/supabase';
import { getWinners } from '@/lib/winners';
import { COOK_EN, type Content } from '@/data/content';
import { CampaignEditor } from '@/components/admin/CampaignEditor';
import { Icon } from '@/components/Icon';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Edit campaign' };

export default async function EditCampaign({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string; saved?: string }> }) {
  await requireUser(['admin']);
  const { id } = await params;
  const q = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const db = admin();
  const { data: c } = await db.from('campaigns').select('*').eq('id', id).single();
  if (!c) notFound();
  let codes: string[] = [], unused = 0;
  if (c.type === 'code') {
    const { data } = await db.from('pack_codes').select('code').eq('campaign_id', id).is('used_at', null).order('code').limit(100);
    unused = data?.length ?? 0; codes = (data ?? []).slice(0, 5).map((r) => r.code);
  }
  const saved = { id, name: c.name, slug: c.slug, type: c.type, status: c.status, locale: c.locale, theme: c.theme, content: (c.content ?? COOK_EN) as Content, endDate: new Date(c.ends_at).toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' }) };
  return (
    <>
      <div className="phead">
        <div><a className="crumb" href="/admin/campaigns"><Icon name="left" size={16} />Campaigns</a><h1>{c.name}</h1></div>
        <a className="btn btn--small btn--ghost" href={`/${c.slug}`} target="_blank"><Icon name="out" size={16} />{c.status === 'draft' ? 'Open draft' : 'Open site'}</a>
      </div>
      <CampaignEditor key={JSON.stringify(saved)} saved={saved} winners={await getWinners(c.slug)}
        notice={q.created ? 'Created as a draft. Check the preview, then set the status to Live and save.' : q.saved ? 'Saved.' : undefined}
        extra={c.type === 'code' && <details className="codes"><summary>{unused} unused pack codes</summary><p>To try the entry form, use one of these: {codes.map((x) => <code key={x}>{x}</code>)}</p></details>} />
    </>
  );
}
