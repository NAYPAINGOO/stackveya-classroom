# StackVeya V1 final source checkpoint — 2026-11-17

## Stage 0 — Audit

- Inspected the supplied Stage 1 ZIP. It contained the source scaffold and SQL migration but no live Supabase configuration or dependency lockfile.
- Found that the original dashboard was a placeholder, database functionality was untested and the original ESLint configuration was incompatible with the installed tooling.

## Stage 1 — Foundation repairs

- Installed dependencies and created `package-lock.json` for reproducible `npm ci`.
- Replaced the broken flat ESLint configuration.
- Moved session-refresh Proxy to `src/proxy.ts` to match the `src/app` layout of Next.js 16.
- Made authenticated routes dynamic so the production build does not require live Supabase credentials.
- Hardened the auth callback against cross-origin redirects after URL normalization.
- Kept cookie-based Supabase Auth and server-side identity verification; live Auth remains untested.

## Stage 2 — Product-core implementation

- Saved onboarding preferences with server validation.
- Implemented persistent dashboard queries, project search/status filtering and actual roadmap statistics.
- Added a project planning form, deterministic brief generator, seven-stage roadmap and atomic PostgreSQL project-creation function.
- Added project rename, archive/restore, confirmed deletion and manual brief revisions with history.
- Added prerequisite-aware step completion RPC, lesson library, project-linked completion/reflections, quiz answer submission and trusted server-side scoring.
- Seeded 14 substantive beginner lessons, seven self-check quizzes and one static HTML/CSS template.
- Implemented admin content controls for modules, lessons, quizzes, questions and templates, publication controls, safe aggregate stats and database audit events.
- Added ownership-constrained composite foreign keys and restricted quiz answer-key exposure and score creation.

## Stage 3 — Prompt Coach and website Code Lab (source implemented)

- Built a rule-based prompt coach that scores goal, audience, page structure, visual detail and constraints (0–4 points each), generates a stronger prompt and provides examples.
- Implemented optional OpenAI Responses API structured-output reviews, website generation and beginner code explanations, with server-only credentials and error handling.
- Built a responsive website generator using a deterministic personalized template, a published curriculum template, or an optional AI response; replacing prior work needs explicit confirmation.
- Added an editable HTML/CSS CodeMirror workspace, responsive desktop/tablet/mobile preview, and educational explanations with a working rule-based fallback.
- Restricted HTML to a safe tag/attribute allowlist; restricted CSS resource loading; displayed content in a scriptless, opaque-origin sandboxed iframe with a restrictive Content Security Policy.
- Added PostgreSQL RPCs for atomic prompt reviews, file writes, append-only file versions, restoration through a new version, ownership checks and a 10-request rolling 24-hour AI allowance.
- Created an authenticated, ownership-checked ZIP export containing actual static HTML/CSS plus a README.

## Stage 4 — Testing, hosting guides and portfolio (source implemented)

- Added 12 saved website-test checks and eight hosting/deployment checks with evidence notes and real completion percentages.
- Added static hosting tutorials for Netlify Drop, GitHub Pages and Vercel, with links to their official documentation.
- Added validated public HTTPS URL recording with historical entries; URLs are explicitly user-reported and are not fetched or automatically verified.
- Added six-field portfolio reflection with one record per owned project, a case-study preview and an authenticated Markdown export using actual learner text and recorded progress.
- Added migration `0004_launch_portfolio.sql` with owner-checked Security Definer RPCs for checklist, URL and reflection writes; the migration remains unexecuted without Supabase.
- Added password-recovery request/update screens backed by Supabase Auth and trusted callback URL settings; no recovery email has been tested.

## Stage 5 — Source-level QA and limitations

- Extended pure-module unit suites from 16 to **38 passing tests**, including 20 allowlisted checklist keys, URL validation and honest portfolio output.
- Rechecked HTML/CSS safety limits, request authorization and release notes; added a separate GitHub Actions browser-smoke job.
- Reattempted the Playwright suite: Chromium still aborts at process start because OS Unix socket creation is denied. **Browser E2E is not passing or verified.**
- No PostgreSQL instance, Supabase project, browser session or live OpenAI credentials were provided. All authenticated and external workflows require later integration verification.

## Stage 6 — Final source handover (prepared, not hosted)

- Prepared complete setup, migration, verification, hosting and portfolio-demo guidance in `README.md`, `docs/DEPLOYMENT.md` and `docs/RELEASE_HANDOVER.md`.
- Packaged one reproducible Next.js source archive with lockfile and four SQL migrations, excluding build output and secrets.
- **No public deployment, GitHub publication, live user account or external billing was created.**

## Verification performed

- `npm install --no-audit --no-fund --ignore-scripts --prefer-offline` — **passed**, 477 packages added.
- `npm run typecheck` — **passed**.
- `npm run lint` — **passed** after config repair.
- `npm test` — **passed, 38 of 38 unit tests** across planning, prompt rubric, sanitization, preview, ZIP extraction, deployment and reflection.
- `npm run build` — **passed** after dynamic-route repair.
- `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/chromium npm run test:e2e` — **blocked**: local Chromium could not create a Unix socket in the execution environment (`Operation not permitted`). The test suite exists but browser tests have not passed.

## Not yet verified

- Applying any of the four SQL migrations and the seed file to a real Supabase PostgreSQL instance.
- Auth signup, confirmation, session refresh, logout and account recovery with live credentials.
- RLS owner isolation, child-parent ownership constraints and quiz-grade/answer confidentiality in a real database.
- Stage 2 end-to-end persistence and protected admin CRUD.
- Applying Stage 3 migration `0003_ai_codelab.sql` and testing prompt/file persistence, version restoration and two-account isolation in a real Supabase project.
- Actual OpenAI generation/review/explanation requests, usage limits and billing behavior (no key supplied).
- Browser-level verification of CodeMirror, preview isolation and ZIP downloading (Chromium unavailable in the execution environment).
- Stage 4 persistence and ownership verification, real static hosting and live password-recovery email flow.

## Remaining external release gates

- Connect Supabase and apply all migrations and seed; test Auth, RLS, transactions, protected content and two-user ownership.
- Run real browser tests in an unrestricted development/CI environment, including accessibility, sandbox/CSP and mobile checks.
- Test optional OpenAI provider, quota accounting, error paths and cost monitoring with a disposable key.
- Perform dependency/security review, performance measurements and operational/backup review; then deploy to an authorized account.

## Immediate next actions

1. Create a **new** Supabase project and follow `docs/SETUP_SUPABASE.md`.
2. Apply migrations `0001`, `0002`, `0003`, `0004` in order and seed the curriculum. If a migration fails, fix it before onboarding real users.
3. Use two learner accounts plus an admin to test isolation and trusted scoring.
4. Run browser E2E on a development machine where Chromium can launch.
5. Test Prompt Coach → generate → edit → preview → restore → export with two learner accounts, and optionally one configured OpenAI key.
6. Verify Test Studio → Deployment Studio → Portfolio Builder and the protected Markdown export, plus email recovery.
7. Once those gates pass, deploy the application and collect genuine screenshots for your recruiter demo.
