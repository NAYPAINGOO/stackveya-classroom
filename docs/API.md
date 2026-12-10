# API conventions

StackVeya primarily relies on Next.js Server Actions and typed Supabase Data API calls. Server actions validate input using Zod and obtain the authenticated user from Supabase Auth, never from client-supplied user IDs. Success actions redirect to the updated page or return a typed result; validation failures return safe messages.

Protected database functions:

- `create_learner_project(name, type, brief, steps)` — atomic project initialization, returns project UUID.
- `complete_roadmap_step(project, position)` — ordered, transactional roadmap progression.
- `grade_quiz(quiz, answers)` — checks publication, computes score using private keys and records a real attempt.
- `admin_statistics()` — admin-only aggregate counts; no private learner record payload.
- `record_prompt_review(project, prompt, rubric, feedback, improved, source)` — owned-project-only prompt iteration and feedback write.
- `write_site_files(project, html, css, replace, source)` — atomic generation/replacement of `index.html` and `styles.css`, with revisions.
- `save_site_file(project, path, content)` — append a manual file revision.
- `reserve_ai_request(project, workflow)` — quota-checked reservation; counts even on failed provider calls.
- `finish_ai_request(event, status, model, tokens, duration)` — update a caller-owned reservation.
- `upsert_launch_checklist(project, key, completed, notes)` — allowlisted project test/deploy checklist item, with an ownership guard.
- `record_launch_deployment(project, provider, url)` — save a user-reported published HTTPS link.
- `save_project_reflection(project, problem, audience, solution, challenges, lessons, next_steps)` — update one private learner case-study reflection.

Stage 3 learner Server Actions:

- `reviewPrompt` — rule-based or OpenAI prompt critique, score and saved version.
- `generateWebsite` — deterministic/curated or AI generation; requires overwrite confirmation for existing code.
- `saveWebsiteFile`, `restoreWebsiteFile` — validate and save sanitized content or append a restored copy as a new version.
- `explainWebsiteFile` — rule-based fallback or optional OpenAI educational explanation.

`GET /api/projects/:id/export` — authenticated, project-owner-only ZIP of sanitized static HTML/CSS/README. No cache; content-disposition attachment. This is **not** a public file-hosting endpoint.

Stage 4 Server Actions: `saveChecklistItem`, `saveDeploymentRecord`, `savePortfolioReflection` — check project, input length, checklist keys, hosting provider and HTTPS URLs; all writes go through owner-checked SQL functions.

`GET /api/projects/:id/portfolio` — authenticated, project-owner-only Markdown case study attachment derived from the saved reflection and real progress. Returns HTTP 409 if no valid reflection exists.

Account recovery Server Actions: `requestPasswordReset` sends an email through Supabase and uses a trusted `APP_URL` callback; `updatePassword` requires a valid session and calls the provider's password update API. Live email delivery is not verified.

AI uses the server-only OpenAI Responses API with a Zod structured-output contract, `store: false`, request timeouts, size bounds, a no-retry policy and reservation accounting. Source has compiled, but calls have **not** been tested against live OpenAI/Supabase services.
