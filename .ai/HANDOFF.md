# Handoff (2026-12-10)
TASK-004 feed redesign to user's mockup (blue brand, real data only): code done, uncommitted. Changed: src/app/(app)/feed/page.tsx, src/components/feed/{post-card,start-post,expandable-text,pager,styles}.tsx, src/features/feed/queries.ts (industry filter), src/components/admin/format.ts (timeAgo). Verified tsc/eslint/build; not browser-tested.
Auth note: Supabase redirect allowlist now has http://localhost:3000/** (user added).
Current: TASK-002 (feed + contact requests) is committed (c012310). TASK-003 startups was cancelled and its code reverted.
- Changed (uncommitted): supabase/migrations/0008_drop_startups.sql (new), .ai/*.
- Verified: next build, tsc after revert; eslint (old auth-panel warning only).
- DB (project avnijtemofvqtcregvnv): 0006 applied. Live DB still has empty `startups` table + `posts.startup_id` from the cancelled 0007; 0008 not yet applied (MCP declined).
- Not verified: 0006 RLS test (supabase/tests/0006_feed_rls.sql), browser run, SMTP_* / SUPABASE_SERVICE_ROLE_KEY in .env.local.
- Graphify: no graph, skipped.
Next: user runs 0008 in the SQL editor, runs the 0006 RLS test, then browser-tests founder post -> investor request -> accept.
Then candidates: usernames, likes/bookmarks/comments, investor profile fields, explore. Open decision: keep phone-sharing contact requests or move to PRD mutual connection + in-app chat.
