-- Self-check for 0009_lock_investor_role.sql. Paste into the Supabase SQL editor after applying 0009.
-- Runs in a transaction and rolls back: leaves no data behind.
-- Success = the final notice 'investor role lock checks passed'; any failure raises an error.
begin;

-- f101 founder, f102 investor, f103 founder, f104 admin (associate), f105 not yet onboarded.
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-4000-8000-00000000f101', 'lock-founder@example.test', '{"full_name":"Lock Founder"}'),
  ('00000000-0000-4000-8000-00000000f102', 'lock-investor@example.test', '{"full_name":"Lock Investor"}'),
  ('00000000-0000-4000-8000-00000000f103', 'lock-founder2@example.test', '{"full_name":"Lock Founder 2"}'),
  ('00000000-0000-4000-8000-00000000f104', 'lock-admin@example.test', '{"full_name":"Lock Admin"}'),
  ('00000000-0000-4000-8000-00000000f105', 'lock-new@example.test', '{"full_name":"Lock New"}');

update public.profiles set role = 'founder', phone = '+919000000101', onboarded_at = now(), terms_accepted_at = now()
  where id in ('00000000-0000-4000-8000-00000000f101', '00000000-0000-4000-8000-00000000f103');
update public.profiles set role = 'investor', organisation = 'Lock Capital', phone = '+919000000102',
  onboarded_at = now(), terms_accepted_at = now()
  where id = '00000000-0000-4000-8000-00000000f102';
update public.profiles set role = 'associate', specialty = 'Law', phone = '+919000000104',
  onboarded_at = now(), terms_accepted_at = now()
  where id = '00000000-0000-4000-8000-00000000f104';
insert into public.admins (user_id, note) values ('00000000-0000-4000-8000-00000000f104', 'lock test');

-- Investor: pending request to f101, accepted connection with f103.
insert into public.contact_requests (investor_id, member_id, status) values
  ('00000000-0000-4000-8000-00000000f102', '00000000-0000-4000-8000-00000000f101', 'pending'),
  ('00000000-0000-4000-8000-00000000f102', '00000000-0000-4000-8000-00000000f103', 'accepted');

create function pg_temp.expect_denied(stmt text) returns void language plpgsql as $$
begin
  execute stmt;
  raise exception 'should have been denied: %', stmt using errcode = 'P0001';
exception when insufficient_privilege then null;
end $$;

create function pg_temp.act_as(uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

grant execute on function pg_temp.expect_denied(text), pg_temp.act_as(text) to authenticated;
set local role authenticated;

do $$
declare n int;
begin
  -- ── investor can't leave investor ──
  perform pg_temp.act_as('00000000-0000-4000-8000-00000000f102');
  perform pg_temp.expect_denied($s$update public.profiles set role = 'founder' where id = '00000000-0000-4000-8000-00000000f102'$s$);
  perform pg_temp.expect_denied($s$select public.admin_set_member_role('00000000-0000-4000-8000-00000000f102', 'founder')$s$);

  -- ── founder can't become investor, can switch among others ──
  perform pg_temp.act_as('00000000-0000-4000-8000-00000000f101');
  perform pg_temp.expect_denied($s$update public.profiles set role = 'investor' where id = '00000000-0000-4000-8000-00000000f101'$s$);
  update public.profiles set role = 'business_owner' where id = '00000000-0000-4000-8000-00000000f101';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'founder could not switch to business owner'; end if;

  -- ── not yet onboarded: free to pick investor ──
  perform pg_temp.act_as('00000000-0000-4000-8000-00000000f105');
  update public.profiles set role = 'investor' where id = '00000000-0000-4000-8000-00000000f105';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'new member could not pick investor'; end if;

  -- ── admin switches investor → founder ──
  perform pg_temp.act_as('00000000-0000-4000-8000-00000000f104');
  perform public.admin_set_member_role('00000000-0000-4000-8000-00000000f102', 'founder');
end $$;

reset role;
select set_config('request.jwt.claims', '', true); -- back to SQL-editor identity: auth.uid() is null

do $$
declare n int;
begin
  select count(*) into n from public.profiles
    where id = '00000000-0000-4000-8000-00000000f102' and role = 'founder' and organisation is null;
  if n <> 1 then raise exception 'admin switch did not set role / clear organisation'; end if;

  select count(*) into n from public.contact_requests
    where investor_id = '00000000-0000-4000-8000-00000000f102' and status = 'pending';
  if n <> 0 then raise exception 'pending sent request not cancelled'; end if;

  select count(*) into n from public.contact_requests
    where investor_id = '00000000-0000-4000-8000-00000000f102' and status = 'accepted';
  if n <> 1 then raise exception 'accepted connection was removed'; end if;

  -- SQL editor (no auth.uid()) may still change it directly.
  update public.profiles set role = 'investor' where id = '00000000-0000-4000-8000-00000000f102';

  raise notice 'investor role lock checks passed';
end $$;

rollback;
