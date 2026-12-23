'use client';
import { useEffect, useRef, useState } from 'react';
import type { Campaign } from '@/lib/campaign';
import type { Winner } from '@/lib/winners';
import type { View } from '@/app/admin/preview/PreviewClient';
import { Icon } from '../Icon';

const DEVICES = { phone: { w: 390, h: 800, label: 'Phone' }, tablet: { w: 820, h: 1100, label: 'Tablet' }, desktop: { w: 1366, h: 860, label: 'Desktop' } } as const;
type Device = keyof typeof DEVICES;
const VIEWS: [View, string][] = [['home', 'Home'], ['enter', 'Entry form'], ['thanks', 'Thank you'], ['winners', 'Winners'], ['terms', 'Terms']];

export function Preview({ campaign, winners = [], view, setView, focus }: { campaign: Campaign; winners?: Winner[]; view: View; setView: (v: View) => void; focus: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [device, setDevice] = useState<Device>('phone');
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [ready, setReady] = useState(0);
  const send = (m: object) => frame.current?.contentWindow?.postMessage(m, location.origin);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow) return;
      if (e.data?.type === 'savora:ready') setReady((n) => n + 1);
      if (e.data?.type === 'savora:view') setView(e.data.view);
    };
    addEventListener('message', onMessage);
    return () => removeEventListener('message', onMessage);
  }, [setView]);
  // The frame may have loaded before this listener existed, so ask by reloading it once.
  useEffect(() => { if (frame.current) frame.current.src = '/admin/preview'; }, []);
  useEffect(() => { if (ready) send({ type: 'savora:draft', draft: { campaign, view, winners } }); }, [ready, campaign, view, winners]);
  useEffect(() => { if (ready && view === 'home') send({ type: 'savora:scroll', id: focus }); }, [focus, ready]);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const d = DEVICES[device];
  const scale = box.w ? Math.min(1, box.w / (d.w + 16), device === 'desktop' ? 1 : box.h / (d.h + 16)) : 0;
  // A desktop window fills the pane's height; phones and tablets keep their own shape.
  const height = device === 'desktop' && scale ? Math.max(d.h, box.h / scale - 16) : d.h;

  return (
    <section className="preview" aria-label="Live preview">
      <div className="preview__bar">
        <label className="preview__page"><span className="sr">Page to preview</span>
          <select value={view} onChange={(e) => setView(e.target.value as View)}>{VIEWS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </label>
        <div className="seg" role="group" aria-label="Screen size">
          {(Object.keys(DEVICES) as Device[]).map((k) => <button key={k} type="button" aria-pressed={k === device} onClick={() => setDevice(k)}><Icon name={k} size={18} /><span>{DEVICES[k].label}</span></button>)}
        </div>
        <output>{d.w}px wide</output>
      </div>
      <div className="preview__stage" ref={stage}>
        <div className={`preview__device preview__device--${device}`} style={{ width: (d.w + 16) * scale, height: (height + 16) * scale }}>
          <iframe ref={frame} title={`${d.label} preview`} style={{ width: d.w, height, left: 8 * scale, top: 8 * scale, transform: `scale(${scale})` }} />
        </div>
      </div>
    </section>
  );
}
