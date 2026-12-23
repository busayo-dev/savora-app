'use server';
import { createHash, randomInt } from 'node:crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { audit, requireUser } from '@/lib/auth';
import { admin } from '@/lib/supabase';
import { maskName } from '@/lib/format';

const UUID = /^[0-9a-f-]{36}$/;

export async function runDraw(fd: FormData) {
  const u = await requireUser(['admin']);
  const campaignId = String(fd.get('campaignId'));
  if (!UUID.test(campaignId) || fd.get('confirm') !== 'on') redirect('/admin/draws?error=confirm');
  const db = admin();
  const { data: won } = await db.from('winners').select('entry_id').eq('campaign_id', campaignId).not('entry_id', 'is', null);
  const taken = new Set((won ?? []).map((w) => w.entry_id));
  const { data: approved } = await db.from('entries').select('id, full_name, country').eq('campaign_id', campaignId).eq('status', 'approved').order('id');
  const pool = (approved ?? []).filter((e) => !taken.has(e.id));
  if (!pool.length) redirect('/admin/draws?error=empty');

  const index = randomInt(0, pool.length); // cryptographically secure
  const winner = pool[index];
  const hash = createHash('sha256').update(pool.map((e) => e.id).join(',')).digest('hex');
  const { data: draw } = await db.from('draws').insert({ campaign_id: campaignId, run_by: u.email, eligible_count: pool.length, eligible_hash: hash, random_index: index, winner_entry_id: winner.id }).select('id').single();
  if (!draw) redirect('/admin/draws?error=save');
  const when = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Lagos' });
  await db.from('winners').insert({ campaign_id: campaignId, draw_id: draw.id, entry_id: winner.id, display_name: maskName(winner.full_name), country: winner.country, week_label: `Draw of ${when}` });
  await audit(u.email, 'draw.run', 'draw', draw.id, { eligible_count: pool.length, eligible_hash: hash, index, winner_entry_id: winner.id });
  revalidatePath('/admin/draws');
  redirect('/admin/draws');
}

export async function setPublished(fd: FormData) {
  const u = await requireUser(['admin']);
  const id = String(fd.get('id')), publish = fd.get('publish') === 'true';
  if (!UUID.test(id)) return;
  if (publish && fd.get('consent') !== 'on') redirect('/admin/draws?error=consent');
  await admin().from('winners').update({ published: publish }).eq('id', id);
  await audit(u.email, publish ? 'winner.publish' : 'winner.unpublish', 'winner', id);
  revalidatePath('/admin/draws');
  revalidatePath('/[slug]/winners', 'page');
  redirect('/admin/draws');
}
