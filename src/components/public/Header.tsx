'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import type { Content } from '@/data/content';
import type { UI } from '@/data/ui';
import { Icon } from '../Icon';

export function Header({ slug, text, t, endsAt, closed }: { slug: string; text: Content; t: UI; endsAt: string; closed: boolean }) {
  const base = `/${slug}`;
  const menu = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const [dock, setDock] = useState(false);
  const [days, setDays] = useState<number | null>(null);
  const links = [
    [`${base}#how`, text.nav.how], [`${base}#prizes`, text.nav.prizes],
    ...(text.fresh.length ? [[`${base}#gallery`, text.nav.gallery]] : []), [`${base}/winners`, text.nav.winners],
  ];

  useEffect(() => { setDays(Math.ceil((new Date(endsAt).getTime() - Date.now()) / 864e5)); }, [endsAt]);
  // The bottom entry bar appears once the hero's own button has scrolled away, and leaves near the closing section.
  useEffect(() => {
    const marks = [...document.querySelectorAll('[data-hide-dock]')];
    if (!marks.length) { setDock(false); return; }
    const vis = new Set<Element>();
    const io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? vis.add(e.target) : vis.delete(e.target))); setDock(vis.size === 0); });
    marks.forEach((m) => io.observe(m));
    return () => io.disconnect();
  }, [path]);

  const left = days === null ? '' : days > 1 ? t.daysLeft.replace('{n}', String(days)) : days === 1 ? t.lastDay : '';
  return (
    <>
      <header className="bar">
        <a className="mark" href={base} aria-label="Savora">SAVORA</a>
        <nav aria-label="Main">{links.map(([h, l]) => <a key={h} href={h}>{l}</a>)}</nav>
        <a className="btn btn--small bar__cta" href={`${base}/enter`}>{text.enter}</a>
        <button type="button" className="bar__menu" onClick={() => menu.current?.showModal()} aria-label={t.menu} aria-haspopup="dialog"><Icon name="menu" size={26} /></button>
      </header>
      <dialog className="menu" ref={menu} aria-label={t.menu} onClick={(e) => { if (e.target === menu.current || (e.target as HTMLElement).closest('a')) menu.current?.close(); }}>
        <div className="menu__panel">
          <button type="button" className="menu__close" onClick={() => menu.current?.close()} aria-label={t.close}><Icon name="close" size={26} /></button>
          <nav aria-label={t.menu}>{[[base, t.home], ...links, [`${base}/terms`, t.terms]].map(([h, l]) => <a key={h} href={h}>{l}</a>)}</nav>
          {!closed && <a className="btn" href={`${base}/enter`}>{text.enter}</a>}
          {!closed && left && <p className="menu__left">{left}</p>}
        </div>
      </dialog>
      {!closed && (
        <div className={dock ? 'dock is-on' : 'dock'} inert={!dock}>
          <span>{left}</span>
          <a className="btn" href={`${base}/enter`}>{text.enter}</a>
        </div>
      )}
    </>
  );
}
