import { notFound } from 'next/navigation';
import { getCampaign } from '@/lib/campaign';
import { CampaignShell } from '@/components/CampaignShell';

export const dynamic = 'force-dynamic';

export default async function CampaignLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const c = await getCampaign((await params).slug);
  if (!c) notFound();
  return <CampaignShell c={c}>{children}</CampaignShell>;
}
