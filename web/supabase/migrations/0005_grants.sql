-- Explicit table/function privileges for the API roles.
-- Supabase's default privileges do not always cover tables created by migration
-- runners, so grant them explicitly. All public tables have RLS enabled; the
-- policies in 0001_init.sql and 0004_admin.sql remain the sole access filter.

begin;

grant usage on schema public to anon, authenticated, service_role;
grant select on all tables in schema public to anon, authenticated, service_role;
grant insert, update, delete on all tables in schema public to authenticated, service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;
grant execute on all functions in schema public to anon, authenticated, service_role;

-- Customers may edit their own contact details, never their role.
revoke update on profiles from anon, authenticated;
grant update (full_name, phone) on profiles to authenticated;

notify pgrst, 'reload schema';

commit;
