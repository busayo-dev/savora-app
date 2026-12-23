import { requireUser } from '@/lib/auth';
import { admin } from '@/lib/supabase';
import { fmt } from '@/lib/format';
import { runDraw, setPublished } from './actions';
import { Icon } from '@/components/Icon';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Draws' };
const ERRORS: Record<string, string> = { confirm: 'Tick the confirmation box before running a draw.', empty: 'There are no eligible approved entries for that campaign.', save: 'The draw could not be saved. Nothing was changed.', consent: 'Confirm the winner agreed to be named before publishing.' };

export default async function Draws({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireUser(['admin']);
  const { error } = await searchParams;
  const db = admin();
  const [{ data: camps }, { data: draws }, { data: winners }] = await Promise.all([
    db.from('campaigns').select('id, slug, name').order('created_at'),
    db.from('draws').select('*').order('run_at', { ascending: false }).limit(50),
    db.from('winners').select('id, draw_id, entry_id, campaign_id, display_name, published'),
  ]);
  const taken = new Set((winners ?? []).map((w) => w.entry_id).filter(Boolean));
  const counts = new Map<string, number>();
  for (const c of camps ?? []) {
    const { data } = await db.from('entries').select('id').eq('campaign_id', c.id).eq('status', 'approved');
    counts.set(c.id, (data ?? []).filter((e) => !taken.has(e.id)).length);
  }
  const byDraw = new Map((winners ?? []).map((w) => [w.draw_id, w]));
  const name = new Map((camps ?? []).map((c) => [c.id, c.name]));
  return (
    <>
      <div className="phead"><h1>Draws</h1></div>
      {error && <p className="form__error" role="alert">{ERRORS[error] ?? 'Something went wrong.'}</p>}
      <div className="drawgrid">
        {(camps ?? []).map((c) => {
          const n = counts.get(c.id) ?? 0;
          return (
            <form key={c.id} className="panel drawform" action={runDraw}>
              <input type="hidden" name="campaignId" value={c.id} />
              <h2>{c.name}</h2>
              <p className="drawform__n"><b>{n}</b>approved {n === 1 ? 'entry is' : 'entries are'} eligible. Past winners are left out.</p>
              {n > 0 ? (<>
                <div className="consent"><input id={`c-${c.id}`} name="confirm" type="checkbox" required /><label htmlFor={`c-${c.id}`}>I have reviewed the approved entries and want to run the draw now.</label></div>
                <button className="btn"><Icon name="ticket" size={18} />Run draw</button>
              </>) : <a className="textlink" href="/admin/entries?status=pending">Approve entries first</a>}
            </form>
          );
        })}
      </div>
      <h2 className="subhead">Draw log</h2>
      {!draws?.length ? <p className="empty">No draws have been run yet.</p> : (
        <ul className="log">
          {draws.map((d) => {
            const w = byDraw.get(d.id);
            return (
              <li key={d.id} className="panel draw">
                <div className="draw__who"><strong>{w?.display_name ?? 'Winner record missing'}</strong><span>{name.get(d.campaign_id)}</span><span className="muted">{fmt(d.run_at)} by {d.run_by}</span></div>
                <dl><div><dt>Eligible</dt><dd>{d.eligible_count}</dd></div><div><dt>Position</dt><dd>{d.random_index}</dd></div><div><dt>Fingerprint</dt><dd><code title={d.eligible_hash}>{String(d.eligible_hash).slice(0, 12)}</code></dd></div></dl>
                {w && (
                  <form className="pubform" action={setPublished}>
                    <input type="hidden" name="id" value={w.id} />
                    <input type="hidden" name="publish" value={w.published ? 'false' : 'true'} />
                    <span className={`badge ${w.published ? 'badge--live' : 'badge--closed'}`}>{w.published ? 'Public' : 'Not public'}</span>
                    {!w.published && <label><input type="checkbox" name="consent" required />Agreed to be named</label>}
                    <button className="btn btn--small btn--ghost">{w.published ? 'Unpublish' : 'Publish'}</button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <details className="codes"><summary>How to check a draw</summary><p>List the eligible entry ids in ascending order, join them with commas and take the SHA-256 hash. It must match the fingerprint. The winner is the entry at the stated position, counting from 0.</p></details>
    </>
  );
}
