import { requireUser } from '@/lib/auth';
import { admin } from '@/lib/supabase';
import { DashboardView, type Stats } from '@/components/DashboardView';
import { AutoForm } from '@/components/admin/AutoForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Dashboard' };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ campaign?: string; days?: string }> }) {
  await requireUser();
  const q = await searchParams;
  const days = ['7', '14', '30'].includes(q.days ?? '') ? Number(q.days) : 14;
  const db = admin();
  const { data: camps } = await db.from('campaigns').select('id, name').order('created_at');
  const campaign = camps?.find((c) => c.id === q.campaign)?.id ?? null;
  const { data, error } = await db.rpc('dashboard_stats', { p_campaign: campaign, p_days: days });
  return (
    <>
      <div className="phead">
        <h1>Dashboard</h1>
        <AutoForm>
          <label><span className="sr">Campaign</span><select name="campaign" defaultValue={campaign ?? ''}><option value="">All campaigns</option>{(camps ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label><span className="sr">Period</span><select name="days" defaultValue={String(days)}><option value="7">Last 7 days</option><option value="14">Last 14 days</option><option value="30">Last 30 days</option></select></label>
        </AutoForm>
      </div>
      {error || !data ? <p className="form__error">The dashboard data is unavailable. Run migration 004 in Supabase.</p> : <DashboardView s={data as Stats} />}
    </>
  );
}
