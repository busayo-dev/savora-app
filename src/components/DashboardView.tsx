import { BarList, DayChart } from './charts';

export type Stats = { views: number; visitors: number; started: number; submitted: number; entries: number; approved: number; pending: number; daily: { day: string; visitors: number; entries: number }[]; countries: { country: string; n: number }[] };

export function DashboardView({ s }: { s: Stats }) {
  const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : '0%');
  const conv = s.visitors ? ((s.entries / s.visitors) * 100).toFixed(1) + '%' : '0%';
  const stats: [string, number | string][] = [['Entries', s.entries], ['Visitors', s.visitors], ['Page views', s.views], ['Conversion', conv]];
  const daily = s.daily ?? [];
  return (
    <>
      <div className="overview">
        <a className={s.pending ? 'todo' : 'todo todo--clear'} href="/admin/entries?status=pending">
          <b>{s.pending}</b><span>{s.pending === 1 ? 'entry is waiting' : 'entries are waiting'} for review</span><em>{s.pending ? 'Review now' : 'All caught up'}</em>
        </a>
        <dl className="stats">{stats.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{typeof v === 'number' ? v.toLocaleString('en-GB') : v}</dd></div>))}</dl>
      </div>
      <div className="dash">
        <section className="panel"><h2>Entries per day</h2><DayChart unit="entries" data={daily.map((d) => ({ day: d.day, value: d.entries }))} /></section>
        <section className="panel"><h2>Visitors per day</h2><DayChart unit="visitors" data={daily.map((d) => ({ day: d.day, value: d.visitors }))} /></section>
        <section className="panel">
          <h2>From visit to entry</h2>
          <BarList total={Math.max(1, s.visitors)} items={[{ label: 'Visited the site', n: s.visitors }, { label: 'Started the form', n: s.started, note: `${pct(s.started, s.visitors)} of visitors` }, { label: 'Sent an entry', n: s.submitted, note: `${pct(s.submitted, s.started)} of those who started` }]} />
          <p className="muted">{s.approved} of {s.entries} entries are approved so far.</p>
        </section>
        <section className="panel"><h2>Entries by country</h2><BarList items={s.countries.map((c) => ({ label: c.country, n: c.n }))} /></section>
      </div>
    </>
  );
}
