import { requireUser } from '@/lib/auth';
import { signOut } from '../actions';
import { Nav } from '@/components/admin/Nav';
import { Icon } from '@/components/Icon';

export const dynamic = 'force-dynamic';

export default async function Panel({ children }: { children: React.ReactNode }) {
  const u = await requireUser();
  return (
    <div className="admin shell">
      <header className="aside">
        <a className="mark" href="/admin">SAVORA</a>
        <Nav isAdmin={u.role === 'admin'} />
        <div className="who">
          <span><b>{u.name}</b><small>{u.email}</small></span><em>{u.role}</em>
          <form action={signOut}><button className="who__out"><Icon name="out" size={18} /><span>Sign out</span></button></form>
        </div>
      </header>
      <main className="amain">{children}</main>
    </div>
  );
}
