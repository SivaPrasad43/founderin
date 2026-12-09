# Architecture
- Registration/profile: `src/features/profile/{schema,actions,queries}.ts` + `src/components/onboarding/profile-form.tsx`.
- Required fields are enforced in the zod schema and actions, not by DB constraints.
- Schema: `supabase/migrations/`; hand-written types in `src/types/database.ts`.
- Feed (TASK-002): `src/features/feed/` (posts), `src/features/requests/` (contact requests, `getViewer`), UI in `src/components/feed/`, pages `/feed`, `/members/[id]`, `/requests`.
- Other members are read only through the `member_cards` view (no phone/email); phones of accepted connections come from the `my_connections()` RPC. RLS in 0006 enforces who can post/request/answer.
- Emails: `src/lib/email.ts` (nodemailer + service-role lookup of the recipient), sent via `after()`; skipped when SMTP env is unset.
