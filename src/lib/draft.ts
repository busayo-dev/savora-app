// Turns campaign form fields into campaign data. Used by the save actions AND the live preview, so both always agree.
import { HEROES, THEMES, type Content } from '@/data/content';

export type Get = (name: string) => string;
export const endOfDay = (d: string) => new Date(`${d}T23:59:00+01:00`); // end of the chosen day in Lagos
export const heroKey = (c: Content) => (c.hero.desktop.src === HEROES.courtyard.desktop.src ? 'courtyard' : 'kitchen');
export const themeKey = (t: Record<string, string> | null | undefined) => (t?.['--main'] === THEMES.green['--main'] ? 'green' : 'red');

export function withHero(content: Content, key: string, locale: 'en' | 'fr'): Content {
  if (!(key in HEROES)) return content;
  const h = HEROES[key as keyof typeof HEROES];
  return { ...content, hero: { desktop: h.desktop, mobile: h.mobile, alt: h.alt[locale] } };
}

export function applyEdits(base: Content, g: Get, locale: 'en' | 'fr'): { content: Content; termsChanged: boolean } {
  const content = structuredClone(base);
  for (const k of ['title', 'lede', 'ribbon', 'howTitle', 'prizesTitle', 'lastTitle'] as const) if (g(k)) content[k] = g(k);
  content.steps.forEach((s, i) => { s.title = g(`step${i}Title`) || s.title; s.body = g(`step${i}Body`) || s.body; });
  content.prizes.forEach((p, i) => { p.name = g(`prize${i}Name`) || p.name; p.body = g(`prize${i}Body`) || p.body; });
  const terms = g('terms').split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  const termsChanged = terms.length > 0 && JSON.stringify(terms) !== JSON.stringify(content.terms);
  if (termsChanged) content.terms = terms;
  return { content: withHero(content, g('hero'), locale), termsChanged };
}
