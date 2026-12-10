# Requirement traceability matrix

Maps each requirement from the lecturer's `StackVeya.pdf` and the final implementation brief to where it lives and how it is checked. Test status is as of `docs/QA_REPORT.md` (9 Dec 2026): **U** = unit test passed, **DB** = database policy scenario passed, **R** = page server-rendered without errors, **E2E** = Playwright spec written (**not run**), **M** = manual live check required.

## Lecturer curriculum (StackVeya.pdf)

| Requirement | Page / component | Data | Checks |
|---|---|---|---|
| Steps 1–10, each with objective, tools, "students learn", practical output | `/learning-path`, `/learning-path/[slug]` | `src/content/stages-1-5.ts`, `stages-6-10.ts` | U (10 stages, required sections), R, E2E |
| Every tool listed under each step | Stage page "Tools" section, `/tools/[slug]` | `tools-guided.ts`, `tools-catalog.ts` | U (every referenced tool resolves) |
| §2 Additional AI tools (15) | `/ai-tools`, tool pages | `ai-tools.ts` | U (16 AI tools incl. Google AI Studio), R |
| §3 Recommended tool selection (16 rows, primary + alternatives) | `/tools/selection`, stage pages, stack page | `matrix.ts` | U (exact 16 categories, primary/alternative roles), R |
| "Teach one primary tool, alternatives as comparison lessons" | Primary/alternative badges, comparison tables, stack "Recommended" default | `matrix.ts`, `stack.ts` | U, R |
| Suggested real-world projects (10) | `/pbl-projects`, `/pbl-projects/[slug]` | `pbl-projects.ts` | U (exact 10 titles), R |

## Final implementation brief

