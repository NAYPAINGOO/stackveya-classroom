# QA report — final release completion pass (10 December 2026)

**Release status: conditionally ready — awaiting external verification.** Not classroom-ready: the real install, lint, typecheck, Vitest, Next.js build, Playwright E2E, live provider checks and live Supabase journeys have **not** run.

## Environment

- Date: 10 December 2026, 01:30–02:00 MYT (9 December 17:30–18:00 UTC).
- Linux build container, Node.js v22.23.5, npm 10.9.9, PostgreSQL 16 (local), headless Chromium through a pre-installed Playwright **library** (not the `@playwright/test` runner).
- Network policy: outbound HTTPS only to github.com / api.github.com. Refused or unresolvable: `registry.npmjs.org`, `registry.yarnpkg.com`, `cdn.jsdelivr.net`, `unpkg.com`, `www.youtube.com`, `supabase.com`, `stackblitz.com`, Playwright browser downloads.
- No GitHub account linked to the session (so CI could not be run), no browser on a connected computer, no Supabase project or credentials.

Status words: **PASS** (run here, output inspected) · **PARTIAL** · **BLOCKED** (cannot run here) · **NOT IMPLEMENTED**. Substitute checks are labelled; they are not equivalent to the real commands.

## 1. Actual commands

| Command | Result | Actual output |
|---|---|---|
| `node -v` / `npm -v` | PASS | `v22.23.5` / `10.9.9` |
| `npm view react version` | BLOCKED | `npm error network … proxy` (`curl https://registry.npmjs.org` → `Could not resolve host`) |
| `npm install` / `npm ci` | **BLOCKED** | `npm ci` → `npm error … npm help ci` (no lockfile; cannot be generated without the registry). No lockfile fabricated |
| `npm run check:release -- --source-only` | PASS | 18 required files checked; 4 expected warnings (no OpenAI key, contact email, lockfile, node_modules) |
| `npm run lint` | **BLOCKED** | ESLint not installable |
| `npm run typecheck` | **BLOCKED** | TypeScript deps not installable |
| `npm test` (Vitest) | **BLOCKED** | Vitest and `sanitize-html` not installable; `website.test.ts` never ran |
| `npm run test:db` | **PASS** | `Policy scenarios: 67 passed, 0 failed` (migrations 0001–0006 + seed on PostgreSQL 16 with Supabase auth/storage stubs) |
| `npm run build` | **BLOCKED** | Next.js not installable |
| `npm run check:bundle` | **BLOCKED** (needs a build) | Script self-tested on fixtures: clean file → pass; planted `sk-proj-…` key → exit 1 |
| `npx playwright install` / `npm run test:e2e` | **BLOCKED** | Runner and browsers not downloadable |
| `npm run videos:list` | PASS | `16 lessons, 22 catalogue videos.` |
| `npm run videos:verify` | **BLOCKED** | Shell cannot reach YouTube |
| ZIP extraction test (`npm ci`, build from a clean copy) | **PARTIAL** | Extracted into an empty directory; preflight, DB policy suite and substitute unit tests pass from the extracted copy; `npm ci`/build impossible (see §6) |

## 2. Substitute checks (run here, not equivalent to the real tools)

| Substitute | Result |
|---|---|
| `tsc --strict` over `src/` with stubbed React/Next/Supabase/PGlite types | 0 errors outside 135 implicit-`any` errors caused by the untyped Supabase stub (TS7006/TS7031) |
| esbuild + Vitest-compatible shim over `tests/unit` | **100 passed, 0 failed** in 9 files (`website.test.ts` excluded: needs `sanitize-html`) |
| React 19 server render of all public pages | 243/243 rendered; 250 internal links, 0 broken |
| Client components in headless Chromium, third-party network blocked/stubbed | 39 + 8 (simulated YouTube IFrame API errors) + 10 (Figma evidence flow) checks, all PASS |
| Accessibility audit (axe-core not installable): html lang, one h1, heading order, alt text, control/label names, iframe titles, duplicate ids, WCAG contrast, focus visibility over 30 tab stops, horizontal overflow — 52 page/width combinations at 390/768/1024/1280/1440 | Found and fixed 4 real issues (see §4); remaining finding is a harness artefact (Tool Library mounted without its page `<h1>`) |

## 3. Release gates

