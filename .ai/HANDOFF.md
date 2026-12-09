# Handoff — TASK-002 (2026-12-09)
Current: TASK-002 startup feed + investor contact requests — code done, IN_PROGRESS pending DB + manual test.
- Plan: ~/.claude/plans/i-ll-explain-the-next-groovy-cherny-of-89546e18-c2ef-439a-bbfa-17b298dc22c2.md
- Changed: supabase/migrations/0006_feed.sql, src/types/database.ts, src/features/{feed,requests}/, src/components/feed/, src/app/(app)/{feed,members/[id],requests}/, src/components/app/app-header.tsx, src/lib/{routes,server-env,email}.ts, .env.example, package.json (+nodemailer), scripts/check-feed-schema.mjs.
- Verified: node scripts/check-feed-schema.mjs, check-profile-schema, tsc, eslint, next build.
- Not verified: migration against Supabase, RLS behaviour, uploads, email delivery, UI in a browser.
- Git: uncommitted on main.
- Package manager: npm (pnpm not installed; package-lock.json is current).
- Graphify: no graph, skipped.
- TASK-001 still needs its per-category browser check.
Next: user runs 0006 then supabase/tests/0006_feed_rls.sql in Supabase SQL editor (expect notice "feed RLS checks passed"), sets SMTP_* + SUPABASE_SERVICE_ROLE_KEY in .env.local, then tests with founder + investor accounts: post (with image) → request → email → accept → both see phone; admin deletes a post.
