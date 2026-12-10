# Testing StackVeya

This file states what each test covers and **what has actually been run**. Earlier versions of this file reported results from previous build environments; those results are superseded by `docs/QA_REPORT.md` (final release completion pass, 10 December 2026), which is the only current record.

## Test layers

| Layer | Command | Where it runs | What it covers |
|---|---|---|---|
| Release preflight | `npm run check:release` (`-- --source-only` in CI) | Anywhere | Required files, Node 22+, env variable presence and safety (values never printed), lockfile warning |
| Lint | `npm run lint` | Anywhere after `npm ci` | ESLint rules |
| Type check | `npm run typecheck` | Anywhere after `npm ci` | TypeScript |
| Unit tests | `npm test` | Anywhere after `npm ci` | Canonical website types and legacy mapping, brief v2, video candidates and player selection logic, Tool Playground registry/URL allowlist/CSP, StackBlitz form builder, Figma URL validation, SQL sandbox exercises (`phase3.test.ts`); Figma evidence save rules, source-level security scans (no server code execution, `NEXT_PUBLIC_` allowlist, `noopener`), PGlite bundling, lesson completeness (`release.test.ts`); curriculum integrity (10 stages, 16 matrix categories, 10 PBL projects, 19 milestones, tool references, video catalogue rules, primary-tool profiles), evidence file validation, assignments, stack decisions, onboarding recommendation, existing learning/prompt/deployment/portfolio/website logic |
| Database policies | `npm run test:db` | Throwaway PostgreSQL 15+ (local or CI container) | Applies migrations 0001–0006 + seed to a stubbed Supabase schema and runs 67 scenarios: 51 permission scenarios (assignments, submissions, storage objects, evidence metadata, stacks, video reports, anonymous access) and 16 project-type / PBL-initialisation / Figma-evidence scenarios (`0007_project_types_scenarios.sql`). Fails if any scenario prints FAIL |
| Build | `npm run build` then `npm run check:bundle` | Anywhere after `npm ci` | Next.js production build; secret scan of `.next/static` |
| Public E2E | `npm run test:e2e` | Needs `npx playwright install` | `e2e/home.spec.ts`, `e2e/public.spec.ts`, `e2e/playground.spec.ts`: homepage, all ten stages, tool search/filter/compare and access filters, multi-candidate video player (alternates, blocked API, all-failed state), setup guide, mobile navigation, health endpoint, auth forms, Playground (StackBlitz POST, Figma validation, real PGlite SQL: CRUD/keys/joins/constraints/reset/tab isolation, launchers, served CSP on 7 routes), `responsive.spec.ts` (390/768/1024/1280/1440 px). Release sign-off: `npm run build && npm run test:e2e:release` (production server; Chromium, Firefox, WebKit). `E2E_LIVE_PROVIDERS=1` adds the live StackBlitz editor test |
| Classroom E2E | `npm run test:e2e` with `E2E_*` variables | Disposable Supabase test project | `e2e/classroom.spec.ts`: onboarding, project creation, class + assignment creation, draft + URL + private file upload, invalid file rejected, cross-student isolation, lecturer review/return, cross-lecturer isolation, resubmission, milestone update, AI journal, Figma link saved as Milestone 7 evidence (optional `E2E_FIGMA_URL`). **Skipped** (not passed) when the variables are missing |

## Running the classroom E2E suite

1. Create a separate Supabase project for testing only. Apply migrations 0001–0006 and the seed.
2. Create four email-confirmed accounts; grant one or two of them the lecturer role (admin console or SQL in `SETUP_SUPABASE.md`).
3. Export `E2E_LECTURER_EMAIL`, `E2E_LECTURER_PASSWORD`, `E2E_LECTURER2_EMAIL`, `E2E_LECTURER2_PASSWORD`, `E2E_STUDENT_EMAIL`, `E2E_STUDENT_PASSWORD`, `E2E_STUDENT2_EMAIL`, `E2E_STUDENT2_PASSWORD`, plus the Supabase variables in `.env.local`.
4. Run `npx playwright test e2e/classroom.spec.ts`. The suite creates uniquely named classes and assignments each run.

## Video checks

`npm run videos:verify` (needs internet) re-checks **every lesson candidate** through YouTube's oEmbed endpoint and writes `docs/VIDEO_VERIFICATION_REPORT.md` (lesson, position, title, creator, ID, oEmbed result, title/channel match, selection status, date, failure reason). `npm run videos:list` parses the catalogue offline (CI). Run the verifier before each semester and update `checkedOn` dates in `src/content/video-resources.ts`.

## Tool Playground checks

Automated: `phase3.test.ts` and `e2e/playground.spec.ts`. Manual (networked browser): the checklist in `docs/TOOL_PLAYGROUND.md`.

## Accessibility

axe-core could not be installed in the build environment. A substitute audit (`/tmp`-only harness, described in `docs/QA_REPORT.md`) checked html lang, one h1, heading order, image alt, control and form-label names, iframe titles, duplicate ids, WCAG text contrast (canvas-normalised colours), keyboard focus visibility for 30 tab stops and horizontal overflow, on 52 page/width combinations. Recommended once dependencies install: add `@axe-core/playwright` and run it on the same pages, including the signed-in workspace and lecturer pages.

## Manual checks still required

See `docs/SETUP_SUPABASE.md` sections 4, 6 and 7 for live-service checks (Auth email, password reset, hosted Storage, signed URLs). These cannot be proven by the local policy suite.
