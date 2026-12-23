'use client';
import { usePathname } from 'next/navigation';
import { Icon, type IconName } from '../Icon';

export function Nav({ isAdmin }: { isAdmin: boolean }) {
  const path = usePathname();
  const links: [string, string, IconName][] = [['/admin', 'Dashboard', 'chart'], ['/admin/entries', 'Entries', 'inbox'],
    ...(isAdmin ? [['/admin/campaigns', 'Campaigns', 'flag'], ['/admin/draws', 'Draws', 'ticket'], ['/admin/audit', 'Audit log', 'list']] as [string, string, IconName][] : [])];
  return (
    <nav className="anav" aria-label="Admin">
      {links.map(([h, l, i]) => <a key={h} href={h} aria-current={(h === '/admin' ? path === h : path.startsWith(h)) ? 'page' : undefined}><Icon name={i} size={22} /><span>{l}</span></a>)}
    </nav>
  );
}
