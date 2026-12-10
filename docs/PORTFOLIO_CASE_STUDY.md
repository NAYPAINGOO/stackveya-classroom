# Portfolio case study — StackVeya

## Problem
Beginners often rely on AI-generated code without understanding planning, prompting, testing or deployment.

## Proposed solution
A guided educational builder that couples each tool with an explanation, a practical task and saved learning progress.

## Engineering contributions (source implemented, live integration pending)
- Repaired the Next.js 16 foundation and Supabase SSR Proxy layout; added reproducible npm lockfile and CI checks.
- Added validated onboarding, project initialization, roadmap progression and history-preserving brief edits.
- Created a normalized PostgreSQL model with account ownership constraints, private quiz scoring and aggregate-only admin reporting.
- Authored 14 practical curriculum lessons and built a 20-point, five-dimension prompt-quality rubric with deterministic guidance and versioned prompt history.
- Built personalized static HTML/CSS generation, an accessible file-editing workspace with responsive sandbox preview, append-only revisions and authenticated ZIP export.
- Added a 12-point website-testing workflow, 8-point deployment workflow, owner-restricted URL history, and structured reflection builder with a deterministic Markdown export.
- Implemented Supabase email password-reset request/update actions and trusted callback handling (requires live validation).
- Designed a server-only, schema-validated OpenAI Responses adapter with bounded inputs, no-retry requests and a SQL-backed quota reservation system; optional AI service still requires live verification.
- Built 38 passing unit tests, including sanitized HTML/CSS, blocked resource loading, real ZIP extraction, URL validation, checklist metrics and honest case-study output; lint, typecheck and production build passed.

**Verification boundary:** migrations and authentication have not been exercised on a live Supabase project. Source and pure helpers have been built and tested, but end-to-end persistence, real browser isolation, AI calls, email recovery and production deployment **have not been verified**. Do not present them as live production accomplishments or claim a hosted demo until those tests pass.

## Evidence policy
Add only real screenshots, measured performance, actual test results and feedback from real testers. Do not invent user counts, conversion rates or performance claims.

## Planned final-V1 demo outline (not yet verified end-to-end)
1. Introduce the beginner problem and product promise.
2. Create a project and generate its brief/roadmap.
3. Improve a prompt and explain the rubric.
4. Generate and edit a small website, preview and export it.
5. Show saved progress and explain security/architecture decisions.
