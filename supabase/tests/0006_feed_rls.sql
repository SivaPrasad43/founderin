-- RLS self-check for 0006_feed.sql. Paste into the Supabase SQL editor after applying 0006.
-- Runs in a transaction and rolls back: leaves no data behind.
-- Success = the final notice 'feed RLS checks passed'; any failure raises an error.
begin;

-- Fake users; the signup trigger creates their profiles.
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-4000-8000-00000000f001', 'rls-founder@example.test', '{"full_name":"RLS Founder"}'),
  ('00000000-0000-4000-8000-00000000f002', 'rls-investor@example.test', '{"full_name":"RLS Investor"}');

update public.profiles set role = 'founder', phone = '+919000000001', onboarded_at = now(), terms_accepted_at = now()
  where id = '00000000-0000-4000-8000-00000000f001';
update public.profiles set role = 'investor', phone = '+919000000002', onboarded_at = now(), terms_accepted_at = now()
  where id = '00000000-0000-4000-8000-00000000f002';

-- Expect `stmt` to be rejected by RLS / grants (42501) or a check constraint (23514).
create function pg_temp.expect_denied(stmt text) returns void language plpgsql as $$
begin
  execute stmt;
  raise exception 'should have been denied: %', stmt using errcode = 'P0001';
exception when insufficient_privilege or check_violation then null;
end $$;

create function pg_temp.act_as(uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

grant execute on function pg_temp.expect_denied(text), pg_temp.act_as(text) to authenticated;
set local role authenticated;

do $$
declare n int;
begin
  -- ── as investor ──
  perform pg_temp.act_as('00000000-0000-4000-8000-00000000f002');
  if auth.uid() <> '00000000-0000-4000-8000-00000000f002' then raise exception 'impersonation failed'; end if;

  perform pg_temp.expect_denied($s$insert into public.posts (author_id, body) values ('00000000-0000-4000-8000-00000000f002', 'investor post')$s$);
  perform pg_temp.expect_denied($s$insert into public.contact_requests (investor_id, member_id, status) values ('00000000-0000-4000-8000-00000000f002', '00000000-0000-4000-8000-00000000f001', 'accepted')$s$);

  select count(*) into n from public.profiles where id = '00000000-0000-4000-8000-00000000f001';
  if n <> 0 then raise exception 'investor can read founder profile row'; end if;
  select count(*) into n from public.member_cards where id = '00000000-0000-4000-8000-00000000f001';
  if n <> 1 then raise exception 'investor cannot see founder card'; end if;

  insert into public.contact_requests (investor_id, member_id, note)
    values ('00000000-0000-4000-8000-00000000f002', '00000000-0000-4000-8000-00000000f001', 'hello');
  select count(*) into n from public.my_connections();
  if n <> 0 then raise exception 'phone visible before accept'; end if;

  update public.contact_requests set status = 'accepted' where member_id = '00000000-0000-4000-8000-00000000f001';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'investor accepted own request'; end if;

  -- ── as founder ──
  perform pg_temp.act_as('00000000-0000-4000-8000-00000000f001');
  insert into public.posts (author_id, body) values ('00000000-0000-4000-8000-00000000f001', 'founder post');
  perform pg_temp.expect_denied($s$insert into public.posts (author_id, body, image_url) values ('00000000-0000-4000-8000-00000000f001', 'x', 'https://evil.example/x.jpg')$s$);
  perform pg_temp.expect_denied($s$insert into public.contact_requests (investor_id, member_id) values ('00000000-0000-4000-8000-00000000f001', '00000000-0000-4000-8000-00000000f002')$s$);

  update public.contact_requests set status = 'accepted' where member_id = '00000000-0000-4000-8000-00000000f001';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'founder could not accept'; end if;

  select count(*) into n from public.my_connections() where phone = '+919000000002';
  if n <> 1 then raise exception 'founder cannot see investor phone after accept'; end if;

  -- ── investor again: sees phone, cannot edit founder post ──
  perform pg_temp.act_as('00000000-0000-4000-8000-00000000f002');
  select count(*) into n from public.my_connections() where phone = '+919000000001';
  if n <> 1 then raise exception 'investor cannot see founder phone after accept'; end if;
  delete from public.posts where author_id = '00000000-0000-4000-8000-00000000f001';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'investor deleted founder post'; end if;

  raise notice 'feed RLS checks passed';
end $$;

rollback;
