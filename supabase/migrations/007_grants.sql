-- Explicit permissions for the new key system. Run after 006.
-- The secret key acts as the service_role Postgres role, so grant it access to the app's tables explicitly
-- (a missing grant gives a permission error even for service_role).
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;

-- Nothing in this app reads or writes these tables from the browser, so take the public roles' access away as well as relying on RLS.
revoke all on table campaigns, entries, audit_log, profiles, draws, winners, events, pack_codes from anon, authenticated;
