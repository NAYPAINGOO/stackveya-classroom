# StackVeya learning platform upgrade

This release turns StackVeya into a full-stack website development learning platform for second-year CS/IT students doing a PBL website project. It **extends** the existing Next.js 16 + Supabase application: authentication, onboarding, lesson library and quizzes, Prompt Coach, Code Lab, Test Studio, Launch Studio, Portfolio Builder and the admin console are all preserved.

## Sitemap

### Public (static, no account needed)
| Route | Purpose |
|---|---|
| `/` | Homepage: hero, four learning categories, about, platform statistics (real content counts), benefits, final CTA |
| `/learning-path` | Ten-stage roadmap grouped by category, six-step learning cycle |
| `/learning-path/[slug]` | Stage page ×10: objectives, introduction, why it matters, primary tool, compared alternatives, tool notes, supporting tools, videos, learning cycle (watch → reflect), steps, activities, expected outputs, SE habits, responsible AI, knowledge check, progress tracker |
| `/tools` | Tool Library: 195 tools, 15 categories, search, category, role, level and access filters (try inside StackVeya / open external / requires installation / API integration), compare up to 3 |
| `/tools/[slug]` | Tool card ×195 (55 fully guided; 140 overview entries); every card has a “Try this tool” card with access, cost, where work is saved and a five-step activity |
| `/playground` | **Tool Playground**: six StackBlitz starters, PGlite SQL sandbox, Figma view-only preview, filterable catalogue of launchers (see `docs/TOOL_PLAYGROUND.md`) |
| `/tools/selection` | Recommended primary tool and alternatives matrix (16 rows) with differences and "choose when" guidance |
| `/ai-tools` | 16 AI tools grouped as coding assistants, development agents, website generators and model platforms; responsible-use rules |
| `/videos`, `/videos/[slug]` | 16 video lessons, each with oEmbed-verified main and (where available) alternate videos, a multi-candidate click-to-load player and written steps (see `docs/VIDEO_RESOURCES.md`) |
| `/pbl-projects`, `/pbl-projects/[slug]` | The 10 recommended PBL project briefs |
| `/software-engineering` | Software engineering habits and project checklist |
| `/resources` | Resource hub and official documentation links |
| `/about` (`#contact`) | Purpose, problems addressed, contact (set `NEXT_PUBLIC_CONTACT_EMAIL`) |

### Signed in
| Route | Purpose |
|---|---|
| `/dashboard` | Learning Path progress (10 stages), next topics, self-check results, lessons completed, achievements, projects with PBL milestone %, repo and deployment links, class join/leave |
| `/projects/[id]/workspace` | **PBL Workspace**: 19 milestones with instructions, Playground practice links, related stage/tools/video, status, notes, evidence links, lecturer feedback, repository URL |
| `/journal` | **AI Usage Journal**: the eight reflection questions per entry, filter by project |
| `/assistant` | **AI Learning Assistant**: requires "what I tried", hints-first or explain depth, built-in study guide or metered AI tutor |
| `/lecturer`, `/lecturer/classes/[id]`, `/lecturer/classes/[id]/students/[studentId]` | Lecturer classes, roster progress table, per-student read-only review and milestone feedback |
| Existing | `/learn`, `/projects/[id]` (+ prompt, lab, test, deploy, portfolio), `/onboarding`, `/admin` (now also grants lecturer role) |

## Component and content structure

```
src/content/            Version-controlled curriculum (typed)
  types.ts              Stage, Tool, QuizQuestion, …
  stages-1-5.ts, stages-6-10.ts, stages.ts   Ten stages + learning categories
  tools-guided.ts       55 fully documented tools (every matrix tool)
  tools-catalog.ts      140 overview tools
  tools.ts              Library index, categories, roles, stage lookup
  matrix.ts             Tool selection matrix
  ai-tools.ts, videos.ts, pbl-projects.ts, practices.ts (habits, checklist, 16 PBL milestones)
src/components/site/    SiteShell, SiteHeader (mobile menu), SiteFooter, BrandMark, HeroVisual, RichText/ToolChip
src/components/learning/stage-interactive.tsx   Progress checklist + knowledge check (client)
src/components/tools/tool-explorer.tsx          Search / filter / compare (client)
src/components/journal-form.tsx, assistant-form.tsx, workspace-shell.tsx
src/lib/stage-progress.ts, pbl.ts, learning-assistant.ts, assistant-modes.ts
src/app/api/stage-progress/route.ts             Lets static stage pages load a learner's progress
```

