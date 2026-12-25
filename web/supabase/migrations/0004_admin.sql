-- The Billionaire Group — admin hardening
-- Forward-only migration. Apply after 0001–0003.

begin;

-- ---------------------------------------------------------------------------
-- Audit log: staff may append entries, but never rewrite history.
-- 0001 granted staff SELECT only, so admin actions writing to audit_log were
-- rejected by RLS. Rows are attributed to the signed-in user; inserts on
-- behalf of someone else are refused.
-- ---------------------------------------------------------------------------

create policy audit_log_staff_insert on audit_log
  for insert
  with check (actor_id = auth.uid() and is_staff());

-- No UPDATE or DELETE policies on purpose: the trail is append-only. Only the
-- service role (operator tooling) can correct or purge entries.

commit;
