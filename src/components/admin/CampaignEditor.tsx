'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import Image from 'next/image';
import { HEROES, TEMPLATES, THEMES, type Content } from '@/data/content';
import { applyEdits, endOfDay, heroKey, themeKey, withHero } from '@/lib/draft';
import type { Campaign } from '@/lib/campaign';
import type { Winner } from '@/lib/winners';
import type { View } from '@/app/admin/preview/PreviewClient';
import { createCampaign, updateCampaign } from '@/app/admin/(panel)/campaigns/actions';
import { Icon } from '../Icon';
import { Preview } from './Preview';

type Saved = { id: string; name: string; slug: string; type: 'media' | 'code'; status: Campaign['status']; locale: 'en' | 'fr'; endDate: string; theme: Record<string, string> | null; content: Content };
type Props = { error?: string; notice?: string; extra?: React.ReactNode; winners?: Winner[] } & ({ saved: Saved; defaultDate?: never } | { saved?: never; defaultDate: string });

const Txt = ({ name, label, value, rows, hint, ...rest }: { name: string; label: string; value?: string; rows?: number; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) => (
  <div className="field"><label htmlFor={name}>{label}</label>{rows ? <textarea id={name} name={name} rows={rows} defaultValue={value} /> : <input id={name} name={name} defaultValue={value} {...rest} />}{hint && <p className="field__msg">{hint}</p>}</div>
);
const Group = ({ title, anchor, view = 'home', open, children, onOpen }: { title: string; anchor?: string; view?: View; open?: boolean; children: React.ReactNode; onOpen: (v: View, id: string) => void }) => (
  <details className="group" open={open} name="campaign-section" onToggle={(e) => e.currentTarget.open && onOpen(view, anchor ?? '')}>
    <summary>{title}<Icon name="right" size={18} /></summary>
    <div className="group__body">{children}</div>
  </details>
);
function Save({ label, busy, dirty }: { label: string; busy: string; dirty?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <div className="savebar">
      <span aria-live="polite">{dirty ? 'Unsaved changes' : ''}</span>
      <button className="btn" disabled={pending}>{pending && <span className="spin" aria-hidden="true" />}{pending ? busy : label}</button>
    </div>
  );
}

export function CampaignEditor({ saved, defaultDate, error, notice, extra, winners }: Props) {
  const form = useRef<HTMLFormElement>(null);
  const slugTouched = useRef(false);
  const [view, setView] = useState<View>('home');
  const [focus, setFocus] = useState('');
  const [tab, setTab] = useState<'edit' | 'preview'>('edit');
  const [dirty, setDirty] = useState(false);
  const [tpl, setTpl] = useState<keyof typeof TEMPLATES>('cook');
  const [lang, setLang] = useState<'en' | 'fr'>('en');
  const [draft, setDraft] = useState<Campaign | null>(null);

  // Read the form as it stands and turn it into what the public site would receive after saving.
  const rebuild = useCallback(() => {
    if (!form.current) return;
    const fd = new FormData(form.current);
    const g = (k: string) => String(fd.get(k) ?? '').trim();
    const ends = endOfDay(g('endDate'));
    const theme = THEMES[g('theme') as keyof typeof THEMES] ?? THEMES.red;
    const endsAt = isNaN(ends.getTime()) ? new Date(Date.now() + 30 * 864e5).toISOString() : ends.toISOString();
    if (saved) {
      const { content } = applyEdits(saved.content, g, saved.locale);
      setDraft({ slug: saved.slug, name: g('name') || saved.name, type: saved.type, status: (g('status') || saved.status) as Campaign['status'], locale: saved.locale, endsAt, theme, text: content });
    } else {
      const t = TEMPLATES[g('template') as keyof typeof TEMPLATES] ?? TEMPLATES.cook;
      const all = t.content as Record<string, Content>;
      const locale = (all[g('locale')] ? g('locale') : 'en') as 'en' | 'fr';
      setDraft({ slug: g('slug') || 'new-campaign', name: g('name') || 'New campaign', type: t.type, status: 'live', locale, endsAt, theme, text: withHero(all[locale], g('hero'), locale) });
    }
  }, [saved]);

  useEffect(() => { rebuild(); }, [rebuild, tpl, lang]);
  useEffect(() => { setDirty(false); }, [saved]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [dirty]);

  const open = useCallback((v: View, id: string) => { setView(v); setFocus(id); }, []);
  const onInput = (e: React.FormEvent<HTMLFormElement>) => {
    const el = e.target as HTMLInputElement;
    if (el.name === 'slug') slugTouched.current = true;
    if (el.name === 'name' && !saved && !slugTouched.current) {
      const s = form.current?.elements.namedItem('slug') as HTMLInputElement;
      s.value = el.value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    }
    if (saved) setDirty(true);
    rebuild();
  };

  const s = saved?.content;
  const langs = Object.keys(TEMPLATES[tpl].content);
  const look = (
    <>
      <fieldset className="pick"><legend>Colours</legend>
        <div className="pick__row">
          {([['red', 'Red and cream'], ['green', 'Green and gold']] as const).map(([v, l]) => (
            <label key={v} className="swatch"><input type="radio" name="theme" value={v} defaultChecked={(saved ? themeKey(saved.theme) : 'red') === v} />
              <span><i style={{ background: THEMES[v]['--main'] }} /><i style={{ background: THEMES[v]['--paper'] }} /><i style={{ background: THEMES[v]['--spot'] }} /></span>{l}</label>
          ))}
        </div>
      </fieldset>
      <fieldset className="pick"><legend>Hero photo</legend>
        <div className="pick__row">
          {([['kitchen', 'Kitchen scene'], ['courtyard', 'Courtyard lunch']] as const).map(([v, l]) => (
            <label key={v} className="photo"><input type="radio" name="hero" value={v} defaultChecked={(s ? heroKey(s) : 'kitchen') === v} />
              <Image src={HEROES[v].desktop.src} width={HEROES[v].desktop.width} height={HEROES[v].desktop.height} alt="" sizes="200px" /><span>{l}</span></label>
          ))}
        </div>
      </fieldset>
    </>
  );

  return (
    <div className="editor" data-tab={tab}>
      <div className="seg editor__tabs" role="group" aria-label="Editor view">
        <button type="button" aria-pressed={tab === 'edit'} onClick={() => { setTab('edit'); scrollTo(0, 0); }}><Icon name="edit" size={18} />Edit</button>
        <button type="button" aria-pressed={tab === 'preview'} onClick={() => { setTab('preview'); scrollTo(0, 0); }}><Icon name="eye" size={18} />Preview</button>
      </div>

      <div className="editor__form">
        {notice && <p className="notice" role="status"><Icon name="check" />{notice}</p>}
        {error && <p className="form__error" role="alert">{error}</p>}
        {extra}
        <form ref={form} action={saved ? updateCampaign : createCampaign} onInput={onInput} onChange={onInput} onSubmit={() => setDirty(false)}>
          {saved ? (<>
            <input type="hidden" name="id" value={saved.id} />
            <Group title="Settings" open onOpen={open}>
              <Txt name="name" label="Campaign name" value={saved.name} />
              <div className="two">
                <div className="field"><label htmlFor="status">Status</label><select id="status" name="status" defaultValue={saved.status}><option value="draft">Draft (staff only)</option><option value="live">Live</option><option value="closed">Closed</option></select></div>
                <Txt name="endDate" label="Last day to enter" type="date" value={saved.endDate} />
              </div>
            </Group>
            <Group title="Look" onOpen={open}>{look}</Group>
            <Group title="Headline and intro" onOpen={open}>
              <Txt name="title" label="Headline" value={s!.title} /><Txt name="lede" label="Introduction" value={s!.lede} rows={4} />
              <Txt name="ribbon" label="Ribbon label" value={s!.ribbon} /><Txt name="lastTitle" label="Closing headline" value={s!.lastTitle} />
            </Group>
            <Group title="How it works" anchor="how" onOpen={open}>
              <Txt name="howTitle" label="Section title" value={s!.howTitle} />
              {s!.steps.map((x, i) => <div className="pair" key={i}><Txt name={`step${i}Title`} label={`Step ${i + 1} title`} value={x.title} /><Txt name={`step${i}Body`} label={`Step ${i + 1} text`} value={x.body} rows={3} /></div>)}
            </Group>
            <Group title="Prizes" anchor="prizes" onOpen={open}>
              <Txt name="prizesTitle" label="Section title" value={s!.prizesTitle} />
              {s!.prizes.map((x, i) => <div className="pair" key={i}><Txt name={`prize${i}Name`} label={`Prize ${i + 1} name`} value={x.name} /><Txt name={`prize${i}Body`} label={`Prize ${i + 1} text`} value={x.body} rows={3} /></div>)}
            </Group>
            <Group title="Competition terms" view="terms" onOpen={open}>
              <Txt name="terms" label="Terms" value={s!.terms.join('\n\n')} rows={14} hint="Leave a blank line between paragraphs. Start one with “Heading:” to give it a heading." />
            </Group>
          </>) : (<>
            <fieldset className="pick"><legend>Template</legend>
              <div className="pick__row">
                {([['cook', 'Cook & Win', 'Entrants send a photo or video and a receipt number', 'camera'], ['buy', 'Buy & Win', 'Entrants type the code from their pack', 'ticket']] as const).map(([v, l, d, icon]) => (
                  <label key={v} className="tpl"><input type="radio" name="template" value={v} checked={tpl === v} onChange={() => { setTpl(v); setLang((x) => (v === 'cook' ? 'en' : x)); }} />
                    <Icon name={icon} size={28} /><strong>{l}</strong><span>{d}</span></label>
                ))}
              </div>
            </fieldset>
            <Txt name="name" label="Campaign name" required minLength={3} />
            <Txt name="slug" label="Web address" required pattern="[a-z0-9\-]{3,40}" title="3 to 40 lowercase letters, numbers or dashes" autoCapitalize="none" spellCheck={false} hint="3 to 40 lowercase letters, numbers or dashes." />
            <div className="two">
              <div className="field"><label htmlFor="locale">Language</label><select id="locale" name="locale" value={lang} onChange={(e) => setLang(e.target.value as 'en' | 'fr')}><option value="en">English</option><option value="fr" disabled={!langs.includes('fr')}>Français</option></select><p className="field__msg">{langs.includes('fr') ? 'Review French copy before publishing.' : 'French is available for Buy & Win.'}</p></div>
              <Txt name="endDate" label="Last day to enter" type="date" value={defaultDate} required />
            </div>
            {look}
          </>)}
          <Save label={saved ? 'Save changes' : 'Create as draft'} busy={saved ? 'Saving' : 'Creating'} dirty={dirty} />
        </form>
      </div>

      <div className="editor__preview">{draft && <Preview campaign={draft} winners={winners} view={view} setView={setView} focus={focus} />}</div>
    </div>
  );
}
