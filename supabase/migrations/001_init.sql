-- Savora demo: first migration. Run in the Supabase SQL editor.
create extension if not exists pgcrypto;

create table campaigns (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, name text not null,
  type text not null check (type in ('media', 'code')),
  status text not null default 'live' check (status in ('draft', 'live', 'closed')),
  locale text not null default 'en',
  starts_at timestamptz not null default now(), ends_at timestamptz not null,
  terms_version int not null default 1, created_at timestamptz not null default now()
);

create table entries (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns(id),
  full_name text not null, email text not null, phone text not null, country text not null,
  receipt_number text, media_path text, media_type text,
  consent_at timestamptz not null, terms_version int not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'flagged')),
  moderated_by uuid, moderated_at timestamptz, moderation_note text,
  ip_hash text not null, created_at timestamptz not null default now()
);
create index on entries (campaign_id, status);
create index on entries (ip_hash, created_at);

create table audit_log (
  id bigint generated always as identity primary key,
  actor text, action text not null, entity text, entity_id text,
  metadata jsonb not null default '{}', created_at timestamptz not null default now()
);
create function audit_insert_only() returns trigger language plpgsql as $$ begin raise exception 'audit_log is insert-only'; end $$;
create trigger audit_no_change before update or delete on audit_log for each row execute function audit_insert_only();

-- Row Level Security on, with no public policies: the browser can never read or write these tables.
-- All public writes go through server actions that validate input and use the secret key.
alter table campaigns enable row level security;
alter table entries enable row level security;
alter table audit_log enable row level security;

-- Private bucket for entry photos and videos (direct uploads use short-lived signed tokens).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('entries', 'entries', false, 31457280, array['image/jpeg', 'image/png', 'image/webp', 'video/mp4'])
on conflict (id) do nothing;

insert into campaigns (slug, name, type, locale, ends_at)
values ('cook-and-win', 'Savora Cook & Win', 'media', 'en', '2027-02-14T22:59:00Z') on conflict (slug) do nothing;
