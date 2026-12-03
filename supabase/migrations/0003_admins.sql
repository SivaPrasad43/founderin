-- FounderIn: admin users + member dashboard support
-- Run in Supabase SQL editor, or `supabase db push` with the CLI.
--
-- Manage admins (SQL editor only — there is no UI or API for this):
--
--   -- make admin
--   insert into public.admins (user_id, note)
--   select id, 'founder team' from public.profiles where email = 'someone@example.com'
--   on conflict do nothing;
--
--   -- remove admin
--   delete from public.admins
--   where user_id = (select id from public.profiles where email = 'someone@example.com');
--
--   -- list admins
--   select p.email, a.granted_at, a.note
--   from public.admins a join public.profiles p on p.id = a.user_id;

create table public.admins (
  user_id    uuid primary key references public.profiles (id) on delete cascade,
  granted_at timestamptz not null default now(),
  note       text
);

comment on table public.admins is 'Members with admin access. Managed via SQL only.';

-- RLS on, no policies: the API can neither read nor write this table.
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

-- True when the current user is an admin. security definer so it can read
-- public.admins despite RLS; returns only a boolean about the caller.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Admins can read every profile. Members still see only their own row.
create policy "Admins can view all profiles"
  on public.profiles for select
  to authenticated
  using ((select public.is_admin()));

-- Dashboard stats in one round trip. Non-admins get an error.
create or replace function public.admin_member_stats()
returns json
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  result json;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  select json_build_object(
    'total',      count(*),
    'registered', count(*) filter (where onboarded_at is not null),
    'new_7d',     count(*) filter (where created_at >= now() - interval '7 days'),
    'by_role', json_build_object(
      'founder',   count(*) filter (where role = 'founder'   and onboarded_at is not null),
      'investor',  count(*) filter (where role = 'investor'  and onboarded_at is not null),
      'associate', count(*) filter (where role = 'associate' and onboarded_at is not null),
      'mentor',    count(*) filter (where role = 'mentor'    and onboarded_at is not null)
    )
  )
  into result
  from public.profiles;

  return result;
end;
$$;

revoke execute on function public.admin_member_stats() from public, anon;
grant execute on function public.admin_member_stats() to authenticated;

-- Indexes for the paginated, filtered, searchable member list.
create extension if not exists pg_trgm with schema extensions;

create index if not exists profiles_created_at_idx   on public.profiles (created_at desc);
create index if not exists profiles_role_idx         on public.profiles (role);
create index if not exists profiles_onboarded_at_idx on public.profiles (onboarded_at);

-- One trigram index per searched column; matches the
-- .or(full_name.ilike.*q*,email.ilike.*q*,phone.ilike.*q*) query.
create index if not exists profiles_full_name_trgm_idx on public.profiles using gin (full_name extensions.gin_trgm_ops);
create index if not exists profiles_email_trgm_idx     on public.profiles using gin (email extensions.gin_trgm_ops);
create index if not exists profiles_phone_trgm_idx     on public.profiles using gin (phone extensions.gin_trgm_ops);
