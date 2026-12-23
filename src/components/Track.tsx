'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { track } from '@/lib/track';

export function Track({ slug }: { slug: string }) {
  const path = usePathname();
  useEffect(() => { track(slug, 'page_view', path); }, [slug, path]);
  return null;
}
