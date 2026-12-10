# StackVeya — release handover (10 December 2026)

**Release classification: conditionally ready — awaiting external verification.** The source is complete for the agreed scope, but the real install, lint, typecheck, Vitest, production build, Playwright E2E, live provider checks and live Supabase journeys have **not** been run: the build environment cannot reach the npm registry, Supabase, YouTube, StackBlitz or Figma. `docs/QA_REPORT.md` lists exactly what ran.

## 1. What this release contains

| Area | Implementation | Evidence |
|---|---|---|
| Curriculum | 10 lecturer stages, primary/alternative matrix (16 rows), supporting tools, 10 PBL project examples | Unit tests; 243 pages server-rendered (substitute) |
| Projects | 11 canonical website types + legacy mapping; brief v2; editable (not applied) recommendation; creation opens the PBL Workspace with 19 milestones; 7-step practice roadmap kept separate | Unit + 67 DB scenarios |
| Tool Library | 195 tools; access filters (inside StackVeya / external / install / API); “Try this tool” card + 5-step activity on every profile | Unit; substitute browser |
| Videos | 16 complete lessons; 21 videos (27 lesson candidates); multi-candidate player using the YouTube IFrame API, manual switching, all-failed state | Unit; substitute browser incl. simulated API errors. Live re-check BLOCKED |
| Tool Playground | 6 StackBlitz starters, bundled PGlite SQL sandbox, Figma preview + **Save as PBL Evidence**, honest launchers | Unit; 5 DB scenarios; substitute browser. Live providers BLOCKED |
| Classroom | Assignments, submissions, private evidence files, review, stack approval, video reports | 67 DB scenarios; E2E written |
| Quality tooling | Strict `npm ci` CI with lint/typecheck/test/build/bundle-scan/DB/E2E (3 browsers)/live video jobs; lockfile workflow; substitute accessibility audit | — |

## 2. External items still needed (owner: course team)

| Item | Why | How |
|---|---|---|
| Network access to the npm registry (any normal computer or GitHub Actions) | Real lockfile, lint, typecheck, Vitest, build, E2E | Run the **Generate lockfile** workflow or `npm install` locally; commit `package-lock.json` |
| A disposable Supabase project + 4 confirmed test accounts | 22 live journeys (`docs/SUPABASE_E2E_REPORT.md`) | Secret names listed there; never share the service-role key |
| A shared Figma file (optional `E2E_FIGMA_URL`) | Live Figma embed and evidence test | Share “anyone with the link can view” |
| A person with a browser | Manual Playground checklist; watching each video once for language/suitability | `docs/TOOL_PLAYGROUND.md`, `docs/VIDEO_RESOURCES.md` |
| Hosting (e.g. Vercel) + Supabase Auth URLs | Production deployment | `docs/DEPLOYMENT.md` |
| OpenAI API key (optional, server-only) | AI tutor | Hosting provider secret settings |

## 3. Intentionally out of scope

* A full in-browser IDE or server-side runtime for students' own apps (students use VS Code + GitHub; StackBlitz starters are practice).
* Sandpack (optional in the brief; not added).
* Tracking how much of a YouTube video a learner watched; video timestamps/chapters.
* Editing curriculum content in the admin UI (version-controlled files in `src/content`).
* Automated virus scanning of uploads; plagiarism detection; LMS grade sync.

## 4. Classroom acceptance checklist (lecturer)

1. CI is green on the release branch with a committed lockfile (all jobs except `videos`, which is informational).
2. `docs/SUPABASE_E2E_REPORT.md`: all 22 journeys marked PASS with date and tester.
3. Manual Playground checklist done in Chrome and Safari.
4. Each lesson video watched once; replace any unsuitable one (`docs/VIDEO_RESOURCES.md`).
5. Create one test class, assignment and submission end to end on the production URL; download the private file; return and accept it.
6. Back up the production database; confirm `/api/health?deep=1` is all `ok`.
