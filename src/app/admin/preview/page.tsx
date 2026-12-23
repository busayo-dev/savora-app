import { requireUser } from '@/lib/auth';
import { PreviewClient } from './PreviewClient';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Preview', robots: { index: false } };

export default async function Preview() {
  await requireUser(['admin']);
  return <PreviewClient />;
}
