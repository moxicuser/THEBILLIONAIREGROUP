-- Storage bucket for product, gallery and brand images.
-- Public read; only staff may write through the authenticated role.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  10485760, -- 10 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "media public read" on storage.objects
  for select using (bucket_id = 'media');

create policy "media staff insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and is_staff());

create policy "media staff update" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and is_staff())
  with check (bucket_id = 'media' and is_staff());

create policy "media staff delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and is_staff());
