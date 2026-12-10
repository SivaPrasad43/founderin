# Tasks
## TASK-007 — Mobile polish pass — IN_PROGRESS
Objective (user, 2026-12-10): make the whole app good on mobile.
Acceptance: no horizontal overflow at 375px; dialogs keep side margins; text inputs >=16px on mobile (no iOS focus zoom); long text wraps in cards; usable tap targets.
Done (uncommitted, class-only): avatar-crop-dialog, phone-field, profile-form, contact-request-button, post-composer, requests/members/admin-member pages (break-words), auth-panel, (app)/layout footer, info-dialog. Verified: tsc, eslint (changed files). Pending: browser check at 375px + real iPhone.
## TASK-006 — Lock investor category after registration — IN_PROGRESS
Objective (user, 2026-12-10): registered members can't switch to/from investor; others switch among non-investor categories; admin changes category from /admin/members/[id].
Acceptance: DB trigger enforces lock (admins + server callers exempt); profile form disables locked options + hint; action returns friendly error; admin RPC clears other-category fields + cancels pending requests; admin role select with confirm.
Plan: ~/.claude/plans/lets-make-the-investor-dynamic-forest-of-45b6107e-70e3-44b7-a889-509d3941cc00.md
Done (uncommitted): supabase/migrations/0009_lock_investor_role.sql (APPLIED to live DB via MCP 2026-12-10; functions + trigger + grants confirmed), supabase/tests/0009_lock_investor_role.sql (passed against live DB inside a rolled-back transaction, 2026-12-10), profile actions + form lock, features/admin/actions.ts, components/admin/role-select.tsx, admin member page, types. Verified: tsc, eslint, next build.
Pending: browser check (investor/founder /profile, admin switch).
## TASK-005 — Investor flow polish + copy fixes — IN_PROGRESS
Objective (user, 2026-12-10): make investor flow right via copy/landing polish only; keep phone sharing (no chat/directory/withdraw/sector match).
Acceptance: investor-aware copy on feed (empty state, contact panel, profile card org + "Sent"), /requests description, /welcome + /home link to feed, landing investor text + roadmap no longer say discovery is only planned.
Plan: ~/.claude/plans/lets-make-the-investor-dynamic-forest-of-45b6107e-70e3-44b7-a889-509d3941cc00.md
Done (uncommitted): feed/page.tsx, requests/page.tsx (PageIntro moved inside Suspense), welcome/page.tsx, home/page.tsx, lib/constants.ts. Verified: tsc, eslint (changed files), next build. Pending: browser check as investor + founder.
## TASK-004 — Feed UI from user's mockup (founderin._community_feed.html) — DONE (committed a6d88ce; browser check pending)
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
