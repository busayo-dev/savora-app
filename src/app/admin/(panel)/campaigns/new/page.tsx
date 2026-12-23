import { requireUser } from '@/lib/auth';
import { Icon } from '@/components/Icon';
import { CampaignEditor } from '@/components/admin/CampaignEditor';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'New campaign' };
const ERRORS: Record<string, string> = { invalid: 'Check the choices and try again.', name: 'Enter a campaign name.', slug: 'Use 3 to 40 lowercase letters, numbers or dashes for the web address.', date: 'Choose a last day that is in the future.', lang: 'That language is not available for this template.', taken: 'That web address is already used.', save: 'The campaign could not be saved.' };

export default async function NewCampaign({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireUser(['admin']);
  const { error } = await searchParams;
  const defaultDate = new Date(Date.now() + 30 * 864e5).toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' });
  return (
    <>
      <div className="phead"><div><a className="crumb" href="/admin/campaigns"><Icon name="left" size={16} />Campaigns</a><h1>New campaign</h1></div></div>
      <CampaignEditor defaultDate={defaultDate} error={error ? ERRORS[error] ?? 'Something went wrong.' : undefined} />
    </>
  );
}
