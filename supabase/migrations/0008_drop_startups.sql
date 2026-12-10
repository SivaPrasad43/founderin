-- FounderIn: remove the unused startups feature (a startup is the founder's registration business).
-- Safe: the table was empty and posts.startup_id unused. `if exists` so a fresh database is a no-op.
drop trigger if exists posts_check_startup on public.posts;
drop function if exists public.check_post_startup();
alter table public.posts drop column if exists startup_id;
drop table if exists public.startups;
drop type if exists public.startup_status;
