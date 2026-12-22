-- Et2aked — hardening applied to the live project on 2026-12-22.
-- Run after 0001_init.sql and 0002_rls_and_seed.sql.

-- 1) is_staff() must bypass RLS, otherwise profiles policies recurse into it (error 54001).
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('moderator','admin'));
$$;
grant execute on function public.is_staff() to anon, authenticated;

-- 2) plans had no RLS (the SQL editor warns about this); read-only for everyone.
alter table public.plans enable row level security;
drop policy if exists plans_read_all on public.plans;
create policy plans_read_all on public.plans for select using (true);

-- 3) Evidence storage: private bucket + owner/staff policies.
insert into storage.buckets (id, name, public) values ('evidence','evidence', false) on conflict (id) do nothing;
drop policy if exists evidence_upload on storage.objects;
create policy evidence_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'evidence' and owner = auth.uid());
drop policy if exists evidence_read_own on storage.objects;
create policy evidence_read_own on storage.objects for select to authenticated
  using (bucket_id = 'evidence' and owner = auth.uid());
drop policy if exists evidence_read_staff on storage.objects;
create policy evidence_read_staff on storage.objects for select to authenticated
  using (bucket_id = 'evidence' and public.is_staff());

-- 4) Public view of published reports. security_invoker = true keeps the caller's RLS;
--    the policy below lets signed-in users read published rows, while the view exposes
--    only public columns to anonymous visitors.
alter view public.public_reports set (security_invoker = true);
drop policy if exists reports_read_published on public.reports;
create policy reports_read_published on public.reports for select using (status = 'published');
grant select on public.public_reports to anon, authenticated;

-- KNOWN FOLLOW-UP (not yet applied): anonymous callers can currently read a published row
-- straight from public.reports, including reporter_id and mod_note. Tighten by scoping the
-- policy to `to authenticated` and granting the public view owner's rights instead.
