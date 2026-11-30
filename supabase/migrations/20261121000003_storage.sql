-- Photo storage: buckets for car photos and profile avatars.
-- Anyone can view photos by URL (they appear on public profiles and trip cards). Users can only
-- upload, replace or delete files inside their own folder, named after their user id:
--   car-photos/<user id>/<file>.jpg   and   avatars/<user id>/<file>.jpg
-- Files must be JPEG and at most 1 MB (the app compresses photos to about 400 KB before upload).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('car-photos', 'car-photos', true, 1048576, array['image/jpeg']),
  ('avatars', 'avatars', true, 1048576, array['image/jpeg'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Reading through the API (needed to replace a file) is limited to the user's own folder;
-- public viewing by URL does not go through these rules.
create policy "Users can read their own photo files"
  on storage.objects for select to authenticated
  using (
    bucket_id in ('car-photos', 'avatars')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can upload into their own photo folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id in ('car-photos', 'avatars')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can replace their own photos"
  on storage.objects for update to authenticated
  using (
    bucket_id in ('car-photos', 'avatars')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id in ('car-photos', 'avatars')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can delete their own photos"
  on storage.objects for delete to authenticated
  using (
    bucket_id in ('car-photos', 'avatars')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
