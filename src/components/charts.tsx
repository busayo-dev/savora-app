// Server-rendered charts in plain HTML and CSS: no chart library, no client JavaScript, and labels stay readable on phones.
const short = (d: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(d));

export function DayChart({ data, unit }: { data: { day: string; value: number }[]; unit: string }) {
  const max = Math.max(0, ...data.map((d) => d.value));
  const top = max <= 4 ? 4 : Math.ceil(max / 4) * 4;
  return (
    <figure className="cols">
      <div className="cols__plot">
        <div className="cols__grid" aria-hidden="true"><span>{top}</span><span>{top / 2}</span><span>0</span></div>
        <ul>
          {data.map((d, i) => (
            <li key={d.day} tabIndex={0} className={i > data.length / 2 ? 'r' : ''}>
              <i style={{ height: `${(d.value / top) * 100}%`, animationDelay: `${i * 18}ms` }} />
              <span><b>{d.value}</b> {unit}, {short(d.day)}</span>
            </li>
          ))}
        </ul>
      </div>
      {data.length > 0 && <figcaption><span>{short(data[0].day)}</span><span>{short(data[Math.floor((data.length - 1) / 2)].day)}</span><span>{short(data[data.length - 1].day)}</span></figcaption>}
      <details><summary>Show the numbers</summary><table><tbody>{data.map((d) => <tr key={d.day}><th scope="row">{short(d.day)}</th><td>{d.value}</td></tr>)}</tbody></table></details>
    </figure>
  );
}

export function BarList({ items, total }: { items: { label: string; n: number; note?: string }[]; total?: number }) {
  const max = total ?? Math.max(1, ...items.map((i) => i.n));
  if (!items.length) return <p className="muted">No data in this period.</p>;
  return (
    <ul className="bars">
      {items.map((i) => (
        <li key={i.label}><span>{i.label}{i.note && <small>{i.note}</small>}</span><b>{i.n.toLocaleString('en-GB')}</b><span className="bars__track"><span className="bars__fill" style={{ width: `${i.n ? Math.max(2, (i.n / max) * 100) : 0}%` }} /></span></li>
      ))}
    </ul>
  );
}
