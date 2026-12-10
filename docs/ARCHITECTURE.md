# Architecture

## Chosen stack
Next.js App Router + React + TypeScript; Tailwind CSS; Supabase PostgreSQL and Auth; Zod validation; server-only AI provider adapter; Vitest and Playwright.

## Request flow
Browser → Next.js page/route handler → authenticated server client → Supabase Data API/Postgres with RLS. Optional AI workflows invoke the OpenAI Responses API only on the server, validate structured output, enforce per-account reservation quotas and record usage metadata. The HTML/CSS preview is shown in a scriptless sandboxed iframe with an opaque origin; ZIP export packages sanitized HTML/CSS and a README.

## Boundaries
- `src/app`: routes, layouts and server entry points.
- `src/components`: reusable UI.
- `src/lib/supabase`: request-scoped browser/server clients.
- `src/lib/learning.ts`: deterministic validated planning and progress helpers.
- `src/lib/prompt-coach.ts`: transparent deterministic prompt rubric.
- `src/lib/website.ts`: static-site template generation, HTML/CSS validation, safe isolated preview.
- `src/lib/site-export.ts`: JSZip packaging of allowed static file paths.
- `src/lib/deployment.ts`: immutable checklists, progress calculation and public HTTPS URL validation.
- `src/lib/portfolio.ts`: case-study schema and deterministic, attribution-conscious Markdown export.
- `src/lib/portfolio-data.ts`: authorized project-specific case-study loading and status calculation.
- `src/lib/ai/`: versioned AI instructions, provider adapter and metered request handling.
- `src/lib/auth.ts`: protected server-side user/admin checks.
- `src/app/**/actions.ts`: validated learner/admin server actions.
- `supabase/migrations`: reproducible schema and RLS.
- `tests`, `e2e`: unit/integration and browser tests.

## Authentication
Cookie-based Supabase SSR. `src/proxy.ts` refreshes sessions for the `src/app` route tree; `requireUser` calls `getUser()` for verified user identity. RLS and ownership-enforced foreign keys are the database boundaries. Never trust a client-supplied role. The protected routes are dynamic and require a configured Supabase project at request time.

## Stage 2 transaction boundaries

The `create_learner_project` PostgreSQL function inserts a project, its first brief version and exactly seven roadmap steps atomically. `complete_roadmap_step` locks the project and checks prerequisite status. Quiz answer keys remain on the database side; the `grade_quiz` function checks publication status, scores submissions and writes the attempt. Admin statistics are aggregate-only and authorized by a protected database function.

## Stage 3 boundary

Prompt Coach and the deterministic site generator run without any external AI key. Optional structured provider requests are sent from server actions through a shared OpenAI adapter; AI response schema and HTML/CSS are validated before the database write. Requests use `store: false`, a 35-second timeout and per-account usage reservations.

Source code is persisted only through ownership-checked SECURITY DEFINER functions: prompt feedback is append-only; template/AI generation updates both files in one transaction; manual edits and restores append new file revisions. The browser never receives the provider credential.

Code Lab previews are computed from unsaved client drafts, sanitized and passed via `iframe.srcDoc`. The iframe has `sandbox=""`, referrer policy `no-referrer`, CSP `default-src 'none'`, no script/form/network permission, and no same-origin access. Actual HTML/CSS static export is intentionally limited; no arbitrary JavaScript or backend execution.

All data access and cross-account protections still require live Supabase testing. A passing Next.js build does not prove the PostgreSQL function contracts work.

## Stage 4 and release boundary

Learner testing and deployment checklists are persisted as one row per predefined item. A database function validates the item key, project status and ownership before upserting a boolean/note. Deployment records are a historical list of **learner-reported links**; StackVeya does not query user-provided URLs, which avoids server-side request forgery and does not make unsupported claims of uptime. A separate reflection record stores six authored fields and the Markdown exporter combines them with actual roadmap/checklist counts.

Static learner websites are deployed by the user to a static host (Netlify/GitHub Pages/Vercel), separately from deployment of the **Next.js StackVeya application** (which also needs Supabase/Auth configuration). The release includes CI checks and deployment instructions but does not assume access to external accounts.

## Learning platform (migration 0005)

Curriculum content (stages, tools, matrix, AI tools, videos, PBL projects, habits) is typed, version-controlled data in `src/content` and rendered as static public pages. Learner state (stage progress, PBL milestones, AI journal) and lecturer classes live in Supabase behind row-level security; lecturer read access requires the student to join a class by code. Details: `docs/LEARNING_PLATFORM.md`.
