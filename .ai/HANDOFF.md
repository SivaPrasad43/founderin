# Handoff — TASK-001 (2026-12-08)
- Verified: `node scripts/check-profile-schema.mjs`, tsc, eslint (1 old warning in auth-panel.tsx), next build (2026-12-05).
- Migrations 0004 + 0005 applied by user in Supabase SQL editor; REST query confirmed new columns and `promoter` role exist.
- Auth fix: proxy forwards `/?code=` to /auth/callback (Supabase falls back to Site URL root when redirectTo isn't allow-listed). Cross-origin landing (localhost→vercel) still fails: needs `http://localhost:3001/**` in Supabase Redirect URLs. typecheck+eslint pass; curl 307 confirmed.
- Graphify: no graph, skipped.
- Not verified: onboarding/profile UI per category in a browser, saving each category to Supabase, admin member page with new fields.
- Git: uncommitted. AGENTS.md change and package-lock.json predate this task.
- Next: user signs in at localhost:3001, registers/edits profile once per category; then mark TASK-001 DONE.
