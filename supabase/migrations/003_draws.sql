-- Prize draws and public winners. Run after 002_admin.sql.
create table draws (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns(id),
  run_by text not null, run_at timestamptz not null default now(),
  eligible_count int not null,
  eligible_hash text not null,      -- SHA-256 of the sorted eligible entry ids, joined with commas
  random_index int not null,        -- position of the winner in that sorted list, counting from 0
  winner_entry_id uuid not null references entries(id)
);
create table winners (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns(id),
  draw_id uuid references draws(id),
  entry_id uuid unique references entries(id),   -- an entry can only win once
  display_name text not null, country text not null, week_label text not null,
  photo_id text,                                   -- Cloudinary public ID; real winners need written consent for photos
  published boolean not null default false, created_at timestamptz not null default now()
);
alter table draws enable row level security;
alter table winners enable row level security;   -- no public policies; the server reads published winners with the service role
create function draws_insert_only() returns trigger language plpgsql as $$ begin raise exception 'draws are insert-only'; end $$;
create trigger draws_no_change before update or delete on draws for each row execute function draws_insert_only();

-- Fictional demo winners so the public page has content.
insert into winners (campaign_id, display_name, country, week_label, photo_id, published)
select id, v.n, v.c, v.w, v.p, true from campaigns, (values ('Ngozi A.', 'Nigeria', 'Week 1', 'IMG-22'), ('Kwame B.', 'Ghana', 'Week 2', 'IMG-23'), ('Amara E.', 'Nigeria', 'Week 3', 'IMG-24')) as v(n, c, w, p)
where slug = 'cook-and-win';
