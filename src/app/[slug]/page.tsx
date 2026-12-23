import { notFound } from 'next/navigation';
import { getCampaign } from '@/lib/campaign';
import { CampaignHome } from '@/components/CampaignHome';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return { title: (await getCampaign((await params).slug))?.name };
}
export default async function Home({ params }: { params: Promise<{ slug: string }> }) {
  const c = await getCampaign((await params).slug);
  if (!c) notFound();
  return <CampaignHome c={c} />;
}
