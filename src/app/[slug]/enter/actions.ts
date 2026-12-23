'use server';
import { createHash, randomUUID } from 'node:crypto';
import { headers } from 'next/headers';
import { z } from 'zod';
import { admin } from '@/lib/supabase';
import { getCampaign, isOpen } from '@/lib/campaign';

const TYPES: Record<string, { ext: string; max: number }> = {
  'image/jpeg': { ext: 'jpg', max: 5e6 }, 'image/png': { ext: 'png', max: 5e6 },
  'image/webp': { ext: 'webp', max: 5e6 }, 'video/mp4': { ext: 'mp4', max: 30e6 },
};
// Errors are returned as keys. The form turns them into the campaign's own language.
type Result<T> = ({ ok: true } & T) | { ok: false; error?: string; fields?: Record<string, string> };

// Step 1 (photo campaigns): check the file's type and size, then give the browser a short-lived signed upload token.
export async function getUploadUrl(slug: string, file: { type: string; size: number }): Promise<Result<{ path: string; token: string }>> {
  const c = await getCampaign(slug);
  const rule = TYPES[file.type];
  if (!c || !isOpen(c)) return { ok: false, error: 'closed' };
  if (!rule) return { ok: false, error: 'type' };
  if (file.size > rule.max) return { ok: false, error: 'size' };
  const path = `${slug}/${randomUUID()}.${rule.ext}`;
  const { data, error } = await admin().storage.from('entries').createSignedUploadUrl(path);
  if (error || !data) return { ok: false, error: 'unavailable' };
  return { ok: true, path, token: data.token };
}

const base = z.object({
  fullName: z.string().trim().min(2, 'name').max(80),
  email: z.string().trim().toLowerCase().email('email'),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/, 'phone'),
  country: z.string().min(1, 'country'),
  consent: z.string().refine((v) => v === 'on', 'consent'),
});
const mediaSchema = base.extend({ receipt: z.string().trim().regex(/^[A-Za-z0-9-]{4,30}$/, 'receipt'), mediaPath: z.string().regex(/^[a-z0-9-]+\/[0-9a-f-]{36}\.(jpg|png|webp|mp4)$/, 'media') });
const codeSchema = base.extend({ code: z.string().trim().regex(/^[A-Za-z0-9-]{6,16}$/, 'code') });

// Step 2: validate again on the server, rate limit, claim the pack code if needed, store the entry and log it.
export async function submitEntry(slug: string, fd: FormData): Promise<Result<{ ref: string }>> {
  if (fd.get('website')) return { ok: true, ref: 'SV-00000000' }; // honeypot: bots get a fake success
  const c = await getCampaign(slug);
  if (!c || !isOpen(c)) return { ok: false, error: 'closed' };
  const parsed = (c.type === 'code' ? codeSchema : mediaSchema).safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[i.path[0] === 'mediaPath' ? 'media' : String(i.path[0])] ??= i.message;
    return { ok: false, fields };
  }
  const d = parsed.data as Record<string, string>;
  const db = admin();
  const { data: camp } = await db.from('campaigns').select('id, terms_version').eq('slug', slug).single();
  if (!camp) return { ok: false, error: 'unavailable' };
  if (c.type === 'media') {
    if (!d.mediaPath.startsWith(`${slug}/`)) return { ok: false, fields: { media: 'media' } };
    const { data: found } = await db.storage.from('entries').exists(d.mediaPath);
    if (!found) return { ok: false, fields: { media: 'missing' } };
  }
  const ip = ((await headers()).get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  const ipHash = createHash('sha256').update(ip + (process.env.IP_SALT ?? '')).digest('hex');
  const { count } = await db.from('entries').select('id', { count: 'exact', head: true }).eq('ip_hash', ipHash).gte('created_at', new Date(Date.now() - 36e5).toISOString());
  if ((count ?? 0) >= 5) return { ok: false, error: 'rate' };

  // A pack code can be used once: claim it first, and give it back if saving fails.
  const code = c.type === 'code' ? d.code.toUpperCase() : null;
  if (code) {
    const { data: claimed } = await db.from('pack_codes').update({ used_at: new Date().toISOString() }).eq('campaign_id', camp.id).eq('code', code).is('used_at', null).select('code');
    if (!claimed?.length) return { ok: false, fields: { code: 'codeUsed' } };
  }
  const { data: row, error } = await db.from('entries').insert({
    campaign_id: camp.id, full_name: d.fullName, email: d.email, phone: d.phone, country: d.country,
    receipt_number: c.type === 'media' ? d.receipt : null, media_path: c.type === 'media' ? d.mediaPath : null,
    media_type: c.type === 'media' ? (d.mediaPath.endsWith('mp4') ? 'video' : 'image') : null, pack_code: code,
    consent_at: new Date().toISOString(), terms_version: camp.terms_version, ip_hash: ipHash,
  }).select('id').single();
  if (error || !row) {
    if (code) await db.from('pack_codes').update({ used_at: null }).eq('campaign_id', camp.id).eq('code', code);
    return { ok: false, error: 'save' };
  }
  await db.from('events').insert({ campaign_id: camp.id, type: 'entry_submitted', path: `/${slug}/enter`, session_id: 'entry' });
  await db.from('audit_log').insert({ actor: 'public', action: 'entry.submit', entity: 'entry', entity_id: row.id, metadata: { slug } });
  return { ok: true, ref: 'SV-' + row.id.slice(0, 8).toUpperCase() };
}
