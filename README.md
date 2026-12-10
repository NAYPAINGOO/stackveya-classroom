# StackVeya

StackVeya is a full-stack website development learning platform for university students doing a Project-Based Learning (PBL) website project. *Learn the tools. Understand the code. Build with confidence.*

It combines a ten-stage Learning Path, a Tool Library with a recommended tool-selection matrix, video lessons, PBL project briefs, a PBL Workspace with evidence, an AI Usage Journal, a hints-first AI Learning Assistant, a **Tool Playground** (StackBlitz code starters, an in-browser PostgreSQL sandbox, Figma previews and honest launchers for every other tool) and consent-based lecturer classes. See **docs/LEARNING_PLATFORM.md** for the sitemap, architecture, database changes and feature status, and **docs/STYLE_GUIDE.md** for the NOVA EDU design system.

## Technology

- Next.js 16, React 19 and TypeScript
- Tailwind CSS 4
- Supabase PostgreSQL and Authentication
- OpenAI SDK (optional; requires server-side configuration)
- CodeMirror, JSZip, Zod, Vitest and Playwright

## Quick start

Requirements: Node.js 22 or newer.

```bash
npm ci            # needs the committed package-lock.json (see below)
cp .env.example .env.local
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env.local
```

Set the existing Supabase Project URL and publishable key in `.env.local`. Keep all secrets out of source control. Do not expose an OpenAI API key or Supabase secret/service-role key through a `NEXT_PUBLIC_` variable.

```bash
npm run check:release
npm run dev
```

Open http://localhost:3000.

## Existing Supabase project

The latest release (Final Fix and Tool Playground) adds **no new migration**. If you are upgrading from an earlier build, the forward-only migrations are `0005_learning_platform.sql` (if not already applied) and `0006_classroom_workflows.sql`. They add tables and columns and create the private `pbl-evidence` Storage bucket; they do not delete or rewrite existing rows. Back up first, check which migrations are applied, and apply only the missing ones — see `docs/SETUP_SUPABASE.md` section 2B. Never rerun migrations that were already applied.

## Quality checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run test:db     # needs a throwaway PostgreSQL server (PGHOST/PGUSER…); never Supabase
npm run check:bundle  # after build: fails if a secret reaches browser JavaScript
npm run test:e2e    # after: npx playwright install
npm run test:e2e:release  # production server, Chromium + Firefox + WebKit
npm run videos:verify  # needs internet: re-checks every lesson video with YouTube oEmbed
```

**Lockfile:** `package-lock.json` is **not** included: the environment that produced this archive could not reach the npm registry, and a lockfile must never be hand-written. Create it once, either with the **Generate lockfile** GitHub Actions workflow (downloads `package-lock.json` as an artifact after proving `npm ci` reproduces it) or by running `npm install` on a networked machine — then **commit it**. CI uses `npm ci` only and fails without it, by design.

**Release status:** conditionally ready — awaiting external verification. See `docs/QA_REPORT.md` and `docs/RELEASE_HANDOVER.md`.

## Scope note

StackVeya is a learning and PBL guidance platform. Students build and run their real full-stack application in VS Code, GitHub and their chosen database/hosting services; the built-in Code Lab is a **beginner HTML/CSS practice space only**, not a full-stack IDE. Key documents:

* `docs/LEARNING_PLATFORM.md` — sitemap, architecture and feature status
* `docs/TOOL_PLAYGROUND.md` — Playground security model, integration matrix and manual checks
* `docs/VIDEO_RESOURCES.md` / `docs/VIDEO_VERIFICATION_REPORT.md` — video candidates, player behaviour and the latest oEmbed results
* `docs/PAID_SERVICES.md` — which services are free, optional or billed
* `docs/QA_REPORT.md` — what was and was not verified, with the requirement completion matrix
* `docs/SUPABASE_E2E_REPORT.md` — the 22 live classroom journeys and how to run them
* `docs/RELEASE_HANDOVER.md` — release status and the lecturer acceptance checklist
* `docs/FRESH_DEPLOYMENT.md` — clean GitHub, Supabase and Vercel deployment runbook
* `docs/SETUP_SUPABASE.md` — fresh and existing database setup (migrations 0001–0006)
* `docs/QA_REPORT.md` — commands actually run and their outcomes
* `docs/TRACEABILITY.md` — lecturer requirement → page/component/data/test
* `docs/VIDEO_RESOURCES.md` — curated video catalogue with verification and attribution
