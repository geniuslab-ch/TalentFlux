-- Radar TalentFlux : stockage privé des CV originaux (PDF / Word).
-- À lancer une fois dans Supabase → SQL Editor → New query → Run.
-- Les fichiers ne sont visibles que par les membres du Radar, via des liens temporaires (10 minutes).

insert into storage.buckets (id, name, public, file_size_limit)
values ('radar-cvs', 'radar-cvs', false, 20971520)
on conflict (id) do update set public = false;

drop policy if exists "radar cvs read" on storage.objects;
drop policy if exists "radar cvs insert" on storage.objects;
drop policy if exists "radar cvs update" on storage.objects;
drop policy if exists "radar cvs delete" on storage.objects;
create policy "radar cvs read" on storage.objects for select to authenticated
  using (bucket_id = 'radar-cvs' and (select public.radar_is_member()));
create policy "radar cvs insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'radar-cvs' and (select public.radar_is_member()));
create policy "radar cvs update" on storage.objects for update to authenticated
  using (bucket_id = 'radar-cvs' and (select public.radar_is_member()));
create policy "radar cvs delete" on storage.objects for delete to authenticated
  using (bucket_id = 'radar-cvs' and (select public.radar_is_member()));