| # | Requirement | Page / component | Data / migration | Checks |
|---|---|---|---|---|
| A | Complete profiles for primary tools (what, use, why, when, fit, concepts, pros/cons, alternatives, docs, video, activity, output, quiz) | `/tools/[slug]`, `SelfCheckQuiz` | `tools-guided.ts`, `tool-profiles.ts` | U (every matrix primary has a profile), R |
| A | Supporting tools: purpose, stage, when, alternatives, official link, beginner resource; honest labels | `/tools/[slug]` overview notice | `tools-catalog.ts` | R |
| A | Search, category, primary/alternative, beginner-level filters, comparison; keyboard/mobile | `ToolExplorer` | `toolLevel()` | R, E2E |
| B | Central typed video catalogue with creator, stage, topic, difficulty, URL, ID only when verified, objective, follow-up | — | `video-resources.ts` | U (catalogue rules) |
| B | Privacy-enhanced embed + "Watch on YouTube"; no fabricated IDs; search pages never embedded | `VideoEmbed` (click-to-load) | `embedUrl()` | U, R, E2E |
| B | "Needs review" and "Video coming soon" states; extended-tutorial labels; no unverified durations | `VideoEmbed`, `VideoStateBadge`, `/videos/[slug]` | `status`, `format`, `focus` | U, R |
| B | Report broken video → admin; mailto fallback | `ReportVideo`, admin console | `video_reports` (0006) | DB, M |
| B | Lesson completion separate from player; no watch-time claims | `LessonComplete`, `/api/lesson-progress` | `video_lesson_progress` (0006) | DB |
| B | Map videos to all ten stages | Stage pages | `stages.videos`, `videos.ts` | U (stages 2–10 have a verified video; stage 1 written resources) |
| C | Code Lab labelled "Beginner Frontend Practice — HTML/CSS" | `/projects/[id]/lab`, project page | — | R (labels), M |
| C | Default stack + lecturer-approved alternatives with trade-offs | `/projects/[id]/stack`, lecturer review | `project_stacks`, `review_project_stack()` (0006), `stack.ts` | U, DB |
| C | 17 workspace items with purpose, instructions, tools, evidence, acceptance, status, due date, notes, feedback | `/projects/[id]/workspace` | `practices.ts` (19 milestones), `pbl_milestones`, `assignments.due_at` | U, DB |
| C | "StackVeya guides; build in VS Code" + starter setup and official links | `/getting-started`, workspace subtitle | — | R, E2E |
| D | Lecturer creates/edits/publishes/closes/archives assignments, stage/milestone, rubric, due date, class or selected students | `/lecturer/classes/[id]/assignments`, `/lecturer/assignments/[id]` | `assignments`, `assignment_targets` | U, DB, E2E |
| D | Lecturer views submissions, feedback, optional grade, return for revision | `/lecturer/assignments/[id]/submissions/[id]` | `review_submission()` | DB, E2E |
| D | Student sees assignments, drafts, submits text/URLs/files, sees feedback, resubmits | `/assignments`, `/assignments/[id]` | `assignment_submissions` (column grants) | U, DB, E2E |
| D | Ownership/membership enforced in DB; admin separate | RLS + helper functions | 0006 | DB (incl. "admin alone cannot read submissions") |
| E | Private bucket; server-side type/size/signature checks; safe paths; signed URLs; no public URLs; progress/retry/remove | `EvidenceUploader`, `/api/evidence/[id]`, `app/evidence/actions.ts` | `pbl-evidence` bucket, `evidence_files`, storage policies | U (validation), DB (unauthorised access, traversal, unsafe names), M (live Storage) |
| F | Env preflight without values; health check; setup for fresh vs existing DB | `scripts/release-preflight.mjs`, `/api/health` | — | Run locally, M |
| F | RLS on every user-sensitive table; persistence | All migrations | 0001–0006 | DB |
| G | Separate stages / milestones / lessons; relabel legacy 7-step roadmap; no double counting | Dashboard, project page | legacy `roadmap_steps` kept (no data deleted) | R (labels), M |
| H | "What type of website would you like to build?" + 3 follow-up steps; editable; recommendation as starting point | `/onboarding`, `OnboardingForm` | `profiles.website_type/problem/features` (0006) | U |
| I | Lockfile + `npm ci` | `.github/workflows/lockfile.yml` (generate), CI uses `npm ci` only | — | **Blocked** (registry unreachable here) |
| I | CI: lint, typecheck, unit, build, bundle secret scan, DB policies, production E2E in 3 browsers, live video check | `.github/workflows/ci.yml` | — | Not run in GitHub yet |
| I | Docs reconciled; `.env.example` names only | `docs/*`, `.env.example` | — | Review |
| 11 | NOVA EDU palette, accessibility, reduced motion | `globals.css`, components | — | R (screenshots; no horizontal overflow at 390 px and 1440 px) |

## Final release completion (10 December 2026)

| Requirement | Implementation | Checks |
|---|---|---|
| Figma “Save as PBL Evidence” (sign-in, project/milestone context, server validation, provider/type/timestamp, no iframe HTML, success/error, shown in milestone) | `FigmaPreview`, `saveFigmaEvidence`, `/api/my-projects`, workspace + lecturer badges | U (`release.test.ts`), DB (5 scenarios in `0007_project_types_scenarios.sql`), substitute browser flow, E2E written |
| PGlite bundled locally (no CDN) | `@electric-sql/pglite ^0.6.3`, `transpilePackages`, dynamic import | U (source scan), E2E written (CRUD, keys, joins, constraints, reset, tab isolation, no CDN requests) — **not run** |
| Real CSP headers inspected | `playground.spec.ts` (7 routes) | E2E written — not run |
| Accessibility audit | Substitute audit (52 page/width combinations); fixes: button and badge contrast, small grey text, heading order, iframe focus ring, label association | Substitute PASS; axe-core not installable |
| All 16 lessons complete, last lesson links to the PBL Workspace | `videos.ts`, `/videos/[slug]` | U |
| Responsive 390/768/1024/1280/1440 | `responsive.spec.ts` | Substitute PASS; E2E written |
| Secrets not in client bundle | `scripts/check-client-bundle.mjs` | Script self-tested; needs a real build |
