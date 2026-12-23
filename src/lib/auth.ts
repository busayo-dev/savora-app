import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { admin } from './supabase';

export type Role = 'admin' | 'moderator' | 'viewer';

export async function sessionClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('Supabase is not configured');
  const store = await cookies();
  return createServerClient(url, key, { cookies: {
    getAll: () => store.getAll(),
    setAll: (list) => { try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* called from a Server Component: safe to ignore */ } },
  } });
}

export async function currentUser() {
  await connection(); // always render per request, never at build time
  try {
    const { data: { user } } = await (await sessionClient()).auth.getUser();
    if (!user) return null;
    const { data } = await admin().from('profiles').select('role, full_name').eq('user_id', user.id).single();
    return data ? { id: user.id, email: user.email ?? '', name: data.full_name as string, role: data.role as Role } : null;
  } catch { return null; }
}

// Every admin page AND every admin server action calls this: the layout alone does not protect actions.
export async function requireUser(roles: Role[] = ['admin', 'moderator', 'viewer']) {
  const u = await currentUser();
  if (!u) redirect('/admin/login');
  if (!roles.includes(u.role)) redirect('/admin/entries');
  return u;
}

export async function audit(actor: string, action: string, entity: string, id: string, metadata: object = {}) {
  await admin().from('audit_log').insert({ actor, action, entity, entity_id: id, metadata });
}
