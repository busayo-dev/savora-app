import { notFound } from 'next/navigation';
import { getCampaign } from '@/lib/campaign';
import { ThanksView } from '@/components/public/ThanksView';

export default async function Thanks({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ ref?: string }> }) {
  const { slug } = await params;
  const { ref } = await searchParams;
  const c = await getCampaign(slug);
  if (!c) notFound();
  return <ThanksView c={c} code={ref && /^SV-[0-9A-F]{8}$/.test(ref) ? ref : undefined} />;
}
