import { notFound } from 'next/navigation';
import { getCampaign } from '@/lib/campaign';
import { TermsView } from '@/components/public/TermsView';

export default async function Terms({ params }: { params: Promise<{ slug: string }> }) {
  const c = await getCampaign((await params).slug);
  if (!c) notFound();
  return <TermsView c={c} />;
}
