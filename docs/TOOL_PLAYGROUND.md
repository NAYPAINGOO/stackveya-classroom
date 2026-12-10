# Tool Playground

Route: `/playground` (public). Registry: `src/content/tool-integrations.ts`. Starters: `src/content/playground-starters.ts`.

## Security model

- **No student code runs on the StackVeya server.** There is no API route that executes code, shell commands or npm packages, and no shared terminal. Code runs either on StackBlitz (third party) or in the learner's own browser tab (PGlite).
- **Nothing third-party loads until the learner presses a button** (Play, Load editor here, Open in StackBlitz, Preview, Start SQL sandbox).
- **Frames are allowlisted.** `allowedFrameOrigins` = `https://www.youtube-nocookie.com`, `https://stackblitz.com`, `https://embed.figma.com`. The same list builds the `Content-Security-Policy: frame-src` header (`src/lib/csp.ts`, applied in `next.config.ts`) and is checked by `isAllowedFrameUrl()` before the Figma preview renders. Learner-supplied URLs are never placed in an iframe directly: Figma links are parsed and rebuilt into Figma's documented embed format.
- **No secrets in the browser.** No API keys are used by the Playground. The AI assistant's key stays on the server (`OPENAI_API_KEY`, never `NEXT_PUBLIC_`). StackVeya never asks for Supabase service-role keys or provider passwords. Supabase Studio is **not** embedded or proxied.
- **Third-party disclosure.** Every card says what is sent where (e.g. “sends only this starter's files to stackblitz.com”).
- **COOP/COEP are unchanged.** StackBlitz runs WebContainers inside its own cross-origin iframe, so StackVeya does not need cross-origin isolation.

### CSP scope

The header sets only `frame-src`, `frame-ancestors 'none'`, `object-src 'none'` and `base-uri 'self'`. `script-src`/`connect-src` are intentionally not set: Next.js needs per-request nonces for a strict script policy, and that requires a tested middleware change. With no `default-src`, the YouTube IFrame API script is allowed. If a stricter policy is added later it must allow `https://www.youtube.com` (script), `'wasm-unsafe-eval'` (PGlite WebAssembly) and keep the frame list above. `e2e/playground.spec.ts` checks the exact served header on seven page types.

## Integration modes

| Mode | Meaning |
|---|---|
| embedded | A provider-documented embed shown inside StackVeya after a click (Figma, view-only) |
| browser-playground | Code runs on the provider's sandbox or in the learner's browser, started from StackVeya (StackBlitz starters, PGlite SQL sandbox) |
| api-integrated | StackVeya calls a provider API from the server (AI Learning Assistant) |
| external-launch | Opens the official site in a new tab |
| local-install | Installed on the learner's computer |
| not-supported | Deliberately not integrated (reason recorded) |

## Integration matrix

| Entry | Tool Library slug | Mode | Account | Cost (summary) | Editing | Stages | Milestones | Tested |
|---|---|---|---|---|---|---|---|---|
| StackBlitz starters | (stackblitz) | browser-playground | Optional (to save) | Free public projects | Editable | 3, 4, 6 | environment, frontend, backend, api | Form/URLs automated; live editor manual |
| Figma preview | figma | embedded | Required to edit; viewing depends on file sharing | Free Starter / Education plan | View-only | 1 | wireframes, flows | URL validation automated; live embed manual |
| PostgreSQL SQL sandbox | postgresql | browser-playground | No | Free | Editable (temporary) | 5 | database | Exercise checks automated; PGlite load manual |
| GitHub | github | external-launch | Required | Free | Editable | 3, 10 | repository, documentation | Manual |
| github.dev | github | external-launch | Required | Free | Editable | 3 | repository | Manual |
| GitHub Codespaces (optional) | github | external-launch | Required | Free quota, then billed | Editable | 3 | environment | Manual |
| Visual Studio Code | vscode | local-install | No | Free | Editable | 3 | environment | Manual |
| AI Learning Assistant | (StackVeya feature) | api-integrated | StackVeya account | Institution pays API usage | — | 2 | documentation | Schema/limits automated; live needs key |
| Google AI Studio | google-ai-studio | external-launch | Required | Free tier with limits | Editable | 2, 4 | idea, frontend | Manual |
| ChatGPT | chatgpt | external-launch | Optional | Free plan with limits | Editable | 1, 2 | idea, requirements, stories | Manual |
| OpenAI Playground | openai-playground | external-launch | Required | Billed per request | Editable | 2 | documentation | Manual |
| Postman | postman | external-launch | Optional | Free individual plan | Editable | 6 | api, api_testing | Manual |
| Supabase | supabase | external-launch | Required | Free plan with limits | Editable | 5, 6 | database, backend | Manual |
| Vercel | vercel | external-launch | Required | Free Hobby (non-commercial) | Editable | 9 | deployment | Manual |
| Render | render | external-launch | Required | Free instances with limits | Editable | 9 | deployment | Manual |
| dbdiagram.io | dbdiagram | external-launch | Optional | Free plan | Editable | 5 | database | Manual |
| Supabase Studio inside StackVeya | supabase | not-supported | — | — | — | 5 | database | Allowlist test |

Launch URLs are exactly those required: `https://aistudio.google.com/`, `https://chatgpt.com/`, `https://platform.openai.com/playground`, `https://www.postman.com/`, `https://supabase.com/dashboard`, `https://vercel.com/dashboard`, `https://dashboard.render.com/`, `https://github.com/`, `https://code.visualstudio.com/` (unit-tested).

**Tool Library access filter** (`accessFilterFor()`): every one of the 195 tools gets exactly one label. Current counts: Try inside StackVeya **7** (Express.js, Figma, JavaScript, Node.js, PostgreSQL, React, Vite), Open external **170**, Requires installation **18**, API integration **0** (no library tool is connected by API; the filter explains that the AI Learning Assistant is StackVeya's own API feature). Counts are computed from the data, not hard-coded.

## StackBlitz starters

Six starters: HTML & CSS profile card (`html` template), JavaScript DOM to-do list (`javascript`), React component with props, React form with validation, React + Vite starter, Node.js + Express REST API (`node`/WebContainers, `startScript` set).

Launch mechanism: a hidden HTML form POSTs to `https://stackblitz.com/run` with `project[title]`, `project[description]`, `project[template]` and `project[files][path]` (the documented POST API — the same mechanism the official SDK uses). “Open in StackBlitz” targets a new tab; “Load editor here” targets a named iframe with `embed=1`. No StackBlitz script is loaded on StackVeya pages. Starter paths are validated (`isSafeStarterPath`).

Each starter has a five-part activity: Try → Observe → Change → Explain → Evidence (which milestone to attach it to). Files can be viewed and copied for a local VS Code fallback.

## Figma preview and “Save as PBL Evidence”

`parseFigmaUrl()` accepts only `https://www.figma.com` or `https://figma.com` links whose path is `/design/`, `/proto/` or `/board/` with a valid file key, and builds `https://embed.figma.com/{kind}/{key}?embed-host=stackveya[&node-id=…]` (Figma's documented format). Design files and FigJam boards are labelled view-only; prototypes are labelled interactive. Editing happens in Figma via **Open in Figma**.

**Save as PBL Evidence** (under the preview):
- Signed-out visitors see “Sign in to save”; learners with no project are sent to create one.
- Project and milestone pickers (all 19 milestones). Opening the Playground from Milestone 6 or 7 in the PBL Workspace (`/playground?project=<id>&milestone=<key>#figma`) preselects both.
- Server action `saveFigmaEvidence` (`src/app/playground/actions.ts`) re-validates the URL on the server, checks the project belongs to the signed-in user, and appends `{ label, url, provider: "figma", evidence_type, added_at }` to the milestone's existing `evidence_links` (no migration; same RLS policy and composite foreign key as before). Only the canonical figma.com URL is stored — never iframe HTML or the embed URL. Duplicates and an 11th link are refused with a message.
- The milestone then shows the link with a **Figma** badge and the save time; the lecturer review page shows the same badge. Editing links in the plain-text evidence box keeps this metadata only for URLs that were already stored with it (it cannot be added by typing).

## SQL sandbox

PGlite (PostgreSQL compiled to WebAssembly) is **bundled from the npm package** `@electric-sql/pglite` (`^0.6.3`, latest on npm on 10 Dec 2026) and code-split with a dynamic `import()`, so its ~3–4 MB WebAssembly is downloaded from StackVeya's own origin only after **Start SQL sandbox**. `next.config.ts` lists it in `transpilePackages`, as PGlite's bundler guide requires for Next.js. No CDN is contacted (an E2E test asserts this).

`PGlite.create()` with no data directory = an in-memory database private to that browser tab: two tabs never share data, and reset/reload/close deletes it. Sample `students`, `courses`, `enrollments` tables and four checked exercises (filter, three-table join, group/count, foreign-key error). **Reset sample data** recreates the database. It has no connection string and cannot reach Supabase or any server. SQLite is not used.

Known limits: a very slow query can freeze the tab until reload (WASM runs on the main thread).

## Live verification matrix (10 December 2026)

The build environment cannot reach StackBlitz, Figma, YouTube, jsDelivr or the npm registry (outbound requests refused by its network policy), and no browser on a connected computer was available. So **no provider has been exercised live**. What ran:

| Integration | Automated in this environment (substitute) | Real E2E spec (written, not run) | Live status |
|---|---|---|---|
| StackBlitz new tab | Form POSTs to `https://stackblitz.com/run` with only the starter's files (stubbed response) | `playground.spec.ts` › StackBlitz (needs `E2E_LIVE_PROVIDERS=1`) | BLOCKED |
| StackBlitz embedded editor | Named iframe created after click; POST with `embed=1` | same | BLOCKED |
| Figma preview | Look-alike hosts rejected; documented embed URL; prototype labelled interactive | `playground.spec.ts` › Figma | BLOCKED (embed loads from figma.com) |
| Figma → PBL evidence | UI flow with a stubbed action: context preselection, 19 milestones, canonical URL sent, success link, no double save, guest and no-project states. Server rules: 5 DB scenarios (owner only, FK + RLS, 10-link limit) | `classroom.spec.ts` › Figma evidence | BLOCKED (needs Supabase) |
| PGlite SQL | Exercise checks (unit); failure message when the engine cannot load | `playground.spec.ts` › CRUD/keys/joins/constraints/reset; isolation between tabs | **BLOCKED — PGlite has never executed** (package not installable here) |
| YouTube player | IFrame API error path with a simulated API; plain-iframe fallback; all-failed state | `public.spec.ts` › video lessons | BLOCKED |
| External launchers | Exact URLs unit-tested; `rel="noopener noreferrer"` on every new-tab link (source scan) | `playground.spec.ts` › launchers | BLOCKED (sites not opened) |
| CSP header | Header string unit-tested | `playground.spec.ts` › served headers on 7 routes | BLOCKED |

## Manual checklist (networked browser, before each semester)

1. `/playground#code` → each starter: **Open in StackBlitz** opens a working project with the right files, the preview runs, edits take effect; **Load editor here** shows the editor (Chrome, Firefox, Safari — Node.js starters may not run in Safari).
2. `/playground#figma` → paste a design link and a prototype link shared “anyone with the link can view” → previews load; a private file shows Figma's access message; **Save link** → appears in the milestone.
3. `/playground#sql` → Start → run each exercise's solution (see `src/lib/sql-sandbox.ts`) → “Correct”; Reset restores 4 students; a second tab is independent.
4. Every external launcher opens the right site in a new tab.
5. Browser devtools → no CSP violations on `/playground`, `/videos/*`.
