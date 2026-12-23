import { admin } from '@/lib/supabase';

const done = () => new Response(null, { status: 204 });

export async function POST(req: Request) {
  try {
    if (/bot|crawl|spider|preview/i.test(req.headers.get('user-agent') ?? '')) return done();
    const b = await req.json();
    const { slug, type, path, sid } = b ?? {};
    if (typeof slug !== 'string' || !/^[a-z0-9-]{1,60}$/.test(slug) || !['page_view', 'entry_started'].includes(type)) return done();
    if (typeof path !== 'string' || !path.startsWith(`/${slug}`) || path.length > 200) return done();
    if (typeof sid !== 'string' || !/^[0-9a-f-]{36}$/.test(sid)) return done();
    const db = admin();
    const { data: c } = await db.from('campaigns').select('id').eq('slug', slug).single();
    if (c) await db.from('events').insert({ campaign_id: c.id, type, path, session_id: sid, country: req.headers.get('x-vercel-ip-country') });
  } catch { /* ignore: tracking is best effort */ }
  return done();
}
