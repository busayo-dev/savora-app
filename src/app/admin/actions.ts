'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { audit, requireUser, sessionClient } from '@/lib/auth';
import { admin } from '@/lib/supabase';

export async function signIn(_prev: { error?: string } | undefined, fd: FormData): Promise<{ error?: string } | undefined> {
  const email = String(fd.get('email') ?? '').trim(), password = String(fd.get('password') ?? '');
  if (!email || !password) return { error: 'Enter your email and password.' };
  try {
    const { error } = await (await sessionClient()).auth.signInWithPassword({ email, password });
    if (error) return { error: 'The email or password is not correct.' };
  } catch { return { error: 'Sign in is unavailable right now.' }; }
  redirect('/admin');
}

export async function signOut() {
  try { await (await sessionClient()).auth.signOut(); } catch { /* nothing to sign out of */ }
  redirect('/admin/login');
}

const VERB = { approved: 'approve', rejected: 'reject', flagged: 'flag' } as const;

export async function moderate(fd: FormData) {
  const u = await requireUser(['admin', 'moderator']);
  const id = String(fd.get('id')), status = String(fd.get('status')), note = String(fd.get('note') ?? '').trim().slice(0, 500);
  if (!/^[0-9a-f-]{36}$/.test(id) || !(status in VERB)) return;
  if (status === 'rejected' && !note) redirect(`/admin/entries/${id}?error=note`);
  const { error } = await admin().from('entries').update({ status, moderated_by: u.id, moderated_at: new Date().toISOString(), moderation_note: note || null }).eq('id', id);
  if (!error) await audit(u.email, `entry.${VERB[status as keyof typeof VERB]}`, 'entry', id, { note });
  revalidatePath('/admin/entries');
  redirect(`/admin/entries/${id}`);
}
