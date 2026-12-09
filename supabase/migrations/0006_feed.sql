-- FounderIn: startup feed + investor contact requests. Run after 0005.
-- Run in Supabase SQL editor (as one script), or `supabase db push` with the CLI.
-- Then run supabase/tests/0006_feed_rls.sql to check the policies (rolls back).

-- ── Helpers ──────────────────────────────────────────────────────────────────
-- security definer so they can read the caller's own profile row from RLS policies
-- on other tables without recursion; each returns facts about the caller only.

-- Mirrors isProfileComplete() in src/features/profile/schema.ts.
create or replace function public.is_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and onboarded_at is not null and terms_accepted_at is not null
  );
$$;

create or replace function public.my_role()
returns public.member_role
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid());
$$;

revoke execute on function public.is_member(), public.my_role() from public, anon;
grant execute on function public.is_member(), public.my_role() to authenticated;

-- ── Public member cards ──────────────────────────────────────────────────────
-- Profiles RLS shows members only their own row. This view (owner rights, so it
-- bypasses that RLS) exposes the safe columns of registered members to other
-- registered members. Never add phone or email here.
-- Supabase Security Advisor flags this as a "security definer view": intended. Do NOT set
-- security_invoker — cards would come back empty and contact requests would all be rejected.
create or replace view public.member_cards as
  select id, full_name, avatar_url, role, city, country, business_name, industry,
         business_stage, business_about, website, organisation, investment_sectors,
         specialty, linkedin_url, onboarded_at
  from public.profiles
  where onboarded_at is not null
    and terms_accepted_at is not null
    and public.is_member();

revoke all on public.member_cards from public, anon, authenticated;
grant select on public.member_cards to authenticated;

-- ── Posts ────────────────────────────────────────────────────────────────────
create table public.posts (
  id         uuid primary key default gen_random_uuid(),
  author_id  uuid not null references public.profiles (id) on delete cascade,
  body       text not null,
  image_url  text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint posts_body_length check (char_length(btrim(body)) between 1 and 2000),
  -- Image must live in the author's own folder of the post-images bucket.
  constraint posts_image_own_folder check (
    image_url is null
    or (image_url like '%/storage/v1/object/public/post-images/' || author_id::text || '/%'
        and position('..' in image_url) = 0)
  )
);

comment on table public.posts is 'Startup feed posts. Investors cannot post.';

create index posts_created_at_idx on public.posts (created_at desc, id desc);
create index posts_author_idx on public.posts (author_id, created_at desc);

create trigger posts_set_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();

alter table public.posts enable row level security;

create policy "Members can read posts"
  on public.posts for select
  to authenticated
  using ((select public.is_member()));

create policy "Non-investors can create own posts"
  on public.posts for insert
  to authenticated
  with check (
    author_id = (select auth.uid())
    and (select public.is_member())
    and (select public.my_role()) <> 'investor'
  );

create policy "Authors can edit own posts"
  on public.posts for update
  to authenticated
  using (author_id = (select auth.uid()))
  with check (author_id = (select auth.uid()));

create policy "Authors and admins can delete posts"
  on public.posts for delete
  to authenticated
  using (author_id = (select auth.uid()) or (select public.is_admin()));

revoke all on public.posts from public, anon, authenticated;
grant select, delete on public.posts to authenticated;
grant insert (author_id, body, image_url) on public.posts to authenticated;
grant update (body, image_url) on public.posts to authenticated;

-- ── Contact requests ─────────────────────────────────────────────────────────
create type public.contact_request_status as enum ('pending', 'accepted', 'declined');

create table public.contact_requests (
  id           uuid primary key default gen_random_uuid(),
  investor_id  uuid not null references public.profiles (id) on delete cascade,
  member_id    uuid not null references public.profiles (id) on delete cascade,
  note         text,
  status       public.contact_request_status not null default 'pending',
  created_at   timestamptz not null default now(),
  responded_at timestamptz,

  -- One request per investor → member, ever: a declined request is final.
  constraint contact_requests_pair_unique unique (investor_id, member_id),
  constraint contact_requests_not_self check (investor_id <> member_id),
  constraint contact_requests_note_length check (char_length(note) <= 300)
);

comment on table public.contact_requests is 'Investor asks a member for contact; phones are shared once accepted.';

create index contact_requests_member_idx on public.contact_requests (member_id, status, created_at desc);

create or replace function public.set_responded_at()
returns trigger
language plpgsql
as $$
begin
  if new.status is distinct from old.status then
    new.responded_at = now();
  end if;
  return new;
end;
$$;

create trigger contact_requests_set_responded_at
  before update on public.contact_requests
  for each row execute function public.set_responded_at();

alter table public.contact_requests enable row level security;

create policy "Parties can read their requests"
  on public.contact_requests for select
  to authenticated
  using ((select auth.uid()) in (investor_id, member_id));

-- status is not insertable (see grants), so new rows are always pending.
create policy "Investors can request contact with non-investors"
  on public.contact_requests for insert
  to authenticated
  with check (
    investor_id = (select auth.uid())
    and (select public.is_member())
    and (select public.my_role()) = 'investor'
    and exists (select 1 from public.member_cards c where c.id = member_id and c.role <> 'investor')
  );

create policy "Members can answer pending requests"
  on public.contact_requests for update
  to authenticated
  using (member_id = (select auth.uid()) and status = 'pending')
  with check (member_id = (select auth.uid()) and status <> 'pending');

revoke all on public.contact_requests from public, anon, authenticated;
grant select on public.contact_requests to authenticated;
grant insert (investor_id, member_id, note) on public.contact_requests to authenticated;
grant update (status) on public.contact_requests to authenticated;

-- Phones of everyone the caller is connected with (accepted request, either side).
create or replace function public.my_connections()
returns table (id uuid, phone text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.phone
  from public.contact_requests r
  join public.profiles p
    on p.id = case when r.investor_id = (select auth.uid()) then r.member_id else r.investor_id end
  where r.status = 'accepted'
    and (select auth.uid()) in (r.investor_id, r.member_id);
$$;

revoke execute on function public.my_connections() from public, anon;
grant execute on function public.my_connections() to authenticated;

-- ── Post images bucket ───────────────────────────────────────────────────────
-- Public read, 5MB, images only. Members write only inside post-images/{user_id}/...
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('post-images', 'post-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Members can upload own post images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'post-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Members can delete own post images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'post-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Members can read own post image objects"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'post-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
