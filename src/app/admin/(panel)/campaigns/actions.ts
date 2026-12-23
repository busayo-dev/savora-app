'use server';
import { randomBytes } from 'node:crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { audit, requireUser } from '@/lib/auth';
import { admin } from '@/lib/supabase';
import { COOK_EN, HEROES, TEMPLATES, THEMES, type Content } from '@/data/content';
import { applyEdits, endOfDay, withHero } from '@/lib/draft';

const UUID = /^[0-9a-f-]{36}$/;
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => 'SV' + [...randomBytes(6)].map((b) => ALPHABET[b % 32]).join('');
const g = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim();

// Create a campaign from a template: copy, theme, images and dates are set here, with no code change.
export async function createCampaign(fd: FormData) {
  const u = await requireUser(['admin']);
  const template = g(fd, 'template') as keyof typeof TEMPLATES, locale = g(fd, 'locale') as 'en' | 'fr', theme = g(fd, 'theme') as keyof typeof THEMES, hero = g(fd, 'hero') as keyof typeof HEROES;
  const name = g(fd, 'name'), slug = g(fd, 'slug').toLowerCase(), ends = endOfDay(g(fd, 'endDate'));
  const tpl = TEMPLATES[template];
  const fail = (e: string) => redirect(`/admin/campaigns/new?error=${e}`);
  if (!tpl || !(theme in THEMES) || !(hero in HEROES) || !['en', 'fr'].includes(locale)) fail('invalid');
  if (name.length < 3) fail('name');
  if (!/^[a-z0-9-]{3,40}$/.test(slug) || ['admin', 'api', 'login'].includes(slug)) fail('slug');
  if (!(ends.getTime() > Date.now())) fail('date');
  const base = (tpl.content as Record<string, Content>)[locale];
  if (!base) fail('lang');
  const content = withHero(structuredClone(base), hero, locale);
  const db = admin();
  const { data: row, error } = await db.from('campaigns').insert({ slug, name, type: tpl.type, status: 'draft', locale, ends_at: ends.toISOString(), theme: THEMES[theme], content }).select('id').single();
  if (error || !row) fail(error?.code === '23505' ? 'taken' : 'save');
  if (tpl.type === 'code') {
    const codes = new Set<string>();
    while (codes.size < 60) codes.add(newCode());
    await db.from('pack_codes').insert([...codes].map((code) => ({ campaign_id: row!.id, code })));
  }
  await audit(u.email, 'campaign.create', 'campaign', row!.id, { template, locale, slug });
  revalidatePath('/admin/campaigns');
  redirect(`/admin/campaigns/${row!.id}?created=1`);
}

export async function updateCampaign(fd: FormData) {
  const u = await requireUser(['admin']);
  const id = g(fd, 'id');
  if (!UUID.test(id)) redirect('/admin/campaigns');
  const db = admin();
  const { data: row } = await db.from('campaigns').select('*').eq('id', id).single();
  if (!row) redirect('/admin/campaigns');
  const { content, termsChanged } = applyEdits((row.content ?? COOK_EN) as Content, (k) => g(fd, k), row.locale as 'en' | 'fr');
  const status = g(fd, 'status'), theme = g(fd, 'theme') as keyof typeof THEMES, ends = endOfDay(g(fd, 'endDate'));
  const patch: Record<string, unknown> = { name: g(fd, 'name') || row.name, content, terms_version: row.terms_version + (termsChanged ? 1 : 0) };
  if (['draft', 'live', 'closed'].includes(status)) patch.status = status;
  if (theme in THEMES) patch.theme = THEMES[theme];
  if (!isNaN(ends.getTime())) patch.ends_at = ends.toISOString();
  await db.from('campaigns').update(patch).eq('id', id);
  await audit(u.email, status === 'live' && row.status !== 'live' ? 'campaign.publish' : 'campaign.update', 'campaign', id, { status });
  revalidatePath('/admin/campaigns');
  redirect(`/admin/campaigns/${id}?saved=1`);
}