## Technical architecture summary

* Public curriculum pages are statically generated from `src/content`; editing content means editing these files and redeploying (reviewed through Git like code).
* Stage pages stay static; the progress panel fetches `/api/stage-progress` in the browser and saves through server actions. Guests see a sign-in prompt; nothing pretends to save.
* Knowledge checks are graded on the server before a score is recorded. They are **self-checks** (answers and explanations are shown after submitting), so lecturers see them labelled as engagement signals, not marks.
* All new learner data is protected by row-level security. Lecturer access is **consent-based**: a student must join the class with its code; access is read-only and ends when the student leaves.
* The AI assistant reuses the existing server-only OpenAI adapter and the 10-requests/24h metered quota. With no `OPENAI_API_KEY`, the deterministic study guide (glossary, tool library, matrix, debugging patterns, prompt rubric) answers instead and says so.
* Design system: `docs/STYLE_GUIDE.md` (NOVA EDU palette). Tailwind's indigo/slate/teal/amber scales are remapped to the palette in `globals.css`, so existing workspace screens adopted the new identity without rewrites. Font: Plus Jakarta Sans via `next/font`.

## Database changes (`supabase/migrations/0005_learning_platform.sql`)

* `user_roles.role` now allows `lecturer`.
* New tables: `stage_progress`, `pbl_milestones`, `ai_journal_entries`, `cohorts`, `cohort_members`, `milestone_feedback`; `projects.repository_url` column.
* Functions: `is_cohort_lecturer`, `is_cohort_member`, `is_lecturer_of`, `join_cohort`, `cohort_roster`, `admin_set_lecturer` (audited); `reserve_ai_request` now accepts `learning_assistant`.
* Precise grants: everything is revoked first (Supabase grants ALL on new tables by default), then granted narrowly. Join codes are generated by the database and cannot be set or changed by users.

Verified locally on PostgreSQL 16: migrations 0001–0005 and the seed apply cleanly, and 18 permission scenarios pass (`supabase/tests/0005_rls_scenarios.sql`).

## Setup

1. `npm install` (this regenerates the lockfile; `three` and `@react-three/*` were removed with the unused 3D scene).
2. Apply `0005_learning_platform.sql` in the Supabase SQL editor after 0001–0004 (see `docs/SETUP_SUPABASE.md`).
3. Optional env: `NEXT_PUBLIC_CONTACT_EMAIL`; `OPENAI_API_KEY` (server only) for the AI tutor.
4. `npm run typecheck && npm run lint && npm test && npm run build`, then `npm run test:e2e`.
5. Grant lecturer accounts from the admin console.
6. To add or replace a video, follow `docs/VIDEO_RESOURCES.md` (catalogue entry in `src/content/video-resources.ts`, then add its id to the lesson's `videoIds`).

## Completed features
Homepage redesign; NOVA EDU design system across public and workspace pages; responsive header with mobile menu; ten-stage Learning Path with every required stage section; progress tracking and knowledge checks; Tool Library with search, filters, roles, comparison and 195 tool pages; Tool Selection matrix; Google AI Studio in Stages 2 and 4 plus two dedicated lessons; AI-in-development guide (16 tools, 4 types); 15 video lesson pages; 10 PBL project briefs; SE habits and checklist; PBL Workspace (16 milestones, notes, evidence links, repository link, feedback); AI Usage Journal; AI Learning Assistant (hints-first, requires attempt, AI or built-in); upgraded dashboard with achievements; lecturer classes, roster, review and feedback; admin lecturer-role management.

## December 2026 update (migration 0006)

New routes: `/getting-started`, `/assignments`, `/assignments/[id]`, `/projects/[id]/stack`, `/lecturer/classes/[id]/assignments`, `/lecturer/assignments/[assignmentId]`, `/lecturer/assignments/[assignmentId]/submissions/[submissionId]`, `/api/evidence/[id]`, `/api/lesson-progress`, `/api/health`.

Changed: Tool Library (level filter, complete primary-tool profiles), video lessons (verified third-party videos, fallbacks, reports, completion), PBL Workspace (19 milestones, due dates, private file evidence, stack decision), onboarding (project type + three questions + recommendation), dashboard (study next vs PBL work due), Code Lab relabelled as beginner HTML/CSS practice, legacy 7-step roadmap labelled optional and not counted.

Feature status, external services and out-of-scope items: `docs/RELEASE_HANDOVER.md`. Test evidence: `docs/QA_REPORT.md`. Requirement mapping: `docs/TRACEABILITY.md`.
