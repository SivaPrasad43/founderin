-- FounderIn: full registration form. Run after 0004.
-- Required fields are enforced by the app only: a "not valid" check would break
-- every later update on members who registered before these columns existed.

alter table public.profiles
  add column city text,
  add column country text,
  add column business_name text,
  add column industry text,
  add column business_stage text,
  add column business_about text,
  add column website text,
  add column organisation text,
  add column linkedin_url text,
  add column investment_sectors text[],
  add column looking_for text[],
  add column terms_accepted_at timestamptz;

alter table public.profiles
  add constraint business_about_max_length check (char_length(business_about) <= 300);

grant update (city, country, business_name, industry, business_stage, business_about, website, organisation, linkedin_url, investment_sectors, looking_for, terms_accepted_at)
  on public.profiles to authenticated;

-- The phone check from 0002 is "not valid" but still applies to updates, so lift it
-- while rewriting legacy rows (run this file as one transaction).
alter table public.profiles drop constraint onboarded_requires_phone;

update public.profiles set role = 'associate' where role = 'mentor';

update public.profiles set specialty = case specialty
    when 'design'     then 'Design & branding'
    when 'ecommerce'  then 'E-commerce & automation'
    when 'marketing'  then 'Marketing & growth'
    when 'technology' then 'Web & app development'
    when 'finance'    then 'Finance, legal & compliance'
    when 'operations' then 'Operations & strategy'
    when 'other'      then 'Other specialist services'
    else specialty
  end
where specialty is not null;

alter table public.profiles
  add constraint onboarded_requires_phone
  check (onboarded_at is null or phone is not null) not valid;

-- Same stats function as 0003, counting the new categories.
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
      'founder', count(*) filter (where role = 'founder' and onboarded_at is not null),
      'business_owner', count(*) filter (where role = 'business_owner' and onboarded_at is not null),
      'aspiring_entrepreneur', count(*) filter (where role = 'aspiring_entrepreneur' and onboarded_at is not null),
      'promoter', count(*) filter (where role = 'promoter' and onboarded_at is not null),
      'investor', count(*) filter (where role = 'investor' and onboarded_at is not null),
      'associate', count(*) filter (where role = 'associate' and onboarded_at is not null)
    )
  )
  into result
  from public.profiles;

  return result;
end;
$$;

revoke execute on function public.admin_member_stats() from public, anon;
grant execute on function public.admin_member_stats() to authenticated;
