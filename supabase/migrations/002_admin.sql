-- Staff roles. Run after 001_init.sql.
create table profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('admin', 'moderator', 'viewer')),
  created_at timestamptz not null default now()
);
alter table profiles enable row level security; -- no public policies; read by the server with the service role only

-- 1) In Supabase: Authentication > Users > Add user (tick "Auto confirm user") for three demo logins.
-- 2) Then give each a role, using the emails you chose:
insert into profiles (user_id, full_name, role) select id, 'Demo Admin', 'admin' from auth.users where email = 'admin@savora-demo.test';
insert into profiles (user_id, full_name, role) select id, 'Demo Moderator', 'moderator' from auth.users where email = 'moderator@savora-demo.test';
insert into profiles (user_id, full_name, role) select id, 'Demo Viewer', 'viewer' from auth.users where email = 'viewer@savora-demo.test';
