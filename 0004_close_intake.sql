-- Intake closed on 2026-12-22 while no moderator is staffed.
-- A report that arrives unseen is worse than no report: it makes the reporter
-- believe something happened. Re-open by re-creating the three policies below.

drop policy if exists reports_insert_own on public.reports;
drop policy if exists evidence_insert_own on public.evidence;
drop policy if exists evidence_upload on storage.objects;

-- To re-open intake once moderation is staffed, run:
-- create policy reports_insert_own on public.reports for insert
--   with check (reporter_id = auth.uid() and status = 'submitted');
-- create policy evidence_insert_own on public.evidence for insert
--   with check (uploaded_by = auth.uid());
-- create policy evidence_upload on storage.objects for insert to authenticated
--   with check (bucket_id = 'evidence' and owner = auth.uid());
