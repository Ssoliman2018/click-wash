-- Public bucket so `getPublicUrl` works in the app for list thumbnails (paths still scoped per user).
insert into storage.buckets (id, name, public)
values ('vehicle-uploads', 'vehicle-uploads', true)
on conflict (id) do nothing;

-- Path layout: vehicles/{user_id}/{vehicle_id}/{filename}
create policy "vehicle_uploads_insert_own"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'vehicle-uploads'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

create policy "vehicle_uploads_update_own"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'vehicle-uploads'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

create policy "vehicle_uploads_delete_own"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'vehicle-uploads'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

-- Public read (bucket is public); tighten later if you switch to signed URLs only.
create policy "vehicle_uploads_select_public"
  on storage.objects for select
  using (bucket_id = 'vehicle-uploads');
