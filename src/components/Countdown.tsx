'use client';
import { useEffect, useState } from 'react';

export function Countdown({ endsAt, labels, closed }: { endsAt: string; labels: string[]; closed: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = now === null ? null : Math.max(0, new Date(endsAt).getTime() - now);
  if (left === 0) return <p className="clock-closed">{closed}</p>;
  const s = left === null ? null : Math.floor(left / 1000);
  const parts = s === null ? ['--', '--', '--', '--'] : [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, '0'));
  return (
    <div className="clock" role="timer">
      {/* The key makes each new value roll in; the seconds tile is the only one that moves every tick. */}
      {parts.map((p, k) => (<div key={k}><b><i key={p}>{p}</i></b><span>{labels[k]}</span></div>))}
    </div>
  );
}
