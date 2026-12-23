-- OPTIONAL demo data so the dashboard has shape. Fictional only. Run once, and remove before any real launch:
--   delete from events where session_id like 'seed-%';  delete from entries where ip_hash = 'seed';
insert into entries (campaign_id, full_name, email, phone, country, receipt_number, consent_at, terms_version, status, ip_hash, created_at)
select c.id, 'Demo Entrant ' || g, 'demo' || g || '@example.com', '+23480000' || lpad(g::text, 5, '0'),
  (array['Nigeria','Nigeria','Nigeria','Ghana','Ghana','Algeria','DR Congo','South Africa'])[1 + floor(random() * 8)::int],
  'SEED-' || lpad(g::text, 4, '0'), now(), 1,
  (array['approved','approved','approved','pending','pending','flagged','rejected'])[1 + floor(random() * 7)::int],
  'seed', now() - random() * interval '14 days'
from campaigns c, generate_series(1, 48) g where c.slug = 'cook-and-win';

insert into events (campaign_id, type, path, session_id, country, created_at)
select c.id, 'page_view', '/cook-and-win', 'seed-' || g, (array['NG','NG','NG','GH','GH','DZ','CD','ZA'])[1 + floor(random() * 8)::int], now() - random() * interval '14 days'
from campaigns c, generate_series(1, 520) g where c.slug = 'cook-and-win';
insert into events (campaign_id, type, path, session_id, created_at)
select c.id, 'page_view', '/cook-and-win/how-it-works', 'seed-' || g, now() - random() * interval '14 days' from campaigns c, generate_series(1, 520) g where c.slug = 'cook-and-win' and g % 3 = 0;
insert into events (campaign_id, type, path, session_id, created_at)
select c.id, 'entry_started', '/cook-and-win/enter', 'seed-' || g, now() - random() * interval '14 days' from campaigns c, generate_series(1, 520) g where c.slug = 'cook-and-win' and g % 5 = 0;
insert into events (campaign_id, type, path, session_id, created_at)
select campaign_id, 'entry_submitted', '/cook-and-win/enter', 'seed-entry', created_at from entries where ip_hash = 'seed';
