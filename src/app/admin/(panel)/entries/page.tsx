import { requireUser } from '@/lib/auth';
import { admin } from '@/lib/supabase';
import { EntryTable, type Row } from '@/components/EntryTable';
import { AutoForm } from '@/components/admin/AutoForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Entries' };
const STATUSES = ['pending', 'approved', 'flagged', 'rejected'];
const COUNTRIES = ['Nigeria', 'Ghana', 'Algeria', 'DR Congo', 'South Africa', 'Other'];

export default async function Entries({ searchParams }: { searchParams: Promise<{ status?: string; country?: string }> }) {
  const u = await requireUser();
  const q = await searchParams;
  const db = admin();
  const status = q.status && STATUSES.includes(q.status) ? q.status : '';
  const country = q.country && COUNTRIES.includes(q.country) ? q.country : '';
  let query = db.from('entries').select('id, full_name, email, country, receipt_number, pack_code, media_path, media_type, status, created_at').order('created_at', { ascending: false }).limit(50);
  if (status) query = query.eq('status', status);
  if (country) query = query.eq('country', country);
  const countOf = (s: string) => {
    let c = db.from('entries').select('id', { count: 'exact', head: true });
    if (s) c = c.eq('status', s);
    if (country) c = c.eq('country', country);
    return c;
  };
  const tabs = ['', ...STATUSES];
  const [{ data }, ...counts] = await Promise.all([query, ...tabs.map(countOf)]);
  const list = data ?? [];
  const paths = list.filter((r) => r.media_type === 'image' && r.media_path).map((r) => r.media_path as string);
  const { data: signed } = paths.length ? await db.storage.from('entries').createSignedUrls(paths, 300) : { data: [] };
  const url = new Map<string, string>();
  for (const s of signed ?? []) if (s.path && s.signedUrl) url.set(s.path, s.signedUrl);
  const rows: Row[] = list.map((r) => ({ ...r, thumb: (r.media_path && url.get(r.media_path)) || undefined }));
  const href = (s: string) => { const p = new URLSearchParams({ ...(s && { status: s }), ...(country && { country }) }).toString(); return p ? `/admin/entries?${p}` : '/admin/entries'; };
  return (
    <>
      <div className="phead">
        <h1>Entries</h1>
        <AutoForm>
          {status && <input type="hidden" name="status" value={status} />}
          <label><span className="sr">Country</span><select name="country" defaultValue={country}><option value="">All countries</option>{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        </AutoForm>
      </div>
      <nav className="tabs" aria-label="Filter by status">
        {tabs.map((s, i) => <a key={s || 'all'} href={href(s)} aria-current={s === status ? 'page' : undefined}>{s || 'all'}{counts[i].count != null && <b>{counts[i].count}</b>}</a>)}
      </nav>
      <EntryTable rows={rows} masked={u.role === 'viewer'} />
      {rows.length === 50 && <p className="muted">Showing the newest 50. Use the filters to narrow the list.</p>}
    </>
  );
}
