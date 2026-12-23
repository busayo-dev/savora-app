-- Simple analytics and the dashboard query. Run after 003_draws.sql.
create table events (
  id bigint generated always as identity primary key,
  campaign_id uuid references campaigns(id),
  type text not null check (type in ('page_view', 'entry_started', 'entry_submitted')),
  path text, session_id text,           -- random per browser tab session, no personal data
  country text, created_at timestamptz not null default now()
);
create index on events (campaign_id, type, created_at);
alter table events enable row level security;   -- no public policies; only the server writes and reads

-- All dashboard numbers come from this one function, so the page stays fast as data grows.
create function dashboard_stats(p_campaign uuid, p_days int) returns jsonb language sql stable security definer set search_path = public as $$
  with p as (select ((date_trunc('day', now() at time zone 'Africa/Lagos') - ((p_days - 1) * interval '1 day')) at time zone 'Africa/Lagos') as since),
  ev as (select e.* from events e, p where e.created_at >= p.since and (p_campaign is null or e.campaign_id = p_campaign)),
  en as (select n.* from entries n, p where n.created_at >= p.since and (p_campaign is null or n.campaign_id = p_campaign)),
  days as (select generate_series(0, p_days - 1) as i)
  select jsonb_build_object(
    'views', (select count(*) from ev where type = 'page_view'),
    'visitors', (select count(distinct session_id) from ev where type = 'page_view'),
    'started', (select count(distinct session_id) from ev where type = 'entry_started'),
    'submitted', (select count(*) from ev where type = 'entry_submitted'),
    'entries', (select count(*) from en),
    'approved', (select count(*) from en where status = 'approved'),
    'pending', (select count(*) from en where status = 'pending'),
    'daily', (select jsonb_agg(jsonb_build_object(
        'day', to_char((now() at time zone 'Africa/Lagos')::date - (p_days - 1 - i), 'YYYY-MM-DD'),
        'visitors', (select count(distinct session_id) from ev where type = 'page_view' and (ev.created_at at time zone 'Africa/Lagos')::date = (now() at time zone 'Africa/Lagos')::date - (p_days - 1 - i)),
        'entries', (select count(*) from en where (en.created_at at time zone 'Africa/Lagos')::date = (now() at time zone 'Africa/Lagos')::date - (p_days - 1 - i))
      ) order by i) from days),
    'countries', (select coalesce(jsonb_agg(jsonb_build_object('country', country, 'n', n) order by n desc), '[]'::jsonb) from (select country, count(*) as n from en group by country) c)
  );
$$;
revoke all on function dashboard_stats(uuid, int) from public, anon, authenticated;
grant execute on function dashboard_stats(uuid, int) to service_role;
