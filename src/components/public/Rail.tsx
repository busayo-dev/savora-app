'use client';
import { Children, useEffect, useRef, useState } from 'react';
import type { UI } from '@/data/ui';
import { Icon } from '../Icon';

// A swipe row built on native scroll snapping. It never auto-advances, the next card always peeks in,
// and buttons back up the swipe. CSS decides where it is a swipe row and where it becomes a grid.
export function Rail({ children, className = '', label, t, expandable = false }: { children: React.ReactNode; className?: string; label: string; t: UI; expandable?: boolean }) {
  const ref = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const [all, setAll] = useState(false);
  const items = Children.toArray(children);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const seen = new Map<Element, number>();
    const io = new IntersectionObserver((list) => {
      list.forEach((e) => seen.set(e.target, e.intersectionRatio));
      const kids = [...el.children];
      const first = kids.findIndex((k) => (seen.get(k) ?? 0) > 0.6);
      const last = seen.get(kids[kids.length - 1]) ?? 0;
      if (first >= 0) setAt(last > 0.95 ? kids.length - 1 : first);
    }, { root: el, threshold: [0, 0.6, 0.95, 1] });
    [...el.children].forEach((k) => io.observe(k));
    return () => io.disconnect();
  }, [items.length]);

  const go = (i: number) => {
    const el = ref.current, k = el?.children[Math.max(0, Math.min(items.length - 1, i))] as HTMLElement | undefined;
    if (el && k) el.scrollTo({ left: k.offsetLeft - (el.children[0] as HTMLElement).offsetLeft, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  return (
    <div className={`rail ${className} ${all ? 'is-all' : ''}`}>
      <ul className="rail__track" ref={ref} aria-label={label} tabIndex={0}>{items.map((c, i) => <li key={i}>{c}</li>)}</ul>
      <div className="rail__ctrl">
        <span className="rail__dots" aria-hidden="true">{items.map((_, i) => <i key={i} className={i === at ? 'on' : ''} />)}</span>
        <span className="rail__count" aria-live="polite">{at + 1} {t.of} {items.length}</span>
        {expandable && <button type="button" className="rail__all" aria-expanded={all} onClick={() => setAll(!all)}>{all ? t.seeFewer : t.seeAll}</button>}
        <button type="button" className="rail__btn" onClick={() => go(at - 1)} disabled={at === 0} aria-label={t.prev}><Icon name="left" /></button>
        <button type="button" className="rail__btn" onClick={() => go(at + 1)} disabled={at === items.length - 1} aria-label={t.next}><Icon name="right" /></button>
      </div>
    </div>
  );
}
