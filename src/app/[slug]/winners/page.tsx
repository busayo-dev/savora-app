import { notFound } from 'next/navigation';
import { getCampaign } from '@/lib/campaign';
import { getWinners } from '@/lib/winners';
import { WinnersView } from '@/components/public/WinnersView';

export default async function Winners({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = await getCampaign(slug);
  if (!c) notFound();
  return <WinnersView c={c} winners={await getWinners(slug)} />;
}
