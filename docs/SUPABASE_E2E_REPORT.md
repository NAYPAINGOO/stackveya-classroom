# Live Supabase journeys — status report (10 December 2026)

**Live status of every journey: BLOCKED.** No disposable Supabase project, test accounts or network route to `supabase.com` / `*.supabase.co` were available in the build environment (outbound requests are refused by its network policy). Nothing below was run against a hosted Supabase project, so nothing here may be called complete.

What *was* run: the database rules behind these journeys, on a local PostgreSQL 16 with Supabase `auth`/`storage` stubs (`npm run test:db` → **67 passed, 0 failed**), plus the browser specs written for each journey (not run: Playwright and the app cannot be installed here). The columns below separate those.

| # | Journey | Automated browser spec (written, not run) | Local DB policy coverage (run, PASS) | Live status |
|---|---|---|---|---|
| 1 | Student sign-up and email confirmation | — (needs a mailbox; manual) | — | BLOCKED |
| 2 | Login and logout | `classroom.spec.ts` `signIn()` | — | BLOCKED |
| 3 | Password reset by email | — (manual) | — | BLOCKED |
| 4 | Onboarding answers persist (type, problem, users, features) | `classroom.spec.ts` › onboarding | `profiles.website_type` CHECK (0007) | BLOCKED |
| 5 | Create a project (all 11 types; brief v2) and land in the PBL Workspace with 19 milestones | `classroom.spec.ts` › creates a PBL project | 11 types, brief, 7-step roadmap, 0 milestone rows (0007) | BLOCKED |
| 6 | Edit the project brief (new version, history kept) | — | — (not covered by the policy suite) | BLOCKED |
| 7 | Save a milestone (status, notes, links) | `classroom.spec.ts` › updates a milestone | owner-only milestones, key CHECK (0005/0007) | BLOCKED |
| 8 | Save a Figma link as milestone evidence from the Playground | `classroom.spec.ts` › Figma evidence | own project only; other student refused by FK + RLS; 10-link limit (0007) | BLOCKED |
| 9 | Student joins a class with a join code | `classroom.spec.ts` › student joins | membership rules (0005/0006) | BLOCKED |
| 10 | Lecturer creates, edits, publishes and closes an assignment | `classroom.spec.ts` › lecturer creates (publish); close: manual | lecturer-only writes, drafts hidden (0006) | BLOCKED |
| 11 | Assignment audience: whole class vs selected students; non-members see nothing | `classroom.spec.ts` › another student cannot open | targets + visibility (0006) | BLOCKED |
| 12 | Student saves a draft and submits | `classroom.spec.ts` › saves a draft … submits | submission ownership, column grants (0006) | BLOCKED |
| 13 | Text, URL and private file evidence (PDF accepted, `.exe` rejected) | `classroom.spec.ts` › attaches a URL and a private file | storage path ownership, traversal (0006) | BLOCKED |
| 14 | Signed private file download (60 s) by the lecturer; refused for other students | `classroom.spec.ts` › lecturer reviews (link visible) | storage object read rules for owner/lecturer/other students (0006) | BLOCKED |
| 15 | Lecturer review, feedback, optional grade, return for revision | `classroom.spec.ts` › returns it for revision | `review_submission` (0006) | BLOCKED |
| 16 | Student sees feedback and resubmits (attempt 2) | `classroom.spec.ts` › resubmits | resubmission rules (0006) | BLOCKED |
| 17 | Closed assignment rejects new submissions | — (manual) | closed-assignment rule (0006) | BLOCKED |
| 18 | Students cannot change grades, feedback, review state or ownership | — | column grants / denied updates (0006) | BLOCKED |
| 19 | Lecturer B cannot open Lecturer A's class | `classroom.spec.ts` › second lecturer | class isolation (0005/0006) | BLOCKED |
| 20 | Stack decision submitted and approved by the lecturer | — (manual) | `review_project_stack` (0006) | BLOCKED |
| 21 | AI Usage Journal entry persists | `classroom.spec.ts` › records AI usage | owner-only journal (0005) | BLOCKED |
| 22 | Video problem report and admin review | — (manual) | `video_reports` policies (0006) | BLOCKED |

## To unblock (exact steps)

1. Create a **new, disposable** Supabase project (never the production one).
2. SQL editor: confirm no StackVeya tables exist, then apply `supabase/migrations/0001…0006` **in order, once each**, then `supabase/seed/seed.sql` (`docs/SETUP_SUPABASE.md` §2A). Do not apply them to a project that already has them (§2B).
3. Authentication → URL configuration: Site URL `http://127.0.0.1:3000` (for CI) and redirect `http://127.0.0.1:3000/auth/callback`.
4. Create and email-confirm four users; give two of them the lecturer role (§8).
5. Put these **names** in GitHub Actions secrets (or your local `.env.local` — never in chat or Git): `E2E_SUPABASE_URL`, `E2E_SUPABASE_PUBLISHABLE_KEY`, `E2E_LECTURER_EMAIL`, `E2E_LECTURER_PASSWORD`, `E2E_LECTURER2_EMAIL`, `E2E_LECTURER2_PASSWORD`, `E2E_STUDENT_EMAIL`, `E2E_STUDENT_PASSWORD`, `E2E_STUDENT2_EMAIL`, `E2E_STUDENT2_PASSWORD`, optionally `E2E_FIGMA_URL` (a Figma file shared “anyone with the link can view”). The service-role key is **not** needed.
6. Run the `e2e` CI job (or locally: `npm run build && npm run test:e2e:release` with the same variables, mapping `E2E_SUPABASE_*` to `NEXT_PUBLIC_SUPABASE_*`).
7. Do journeys 1, 3, 10 (close), 17, 18, 20 and 22 by hand (`docs/SETUP_SUPABASE.md` §7) and record the outcome in this file, with the date and who ran it.
