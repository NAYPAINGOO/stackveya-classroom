# StackVeya V1.1 source review

Review scope: static inspection of the supplied V1 ZIP, SQL migrations, Next.js server actions, authentication helpers, AI provider wrapper, website sanitization/export path, CI workflow and existing tests.

## Assessment

The application is a credible portfolio-grade V1 codebase and is suitable to proceed to a controlled Supabase integration test. It is not yet a verified production service. The source has meaningful security controls: server-side user/admin guards, owner-scoped RLS and ownership constraints, restricted quiz answer-key column access, server-side quiz grading, authenticated RPCs for sensitive writes, bounded AI reservations, static HTML/CSS sanitization, and an iframe preview without script or same-origin permissions.

## V1.1 additions

- Added `npm run check:release` to validate local Node.js version, migration/seed/documentation presence, Supabase URL and publishable-key configuration, and the trusted `APP_URL` origin.
- Added `--source-only` mode for CI, so CI can verify release structure without requiring production secrets.
- Added the source-only preflight step to the quality CI job.
- Added `.nvmrc` declaring Node.js 22.
- Added `docs/RELEASE_PREFLIGHT.md` with clear scope and limitations.

## Verification performed in this review

- ZIP archive extracted successfully.
- Project structure, package scripts, environment example, CI workflow, four SQL migrations, seed, auth flow, project/learning/admin actions, AI provider, sanitizer and export route were inspected.
- `node --check scripts/release-preflight.mjs` passed.
- `npm run check:release -- --source-only` passed on Node.js 22.16.0.
- Full `npm ci` did not complete within the available execution window; dependencies were therefore not available for a fresh run of ESLint, TypeScript, Vitest, Next.js production build or Playwright in this review. The prior handover's reported 38/38 unit-test result is retained as a previous report, not represented as independently re-run here.

## Required before public launch

1. Apply migrations 0001–0004 and the seed to a fresh Supabase project; verify every SQL statement succeeds.
2. Test two learner accounts and one admin account, including direct Data API/RPC attempts with another learner's project UUID.
3. Verify email confirmation, password recovery, callback redirects, session refresh and sign-out in a real browser.
4. Run lint, typecheck, unit tests, production build and Playwright in CI after dependencies install.
5. Test template and AI website generation, editing, restore, preview and ZIP extraction using real persisted data.
6. Configure production Auth redirect allowlists, HTTPS `APP_URL`, backups, logs, dependency monitoring and abuse/cost monitoring.
7. Run a focused security review before accepting public user-generated content or promoting generated sites.

The preflight command checks local configuration and source-file presence only. It does not connect to Supabase, execute migrations, validate RLS, call OpenAI or deploy the app.
