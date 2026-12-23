import { createClient } from '@supabase/supabase-js';
// Server only. The secret key (sb_secret_...) never reaches the browser, so it has no NEXT_PUBLIC prefix.
export function admin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error('Supabase is not configured');
  return createClient(url, key, { auth: { persistSession: false } });
}
