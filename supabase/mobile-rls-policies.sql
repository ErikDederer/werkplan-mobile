-- Required setup step for werkplan-mobile against the shared Supabase
-- project (see ../README.md "Datenbank & Demo" before running this).
--
-- WerkPlan (the web dashboard) enables bare RLS — no policies — on
-- mechanics/jobs/job_parts (see its drizzle/0001_enable_rls_internal_tables.sql)
-- because it only ever reads/writes those tables through a server-side
-- Postgres connection that bypasses RLS entirely. Its anon key is only used
-- for the "Neue Anfragen" Realtime subscription, which needs SELECT on
-- booking_requests only.
--
-- werkplan-mobile has no backend of its own — it talks to Postgres directly
-- from the device via the anon key (@supabase/supabase-js), same as the
-- demo's "no auth" stance described in ../README.md and the web repo's
-- ARCHITECTURE.md. So it needs real anon SELECT/UPDATE/INSERT access to
-- these tables, not bare RLS. This is intentionally as open as the rest of
-- the public demo (anyone can already drag jobs around on the web
-- dashboard) — see ARCHITECTURE.md "Future: real multi-tenant version" in
-- the werkplan repo for what a production version would do instead
-- (Supabase Auth + per-workshop RLS policies keyed on auth.uid()).
--
-- Apply this against the shared project via the Supabase SQL editor or MCP
-- (the werkplan repo's own migrations were applied the same way — see its
-- ARCHITECTURE.md — so drizzle-kit's migration tracking was never
-- populated for this project; don't try to run this through drizzle-kit).

-- mechanics: read-only for the app (role picker avatars, assign sheet, workload).
drop policy if exists "Mobile demo: anon select mechanics" on public.mechanics;
create policy "Mobile demo: anon select mechanics" on public.mechanics
  for select to anon using (true);

-- jobs: full read, plus the writes every screen in the spec needs — status
-- stepper, notes, reassign, reschedule, and creating a job when a Meister
-- accepts a booking request.
drop policy if exists "Mobile demo: anon select jobs" on public.jobs;
create policy "Mobile demo: anon select jobs" on public.jobs
  for select to anon using (true);

drop policy if exists "Mobile demo: anon update jobs" on public.jobs;
create policy "Mobile demo: anon update jobs" on public.jobs
  for update to anon using (true) with check (true);

drop policy if exists "Mobile demo: anon insert jobs" on public.jobs;
create policy "Mobile demo: anon insert jobs" on public.jobs
  for insert to anon with check (true);

-- job_parts: read for the parts checklist, update for the per-item toggle.
drop policy if exists "Mobile demo: anon select job_parts" on public.job_parts;
create policy "Mobile demo: anon select job_parts" on public.job_parts
  for select to anon using (true);

drop policy if exists "Mobile demo: anon update job_parts" on public.job_parts;
create policy "Mobile demo: anon update job_parts" on public.job_parts
  for update to anon using (true) with check (true);

-- booking_requests: web's migration already grants anon SELECT (for its own
-- Realtime inbox). The mobile "Anfragen" screen also needs to flip status
-- on accept/decline.
drop policy if exists "Mobile demo: anon update booking_requests" on public.booking_requests;
create policy "Mobile demo: anon update booking_requests" on public.booking_requests
  for update to anon using (true) with check (true);

-- Realtime: booking_requests is already in the supabase_realtime publication
-- (web's migration). jobs isn't yet — "Mein Tag" needs live INSERT/UPDATE
-- events filtered by mechanic_id.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'jobs'
  ) then
    alter publication supabase_realtime add table jobs;
  end if;
end $$;
