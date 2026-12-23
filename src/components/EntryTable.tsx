import { fmt, maskEmail, maskName, maskTail } from '@/lib/format';
import { Icon } from './Icon';

export type Row = { id: string; full_name: string; email: string; country: string; receipt_number: string | null; pack_code?: string | null; media_type: string | null; status: string; created_at: string; thumb?: string };
export const Badge = ({ status }: { status: string }) => <span className={`badge badge--${status}`}>{status}</span>;

export function EntryTable({ rows, masked }: { rows: Row[]; masked: boolean }) {
  if (!rows.length) return <p className="empty">No entries match these filters. <a className="textlink" href="/admin/entries">Show all entries</a></p>;
  // One table for every screen. On narrow screens CSS lays each row out as a card.
  return (
    <table className="atable entries">
      <thead><tr><th scope="col">Dish</th><th scope="col">Entrant</th><th scope="col">Country</th><th scope="col">Receipt or code</th><th scope="col">Submitted</th><th scope="col">Status</th></tr></thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id}>
            <td className="c-pic">{r.thumb ? <img className="thumb" src={r.thumb} alt="" width={64} height={64} loading="lazy" /> : <span className="thumb"><Icon name={r.media_type === 'video' ? 'camera' : 'ticket'} /></span>}</td>
            <td className="c-who"><a href={`/admin/entries/${r.id}`}>{masked ? maskName(r.full_name) : r.full_name}</a><span className="muted">{masked ? maskEmail(r.email) : r.email}</span></td>
            <td className="c-country">{r.country}</td>
            <td className="c-ref">{masked ? maskTail(r.receipt_number ?? r.pack_code ?? null) : r.receipt_number ?? r.pack_code}</td>
            <td className="c-when">{fmt(r.created_at)}</td>
            <td className="c-status"><Badge status={r.status} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