| Gate | Status | Note |
|---|---|---|
| Real lockfile committed | **BLOCKED** | `.github/workflows/lockfile.yml` generates it on a GitHub runner and proves `npm ci` reproduces it |
| Clean `npm ci` | **BLOCKED** | CI now uses `npm ci` only and checks it does not modify the lockfile; the old `npm install` fallback was removed |
| Real lint / typecheck | **BLOCKED** | Substitute typecheck PASS |
| Actual Vitest incl. website tests | **BLOCKED** | Substitute 100/100; `website.test.ts` not run |
| Database policy tests | **PASS** | 67/67 |
| Production build | **BLOCKED** | |
| PGlite works in production build | **BLOCKED** | Now bundled from npm (`^0.6.3`, `transpilePackages`); has never executed |
| No hydration/runtime errors | **PARTIAL** | No page errors in substitute client runs; no real Next.js hydration tested |
| Actual CSP headers inspected | **BLOCKED** | E2E checks the exact header on 7 routes (not run) |
| No secrets in client bundle | **PARTIAL** | Source scans PASS; bundle scan needs a build |
| Actual Playwright E2E | **BLOCKED** | |
| Student PBL / lecturer review journeys | **BLOCKED** | `docs/SUPABASE_E2E_REPORT.md`: 22 journeys, all BLOCKED live; DB rules PASS |
| Playground integrations or tested fallbacks | **PARTIAL** | Fallback paths tested (stubbed); live providers BLOCKED |
| Video fallback | **PARTIAL** | Substitute PASS incl. simulated API errors |
| Mobile/responsive | **PARTIAL** | No overflow at 5 widths (substitute); `responsive.spec.ts` written |
| All 16 lessons audited | **PASS** | Completeness unit test; Tailwind lesson rewritten; last lesson now links to the PBL Workspace |
| Videos live-verified, language reviewed | **BLOCKED** | Only stored oEmbed copies reachable; audio/captions not reviewable (bot protection, caption endpoint disallowed) |
| Failed candidates replaced | **PASS** (as of last check) | No candidate failed its last oEmbed response; live re-check pending |
| Real StackBlitz / Figma / PGlite / launchers | **BLOCKED** | |
| Disposable Supabase project, RLS live | **BLOCKED** | RLS verified locally only |
| Documentation consistent | **PASS** | Stale CDN, fallback and status claims removed (see §5) |
| Clean ZIP extraction/install/build | **PARTIAL** | Extraction + non-npm checks PASS; install/build BLOCKED |
| No secrets or private data in ZIP | **PASS** | Scanned; `.env.example` holds names only |
| QA report and screenshots included | **PASS** | `docs/screenshots/final/` |

## 4. Requirement matrix (this pass)

| Ref | Requirement | Status | Evidence |
|---|---|---|---|
| 5 | Reproducible install, real lockfile, strict CI | **PARTIAL** | Strict CI + lockfile workflow written; lockfile itself BLOCKED |
| 6 | Production build, PGlite bundling, Turbopack dynamic import | **PARTIAL** | Switched to bundled PGlite per its bundler guide; build BLOCKED |
| 6 | Real E2E: public pages, 10 stages, Tool Library, project creation → 19 milestones, videos, StackBlitz, Figma + evidence, PGlite SQL/reset/isolation, CSP, student/lecturer, mobile, 5 widths, 3 browsers | **PARTIAL** | Specs written/updated (stale project-creation spec fixed: new fields, button, redirect, 19 milestones); none run |
| 7 | 16 complete lesson pages | **PASS** | Unit test |
| 7 | Live verification + language review of every candidate | **BLOCKED** | CI `videos` job + manual viewing |
| 7 | Player: click-to-load, alternates, Try another, per-candidate link, IFrame API errors, no silent rotation, no auto-complete, all-failed state | **PARTIAL** | Substitute PASS; real YouTube not reachable |
| 8.1 | StackBlitz six starters live | **BLOCKED** | Form/embed behaviour PASS (stubbed); live spec behind `E2E_LIVE_PROVIDERS=1` |
| 8.2 | Figma validation, allowlist, labelled view-only/interactive, Open in Figma, private fallback message, mobile | **PARTIAL** | Substitute PASS; live embed BLOCKED |
| 8.2 | **Save as PBL Evidence** (sign-in, context or selection, server validation, provider/URL/type/project/milestone/timestamp, no iframe HTML, success/error, shown in milestone, RLS preserved) | **PARTIAL** | Implemented; unit (5), DB (5) and substitute UI (10) PASS; live save BLOCKED |
| 8.3 | PGlite bundled locally, real SQL in production build, isolation | **PARTIAL** | Bundled; per-tab in-memory by design; never executed |
| 8.4 | External launchers: exact URLs, new tab, account/plan notes, not called embedded | **PASS** (source) / **BLOCKED** (opened live) | Unit tests; `noopener` source scan |
| 9 | Live Supabase journeys 1–22 and isolation | **BLOCKED** | `docs/SUPABASE_E2E_REPORT.md`; DB rules PASS 67/67 |
| 10 | RLS/storage policies; secrets server-side; no `NEXT_PUBLIC_` secrets; no code execution endpoint; file validation; frame allowlist; minimal CSP; disclosure; safe links | **PASS** (source + local DB) | `release.test.ts` scans; one missing `rel` fixed (onboarding link) |
| 10 | Served CSP on real routes | **BLOCKED** | |
| 10 | Automated accessibility audit | **PARTIAL** | Substitute audit; fixed: primary buttons 4.03:1 → 5.28:1 (palette terracotta `#995C48`), white-on-sage and white-on-terracotta badges, `#8A847E` small text → warm grey, missing `h2` in Tool Library, focus ring for focused iframes (Figma/StackBlitz/YouTube), Playground pickers' label association; “Clear filters” now also resets the access filter. Workspace and lecturer pages not audited (need Supabase) |
| 11 | Curriculum, matrix, 10 projects, 11 types, 10/19/7 separation | **PASS** | Unit + DB tests unchanged and passing |
| 12 | Docs, `.env.example`, reports, screenshots, ZIP | **PASS** | §5 |
| — | Sandpack | **NOT IMPLEMENTED** | Optional; not added |

