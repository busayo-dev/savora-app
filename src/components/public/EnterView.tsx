import Image from 'next/image';
import type { Campaign } from '@/lib/campaign';
import { ui } from '@/data/ui';
import { EntryForm } from './EntryForm';

export function EnterView({ c, open, preview = false }: { c: Campaign; open: boolean; preview?: boolean }) {
  const f = c.text.form;
  return (
    <main className="enter">
      <div className="enter__main">
        <h1>{f.title}</h1>
        {!open ? <p className="enter__intro">{c.text.closed}</p> : (<>
          <p className="enter__intro">{f.intro}</p>
          <EntryForm slug={c.slug} type={c.type} f={f} t={ui(c.locale)} preview={preview} />
        </>)}
      </div>
      <div className="enter__art"><div className="arch"><Image src={f.side.img.src} width={f.side.img.width} height={f.side.img.height} alt={f.side.alt} sizes="(min-width: 900px) 34vw, 1px" /></div></div>
    </main>
  );
}
