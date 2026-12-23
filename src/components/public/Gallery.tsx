'use client';
import Image from 'next/image';
import { useRef, useState } from 'react';
import type { Content } from '@/data/content';
import type { UI } from '@/data/ui';
import { Icon } from '../Icon';
import { Rail } from './Rail';

export function Gallery({ items, t }: { items: Content['fresh']; t: UI }) {
  const box = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(0);
  const cur = items[i] ?? items[0];
  const step = (d: number) => setI((n) => (n + d + items.length) % items.length);
  return (
    <>
      <Rail className="dishes" label={t.dishesLabel} t={t} expandable>
        {items.map((f, k) => (
          <figure key={f.dish}>
            <button type="button" onClick={() => { setI(k); box.current?.showModal(); }} aria-label={`${t.viewPhoto}: ${f.dish}`}>
              <Image src={f.img.src} width={f.img.width} height={f.img.height} alt={f.alt} sizes="(min-width: 900px) 30vw, 76vw" />
            </button>
            <figcaption><strong>{f.dish}</strong><span>{f.name}, {f.country}</span></figcaption>
          </figure>
        ))}
      </Rail>
      <dialog className="lightbox" ref={box} aria-label={cur.dish} onClick={(e) => e.target === box.current && box.current?.close()}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }}>
        <figure>
          <Image key={cur.img.src} src={cur.img.src} width={cur.img.width} height={cur.img.height} alt={cur.alt} sizes="(min-width: 900px) 60vw, 100vw" />
          <figcaption><strong>{cur.dish}</strong><span>{cur.name}, {cur.country}</span></figcaption>
          <div className="lightbox__ctrl">
            <button type="button" className="rail__btn" onClick={() => step(-1)} aria-label={t.prev}><Icon name="left" /></button>
            <button type="button" className="rail__btn" onClick={() => step(1)} aria-label={t.next}><Icon name="right" /></button>
            <button type="button" className="rail__btn" onClick={() => box.current?.close()} aria-label={t.close}><Icon name="close" /></button>
          </div>
        </figure>
      </dialog>
    </>
  );
}
