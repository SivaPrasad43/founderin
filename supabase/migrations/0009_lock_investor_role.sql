-- FounderIn: lock the investor category after registration. Run after 0008.
-- Members can't switch to or from investor once onboarded; admins change it via admin_set_member_role().

-- ── Lock ─────────────────────────────────────────────────────────────────────
create or replace function public.lock_investor_role()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- auth.uid() is null for the SQL editor / service role, which may still change it.
  if old.onboarded_at is not null
     and 'investor' in (old.role, new.role)
     and (select auth.uid()) is not null
     and not public.is_admin()
  then
    raise exception 'Only an admin can change the investor category.' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger profiles_lock_investor_role
  before update of role on public.profiles
  for each row
  when (old.role is distinct from new.role)
  execute function public.lock_investor_role();

-- ── Admin change ─────────────────────────────────────────────────────────────
-- Clears the other category's fields (mirrors the transform in src/features/profile/schema.ts)
-- and cancels pending contact requests that no longer fit the new category.
create or replace function public.admin_set_member_role(target uuid, new_role public.member_role)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  old_role public.member_role;
  business boolean := new_role in ('founder', 'business_owner', 'aspiring_entrepreneur', 'promoter');
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  select role into old_role from public.profiles where id = target;
  if not found then
    raise exception 'member not found' using errcode = 'P0002';
  end if;
  if old_role is not distinct from new_role then
    return;
  end if;

  update public.profiles set
    role               = new_role,
    business_name      = case when business then business_name end,
    industry           = case when business then industry end,
    business_stage     = case when business then business_stage end,
    business_about     = case when business then business_about end,
    website            = case when business then website end,
    organisation       = case when new_role = 'investor' then organisation end,
    investment_sectors = case when new_role = 'investor' then investment_sectors end,
    investor_type      = case when new_role = 'investor' then investor_type end,
    specialty          = case when new_role = 'associate' then specialty end,
    linkedin_url       = case when new_role = 'associate' then linkedin_url end
  where id = target;

  if old_role = 'investor' then
    delete from public.contact_requests where investor_id = target and status = 'pending';
  end if;
  if new_role = 'investor' then
    delete from public.contact_requests where member_id = target and status = 'pending';
  end if;
end;
$$;

revoke execute on function public.admin_set_member_role(uuid, public.member_role) from public, anon;
grant execute on function public.admin_set_member_role(uuid, public.member_role) to authenticated;
