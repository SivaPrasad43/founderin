-- FounderIn: registration fields (phone, photo) + avatars storage bucket
-- Run in Supabase SQL editor, or `supabase db push` with the CLI.

alter table public.profiles
  add column phone             text,
  add column google_avatar_url text;

comment on column public.profiles.phone is 'E.164, e.g. +919876543210. Not verified.';
comment on column public.profiles.google_avatar_url is 'Original Google photo, kept so members can revert a custom upload.';

-- Backfill Google photo for existing members.
update public.profiles
  set google_avatar_url = avatar_url
  where google_avatar_url is null;

-- Phone is required to finish onboarding. `not valid` skips members who
-- onboarded before this migration; new writes are still checked.
alter table public.profiles
  add constraint onboarded_requires_phone
  check (onboarded_at is null or phone is not null) not valid;

-- Seed google_avatar_url on signup too.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  google_photo text := coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture');
begin
  insert into public.profiles (id, email, full_name, avatar_url, google_avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    google_photo,
    google_photo
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Members may now change their photo and phone.
grant update (avatar_url, phone) on public.profiles to authenticated;

-- Avatars bucket: public read, 2MB, images only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Members may write only inside their own folder: avatars/{user_id}/...
create policy "Members can upload own avatar"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Members can update own avatar"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Members can delete own avatar"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- upsert needs select on the existing object.
create policy "Members can read own avatar object"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
