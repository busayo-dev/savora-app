import { notFound } from 'next/navigation';
import { audit, requireUser } from '@/lib/auth';
import { admin } from '@/lib/supabase';
import { fmt, maskEmail, maskName, maskTail } from '@/lib/format';
import { Badge } from '@/components/EntryTable';
import { Icon } from '@/components/Icon';
import { moderate } from '../../../actions';

export const metadata = { title: 'Entry' };

export default async function Entry({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const u = await requireUser();
  const { id } = await params;
  const { error } = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const db = admin();
  const { data: e } = await db.from('entries').select('*').eq('id', id).single();
  if (!e) notFound();
  await audit(u.email, 'entry.view', 'entry', id, { role: u.role });
  const { data: s } = e.media_path ? await db.storage.from('entries').createSignedUrl(e.media_path, 300) : { data: null };
  const m = u.role === 'viewer', canAct = u.role !== 'viewer';
  const rows: [string, string][] = [
    ['Name', m ? maskName(e.full_name) : e.full_name], ['Email', m ? maskEmail(e.email) : e.email], ['Phone', m ? maskTail(e.phone) : e.phone],
    ['Country', e.country], [e.pack_code ? 'Pack code' : 'Receipt', m ? maskTail(e.pack_code ?? e.receipt_number) : e.pack_code ?? e.receipt_number ?? ''], ['Submitted', fmt(e.created_at)],
    ['Consent given', fmt(e.consent_at) + ` (terms v${e.terms_version})`],
  ];
  const { data: waiting } = await db.from('entries').select('id').eq('status', 'pending').order('created_at', { ascending: false }).limit(100);
  const queue = (waiting ?? []).filter((w) => w.id !== id);
  return (
    <>
      <div className="phead">
        <div><a className="crumb" href="/admin/entries"><Icon name="left" size={16} />Entries</a><h1>{m ? maskName(e.full_name) : e.full_name}</h1><Badge status={e.status} /></div>
        {queue.length > 0 && <a className="btn btn--small btn--ghost" href={`/admin/entries/${queue[0].id}`}>Next to review ({queue.length}{queue.length === 100 ? '+' : ''})<Icon name="right" size={16} /></a>}
      </div>
      <div className="adetail">
        <div className="adetail__media">
          {s?.signedUrl ? (e.media_type === 'video' ? <video src={s.signedUrl} controls playsInline /> : <a href={s.signedUrl} target="_blank" title="Open the full photo"><img src={s.signedUrl} alt="The submitted dish" /></a>)
            : <p className="nomedia"><Icon name="ticket" size={40} />{e.pack_code ? 'Pack code entry: there is no photo to review.' : 'The upload is not available.'}</p>}
        </div>
        <div className="panel">
          <dl className="adl">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          {e.moderation_note && <p className="note"><strong>Moderator note:</strong> {e.moderation_note}</p>}
          {canAct && (
            <form className="modform" action={moderate} key={e.status}>
              <input type="hidden" name="id" value={id} />
              <div className="field">
                <label htmlFor="note">Note (required when rejecting)</label>
                <textarea id="note" name="note" rows={3} maxLength={500} defaultValue={e.moderation_note ?? ''} aria-invalid={error === 'note'} />
              </div>
              {error === 'note' && <p className="field__msg is-error" role="alert">Add a note before rejecting an entry.</p>}
              <div className="modform__btns">
                <button className="btn btn--ok" name="status" value="approved"><Icon name="check" size={18} />Approve</button>
                <button className="btn btn--ghost" name="status" value="flagged"><Icon name="flag" size={18} />Flag</button>
                <button className="btn btn--ghost" name="status" value="rejected"><Icon name="close" size={18} />Reject</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
