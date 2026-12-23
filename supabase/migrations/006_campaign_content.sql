-- Campaigns become fully data driven: theme and copy live in the database. Run after 005.
alter table campaigns add column theme jsonb, add column content jsonb;   -- null for the seeded cook-and-win row: the app falls back to its built-in content
alter table entries add column pack_code text;
create unique index entries_code_once on entries (campaign_id, pack_code) where pack_code is not null;

create table pack_codes (
  campaign_id uuid not null references campaigns(id) on delete cascade,
  code text not null, used_at timestamptz,
  primary key (campaign_id, code)
);
alter table pack_codes enable row level security;   -- no public policies; the server validates and claims codes
