# Handoff (2026-12-10)
Current: TASK-007 mobile polish (class-only, 11 files, tsc+eslint ok, not browser-tested) on top of TASK-006 lock investor category (code done, uncommitted) on top of TASK-005 investor copy polish (code done, uncommitted). TASK-004 committed (a6d88ce).
- TASK-005 changed: src/app/(app)/{feed,requests,welcome,home}/page.tsx, src/lib/constants.ts.
- TASK-006 changed: supabase/migrations/0009_lock_investor_role.sql (new), supabase/tests/0009_lock_investor_role.sql (new), src/features/profile/actions.ts, src/components/onboarding/profile-form.tsx, src/features/admin/actions.ts (new), src/components/admin/role-select.tsx (new), src/app/(app)/admin/members/[id]/page.tsx, src/types/database.ts.
- Verified: tsc, eslint on changed files, next build (2026-12-10). Not browser-tested.
- 0009 APPLIED to live DB (MCP, 2026-12-10); its test passed earlier in a rolled-back run. Functions, trigger and grants (anon no, authenticated yes) confirmed.
Still outstanding from earlier tasks:
- DB (project avnijtemofvqtcregvnv): 0008_drop_startups.sql not applied; 0006 RLS test not run.
- SMTP_* / SUPABASE_SERVICE_ROLE_KEY in .env.local unverified.
- Graphify: no graph, skipped.
Next: user applies 0008 in SQL editor and runs the 0006 test; browser-checks investor + founder /profile, admin category switch, investor copy; then commits.
Candidate follow-ups: investor in-app signal on accept, "my sectors" feed filter.
