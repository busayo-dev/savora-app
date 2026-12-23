import { admin } from './supabase';
export type Winner = { display_name: string; country: string; week_label: string; photo_id: string | null };

export async function getWinners(slug: string): Promise<Winner[]> {
  try {
    const { data } = await admin().from('winners').select('display_name, country, week_label, photo_id, campaigns!inner(slug)').eq('published', true).eq('campaigns.slug', slug).order('created_at');
    return (data ?? []) as unknown as Winner[];
  } catch { return []; }
}