## 5. Changes in this pass

- **Figma → PBL evidence:** `saveFigmaEvidence` server action, `/api/my-projects`, picker UI with workspace context, Figma badges in the workspace and lecturer review, metadata preserved on re-save; no migration.
- **PGlite:** CDN import replaced by the npm package (`@electric-sql/pglite ^0.6.3`), `transpilePackages`, `PGlite.create()`; copy and registry text updated (no CDN claims).
- **Accessibility:** contrast, headings, focus and labelling fixes above; new `useFrameFocus` hook.
- **Lessons:** Tailwind lesson description/steps completed for v4; end-of-path navigation.
- **Tests:** `release.test.ts` (11), 5 DB scenarios, `responsive.spec.ts`, real-SQL/isolation/live-StackBlitz/served-CSP specs, fixed classroom spec for the current project form, Figma evidence E2E.
- **CI/tooling:** strict `npm ci`, lockfile workflow, `check:bundle`, `test:e2e:release` (production server; Chromium/Firefox/WebKit), live video job.
- **Docs:** this report, `SUPABASE_E2E_REPORT.md` (new), `RELEASE_HANDOVER.md`, `TOOL_PLAYGROUND.md` (live matrix), `VIDEO_VERIFICATION_REPORT.md` (status), `SECURITY.md`, `TRACEABILITY.md`, `TESTING.md`, `DEPLOYMENT.md`, `SETUP_SUPABASE.md`, README, `.env.example` (test variable names).

## 6. ZIP self-test

Extracted `stackveya-final-release.zip` into an empty directory and ran, from there only: `node scripts/release-preflight.mjs --source-only` (pass), `bash scripts/test-db-policies.sh` (67/67), substitute unit tests (100/100), `node scripts/verify-videos.mjs --list` (pass), secret scan of the extracted tree (none). `npm ci`, lint, typecheck, build and E2E from the extracted copy: **BLOCKED** (registry).

## 7. Exactly what is needed to finish

1. **npm access** — connect GitHub to Claude (claude.ai settings) with push access to a StackVeya repository, *or* run on any networked computer: `npm install` → commit `package-lock.json` → `npm ci && npm run check:release && npm run lint && npm run typecheck && npm test && npm run build && npm run check:bundle && npx playwright install --with-deps && npm run test:e2e:release`.
2. **Disposable Supabase project** + GitHub secrets / `.env.local` names listed in `docs/SUPABASE_E2E_REPORT.md` (`E2E_SUPABASE_URL`, `E2E_SUPABASE_PUBLISHABLE_KEY`, `E2E_LECTURER_EMAIL`, `E2E_LECTURER_PASSWORD`, `E2E_LECTURER2_EMAIL`, `E2E_LECTURER2_PASSWORD`, `E2E_STUDENT_EMAIL`, `E2E_STUDENT_PASSWORD`, `E2E_STUDENT2_EMAIL`, `E2E_STUDENT2_PASSWORD`, optional `E2E_FIGMA_URL`). No service-role key.
3. **A person with a browser** for the manual Playground checklist and to watch each lesson video once.
4. Fix whatever those real runs report — this release has never been compiled by Next.js, so the first real build or lint may surface errors that the substitutes could not.
