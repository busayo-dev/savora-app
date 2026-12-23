import { admin } from './supabase';
import { currentUser } from './auth';
import { COOK_EN, THEMES, type Content } from '@/data/content';

export type Campaign = { id?: string; slug: string; name: string; type: 'media' | 'code'; status: 'draft' | 'live' | 'closed'; locale: 'en' | 'fr'; endsAt: string; theme: Record<string, string>; text: Content };
const SEED: Campaign = { slug: 'cook-and-win', name: 'Savora Cook & Win', type: 'media', status: 'live', locale: 'en', endsAt: '2027-02-14T22:59:00Z', theme: THEMES.red, text: COOK_EN };

// Reads a campaign from the database. Without a database, the built-in Cook & Win keeps the site previewable.
export async function getCampaign(slug: string): Promise<Campaign | null> {
  let row: Record<string, any> | null = null;
  try { row = (await admin().from('campaigns').select('*').eq('slug', slug).maybeSingle()).data; } catch { /* no database */ }
  if (!row) return slug === SEED.slug ? SEED : null;
  const text = (row.content ?? (row.slug === SEED.slug ? COOK_EN : null)) as Content | null;
  if (!text) return null;
  const c: Campaign = { id: row.id, slug: row.slug, name: row.name, type: row.type, status: row.status, locale: row.locale, endsAt: row.ends_at, theme: row.theme ?? THEMES.red, text };
  if (c.status === 'draft') { const u = await currentUser(); if (!u || u.role === 'viewer') return null; } // drafts are visible to staff only
  return c;
}
export const isOpen = (c: Campaign) => c.status === 'live' && Date.now() < new Date(c.endsAt).getTime();
