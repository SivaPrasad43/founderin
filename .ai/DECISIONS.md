# Decisions (2026-12-05)
- Mentor category removed; existing mentors become `associate`.
- Members who registered earlier must complete the new form after login (complete = `onboarded_at` and `terms_accepted_at`).
- `investor_type` is no longer collected or shown; column and data kept.
- Area of expertise is free text.
# Decisions (2026-12-09, TASK-002 grill-me)
- Social v1 = startup feed. All non-investor roles post (text + 1 optional image); no likes/comments.
- Only investors request contact (self-selected role, no verification yet). One request per investor→member, ever; optional note ≤300; decline is final.
- Accept = mutual phone reveal (Call/WhatsApp). In-app /requests inbox + email via the SMTP account used by Supabase Auth.
- Authors edit/delete own posts; admins delete any. Feed visible to any registered member.

## 2026-12-09 — Startup = founder's registration business; investors discover via feed only
No separate startup profiles or directory for now (PRD FR-04/FR-09 deferred). Revisit when an Explore/directory is wanted.
