# Tasks
## TASK-004 — Feed UI from user's mockup (founderin._community_feed.html) — IN_PROGRESS
Decisions (user, 2026-12-10): keep blue brand colours/fonts; leave out features with no data (views, bookmarks, follow, traction tiles, header search).
Done: 3-rail feed (profile card w/ requests+connected stats, how-contact card | title, sector chips filtering by author industry via ?sector=, StartPost, PostCard w/ sector chip + see-more | recent introductions from contact_requests, active builders from page authors). listPosts gains `industry`; Pager appends page with & when basePath has a query. Verified: tsc, eslint, next build. Pending: browser check by user.
## TASK-003 — Startup profiles — CANCELLED (2026-12-09)
Superseded: a startup is the founder's registration business; investors discover via the feed only. Startup code reverted (it was uncommitted). Live DB still has the empty `startups` table + `posts.startup_id` until supabase/migrations/0008_drop_startups.sql is run (MCP apply_migration was declined; run it in the SQL editor).
## TASK-002 — Startup feed + investor contact requests — IN_PROGRESS
Objective: non-investors post text + optional image to /feed; members browse feed and /members/[id]; investors send one contact request per member (optional note); on accept both see each other's phone; in-app /requests inbox + email (SMTP) on request/accept; authors edit/delete, admins delete.
Plan: ~/.claude/plans/i-ll-explain-the-next-groovy-cherny-of-89546e18-c2ef-439a-bbfa-17b298dc22c2.md
Depends on: TASK-001 schema (0004/0005 applied).
Done: migration 0006_feed.sql (not applied), types, feed/requests features, pages, header links, email helper, scripts/check-feed-schema.mjs.
Added supabase/tests/0006_feed_rls.sql (rollback-only RLS check, not yet run).
Verified: feed + profile schema self-checks, tsc, eslint (old auth-panel warning only), next build (2026-12-09).
Pending: user applies 0006 in Supabase SQL editor; sets SMTP_* + SUPABASE_SERVICE_ROLE_KEY; browser run with a founder + investor account.
## TASK-001 — Registration form from spec — IN_PROGRESS
Acceptance: all spec fields, per-category sections, consent, success screen; checks pass; verified against a migrated database.
Done: code, migrations 0004/0005 applied by user via SQL editor (2026-12-08; new columns + enum values confirmed via REST), schema self-check, typecheck, lint, build.
Pending: manual run through each category in the browser (needs user's Google sign-in).
