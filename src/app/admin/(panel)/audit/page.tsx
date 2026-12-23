import { requireUser } from '@/lib/auth';
import { admin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Audit log' };
const WORDS: Record<string, string> = { 'entry.submit': 'sent an entry', 'entry.view': 'viewed an entry', 'entry.approve': 'approved an entry', 'entry.reject': 'rejected an entry', 'entry.flag': 'flagged an entry', 'campaign.create': 'created a campaign', 'campaign.update': 'updated a campaign', 'campaign.publish': 'published a campaign', 'draw.run': 'ran a draw', 'winner.publish': 'published a winner', 'winner.unpublish': 'unpublished a winner' };
const zone = 'Africa/Lagos';

export default async function Audit() {
  await requireUser(['admin']);
  const { data } = await admin().from('audit_log').select('id, actor, action, entity, entity_id, metadata, created_at').order('created_at', { ascending: false }).limit(100);
  const days = new Map<string, NonNullable<typeof data>>();
  for (const r of data ?? []) {
    const d = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: zone }).format(new Date(r.created_at));
    days.set(d, [...(days.get(d) ?? []), r]);
  }
  return (
    <>
      <div className="phead"><div><h1>Audit log</h1><p className="muted">The last 100 actions. Nobody can edit or delete a row.</p></div></div>
      {!days.size && <p className="empty">Nothing has been recorded yet.</p>}
      {[...days].map(([d, list]) => (
        <section key={d}>
          <h2 className="subhead">{d}</h2>
          <ol className="audit panel">
            {list.map((r) => (
              <li key={r.id}>
                <time dateTime={r.created_at}>{new Intl.DateTimeFormat('en-GB', { timeStyle: 'short', timeZone: zone }).format(new Date(r.created_at))}</time>
                <div>
                  <p><strong>{r.actor}</strong> {WORDS[r.action] ?? r.action}</p>
                  <details><summary>Details</summary><p><code>{r.action}</code> {r.entity} {String(r.entity_id ?? '').slice(0, 8)} {Object.keys(r.metadata ?? {}).length ? JSON.stringify(r.metadata) : ''}</p></details>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </>
  );
}
