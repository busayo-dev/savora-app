'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { track } from '@/lib/track';
import type { Content } from '@/data/content';
import type { UI } from '@/data/ui';
import { getUploadUrl, submitEntry } from '@/app/[slug]/enter/actions';
import { Icon } from '../Icon';

// The same rules the server applies, so people hear about a problem next to the field, before sending.
const RULES: Record<string, (v: string) => boolean> = {
  fullName: (v) => v.trim().length >= 2 && v.trim().length <= 80,
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
  phone: (v) => /^\+?[0-9 ()-]{7,20}$/.test(v.trim()),
  country: (v) => v.length > 0,
  receipt: (v) => /^[A-Za-z0-9-]{4,30}$/.test(v.trim()),
  code: (v) => /^[A-Za-z0-9-]{6,16}$/.test(v.trim()),
};
const ERR_KEY: Record<string, string> = { fullName: 'name' };
const TYPES: Record<string, number> = { 'image/jpeg': 5e6, 'image/png': 5e6, 'image/webp': 5e6, 'video/mp4': 30e6 };

export function EntryForm({ slug, type, f, t, preview = false }: { slug: string; type: 'media' | 'code'; f: Content['form']; t: UI; preview?: boolean }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const started = useRef(false);
  const moved = useRef(false);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState('');
  const [drag, setDrag] = useState(false);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const dict = f.errors as Record<string, string>;
  const msg = (k: string) => (errs[k] ? dict[errs[k]] ?? errs[k] : '');
  const first = type === 'code' ? ['code'] : ['media', 'receipt'];
  const second = ['fullName', 'email', 'phone', 'country', 'consent'];
  const titles = [type === 'code' ? t.stepCode : t.stepDish, t.stepDetails];

  useEffect(() => {
    if (!file) return setUrl('');
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  // After moving between steps, put focus on the new step's heading so keyboard and screen reader users follow.
  useEffect(() => {
    if (!moved.current) return;
    const h = form.current?.querySelector<HTMLElement>(`[data-step="${step}"] legend`);
    h?.focus({ preventScroll: true });
    form.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [step]);
  const go = (n: number) => { moved.current = true; setStep(n); };

  function check(name: string): string {
    if (name === 'media') return !file ? 'media' : !(file.type in TYPES) ? 'type' : file.size > TYPES[file.type] ? 'size' : '';
    const el = form.current?.elements.namedItem(name) as HTMLInputElement | null;
    if (!el) return '';
    if (name === 'consent') return el.checked ? '' : 'consent';
    return RULES[name](el.value) ? '' : ERR_KEY[name] ?? name;
  }
  const validate = (names: string[]) => {
    const found = Object.fromEntries(names.map((n) => [n, check(n)]).filter(([, v]) => v));
    setErrs(found);
    const bad = Object.keys(found)[0];
    if (bad) (form.current?.querySelector(`[name="${bad}"]`) as HTMLElement | null)?.focus();
    return !bad;
  };
  const pick = (picked: File | null) => {
    setFile(picked);
    const e = !picked ? '' : !(picked.type in TYPES) ? 'type' : picked.size > TYPES[picked.type] ? 'size' : '';
    setErrs((x) => ({ ...x, media: e }));
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step === 0) { if (validate(first)) go(1); return; }
    if (!validate(second)) return;
    if (preview) return;
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    const fail = (x: Record<string, string>) => { setErrs(x); if (first.some((k) => x[k])) go(0); };
    try {
      if (type === 'media') {
        fd.delete('media');
        if (!file) return fail({ media: 'media' });
        const up = await getUploadUrl(slug, { type: file.type, size: file.size });
        if (!up.ok) return fail({ form: up.error ?? 'unavailable' });
        const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
        const { error } = await db.storage.from('entries').uploadToSignedUrl(up.path, up.token, file);
        if (error) return fail({ form: 'unavailable' });
        fd.set('mediaPath', up.path);
      }
      const r = await submitEntry(slug, fd);
      if (r.ok) router.push(`/${slug}/enter/thanks?ref=${r.ref}`);
      else fail({ ...(r.fields ?? {}), form: r.error ?? '' });
    } catch { setErrs({ form: 'unavailable' }); } finally { setBusy(false); }
  }

  const field = (id: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement>, hint?: string, cls = '') => (
    <div className={`field ${cls}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} name={id} aria-invalid={!!errs[id]} aria-describedby={`${id}-m`} required {...props}
        onBlur={(e) => { if (e.target.value) { const v = check(id); setErrs((x) => ({ ...x, [id]: v })); } }}
        onChange={() => errs[id] && setErrs((x) => ({ ...x, [id]: '' }))} />
      <p id={`${id}-m`} className={errs[id] ? 'field__msg is-error' : 'field__msg'}>{msg(id) || hint || ''}</p>
    </div>
  );

  return (
    <form className="form" ref={form} onSubmit={onSubmit} onFocusCapture={() => { if (!started.current && !preview) { started.current = true; track(slug, 'entry_started'); } }} noValidate>
      <ol className="progress" aria-label={t.progress.replace('{a}', String(step + 1)).replace('{b}', '2')}>
        {titles.map((x, k) => (
          <li key={x} className={k < step ? 'done' : k === step ? 'on' : ''} aria-current={k === step ? 'step' : undefined}>
            <button type="button" disabled={k >= step} onClick={() => go(k)}><i>{k < step ? <Icon name="check" size={16} /> : k + 1}</i>{x}</button>
          </li>
        ))}
      </ol>

      <fieldset data-step="0" hidden={step !== 0}>
        <legend tabIndex={-1} className="sr">{titles[0]}</legend>
        {type === 'code' ? (<>
          {field('code', f.code, { autoComplete: 'off', autoCapitalize: 'characters', spellCheck: false, maxLength: 16, placeholder: 'SV••••••' }, f.codeHint, 'field--code')}
        </>) : (<>
          <div className="field">
            <label htmlFor="media">{f.media}</label>
            <div className={`drop ${url ? 'has-file' : ''} ${drag ? 'is-drag' : ''} ${errs.media ? 'is-error' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); const dropped = e.dataTransfer.files[0]; if (dropped) pick(dropped); }}>
              <input ref={fileInput} className="sr" id="media" name="media" type="file" accept="image/jpeg,image/png,image/webp,video/mp4" aria-describedby="media-m" onChange={(e) => pick(e.target.files?.[0] ?? null)} />
              {url && file ? (<>
                {file.type.startsWith('video') ? <video src={url} muted playsInline controls /> : <img src={url} alt="" />}
                <div className="drop__bar"><span>{file.type.startsWith('video') ? t.videoReady : file.name}</span><label htmlFor="media">{t.change}</label><button type="button" onClick={() => { pick(null); if (fileInput.current) fileInput.current.value = ''; }}>{t.remove}</button></div>
              </>) : (
                <label htmlFor="media" className="drop__empty"><i><Icon name="camera" size={30} /></i><strong>{f.mediaPick}</strong><span>{t.drop}</span></label>
              )}
            </div>
            <p id="media-m" className={errs.media ? 'field__msg is-error' : 'field__msg'}>{msg('media') || f.mediaHint}</p>
          </div>
          {field('receipt', f.receipt, { autoComplete: 'off', autoCapitalize: 'characters', spellCheck: false }, f.receiptHint)}
        </>)}
        <button className="btn btn--big form__go">{t.continue}<Icon name="right" /></button>
      </fieldset>

      <fieldset data-step="1" hidden={step !== 1}>
        <legend tabIndex={-1} className="sr">{titles[1]}</legend>
        {field('fullName', f.name, { autoComplete: 'name' })}
        <div className="form__pair">
          {field('email', f.email, { type: 'email', autoComplete: 'email', inputMode: 'email' })}
          {field('phone', f.phone, { type: 'tel', autoComplete: 'tel', inputMode: 'tel' })}
        </div>
        <div className="field">
          <label htmlFor="country">{f.country}</label>
          <select id="country" name="country" required defaultValue="" aria-invalid={!!errs.country} onChange={() => setErrs((x) => ({ ...x, country: '' }))}>
            <option value="" disabled>{f.countryPick}</option>
            {f.countries.map((c) => <option key={c.v} value={c.v}>{c.l}</option>)}
          </select>
          <p className={errs.country ? 'field__msg is-error' : 'field__msg'}>{msg('country')}</p>
        </div>
        <div className="consent">
          <input id="consent" name="consent" type="checkbox" aria-invalid={!!errs.consent} onChange={() => setErrs((x) => ({ ...x, consent: '' }))} />
          <label htmlFor="consent">{f.consent} <a href={`/${slug}/terms`} target="_blank">{f.termsLink}</a></label>
        </div>
        {errs.consent && <p className="field__msg is-error">{msg('consent')}</p>}
        {errs.form && <p className="form__error" role="alert">{msg('form')}</p>}
        <div className="form__row">
          <button type="button" className="btn btn--ghost" onClick={() => go(0)}>{t.back}</button>
          <button className="btn btn--big" disabled={busy}>{busy && <span className="spin" aria-hidden="true" />}{busy ? f.sending : f.submit}</button>
        </div>
      </fieldset>
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
    </form>
  );
}
