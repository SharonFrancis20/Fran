-- AFFLATUS private Storage bucket: post-images
--
-- Path convention (enforced below):
--   <user_id>/posts/<file>   post images, readable when the referencing post is visible
--   <user_id>/avatar/<file>  profile avatars, readable when referenced by profiles.avatar_path
--                            and the viewer passes can_view_profile_content
-- The bucket is private, so clients read files through signed URLs
-- (supabase.storage.from('post-images').createSignedUrl(...)), which these policies govern.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'post-images',
  'post-images',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "post-images: users upload into their own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'post-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (storage.foldername(name))[2] in ('posts', 'avatar')
  );

create policy "post-images: users update files in their own folder"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'post-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'post-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (storage.foldername(name))[2] in ('posts', 'avatar')
  );

create policy "post-images: users delete files in their own folder"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'post-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "post-images: read own files, avatars, and images of visible posts"
  on storage.objects for select
  to anon, authenticated
  using (
    bucket_id = 'post-images'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or exists (
        select 1
        from public.profiles profile
        where profile.avatar_path = storage.objects.name
          and public.can_view_profile_content(profile.id)
      )
      or exists (
        select 1
        from public.posts p
        where p.image_path = storage.objects.name
          and public.can_view_post(p.id)
      )
    )
  );
