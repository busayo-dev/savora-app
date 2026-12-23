import { notFound } from 'next/navigation';
import { getCampaign, isOpen } from '@/lib/campaign';
import { EnterView } from '@/components/public/EnterView';

export default async function Enter({ params }: { params: Promise<{ slug: string }> }) {
  const c = await getCampaign((await params).slug);
  if (!c) notFound();
  return <EnterView c={c} open={isOpen(c)} />;
}
