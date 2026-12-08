# Architecture
- Registration/profile: `src/features/profile/{schema,actions,queries}.ts` + `src/components/onboarding/profile-form.tsx`.
- Required fields are enforced in the zod schema and actions, not by DB constraints.
- Schema: `supabase/migrations/`; hand-written types in `src/types/database.ts`.
