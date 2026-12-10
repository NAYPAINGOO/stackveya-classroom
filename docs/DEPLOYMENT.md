# Deployment guide — two different websites

StackVeya has **two separate deployment workflows**. Do not confuse the static website *a learner exports from Code Lab* with the full-stack **StackVeya application itself**.

## A. Publishing a learner's exported website

The Code Lab ZIP contains only `index.html`, `styles.css`, and `README.txt`. It needs **static hosting**, not a database or Node.js server.

### Netlify Drop (simplest for beginners)

1. Open your StackVeya project → **Code Lab** → **Download working ZIP**.
2. Unzip it. Confirm `index.html` and `styles.css` are next to each other.
3. Open the [official Netlify Drop guide](https://docs.netlify.com/start/quickstarts/netlify-drop-quickstart/); follow its current folder drag-and-drop instructions.
4. Open the generated HTTPS website link, check mobile layout and links.
5. Return to StackVeya → **Deployment Studio** → save the URL, platform and your verification notes.

### GitHub Pages (good for a portfolio)

1. Make a separate repository containing the exported `index.html` and `styles.css` at the root (not the StackVeya application source).
2. Follow [GitHub's official Pages publishing-source instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
3. Select the published branch and root folder, wait for publication and test the real link.
4. Record the self-verified URL back in StackVeya.

For another approach, see the [Vercel deployment-from-CLI guide](https://vercel.com/docs/projects/deploy-from-cli). External provider interfaces and requirements may change; use linked official instructions.

## B. Hosting StackVeya, the full-stack Next.js application

Before deploying, run `npm run check:release` locally; it reports missing or unsafe environment variables without printing their values. After deploying, `GET /api/health` reports which services are configured.


1. Create a **new Supabase project**. Set strong database credentials and record the Project URL and **publishable** key.
2. Apply migrations `0001` to `0006`, then `supabase/seed/seed.sql`, following `docs/SETUP_SUPABASE.md` (section 2A for a new project, 2B to upgrade an existing one — never rerun applied migrations). Migration 0006 creates the private `pbl-evidence` Storage bucket.
3. Run locally with Node.js 22: `npm ci` (after the lockfile is committed; `npm install` only to create it), copy `.env.example` to `.env.local`, configure the public Supabase values and `APP_URL=http://localhost:3000`, then `npm run dev`.
4. In Supabase Auth configure `http://localhost:3000` as the dev site URL, allow `/auth/callback` and its recovery-link variant. Check email confirmation and password-reset mail.
5. Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and browser tests on your own machine. Follow every scenario in `docs/TESTING.md` with **two learners and one admin**.
6. Create a private or public source repository as appropriate. **Never commit `.env.local`, service-role keys or an OpenAI secret**. The ZIP intentionally includes only `.env.example`.
7. Choose a Node.js-compatible Next.js hosting provider, such as Vercel. Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `APP_URL=https://your-real-app-domain`, and optionally `OPENAI_API_KEY` and `OPENAI_MODEL` in the provider's secret/environment settings.
8. Build and deploy from the repository. Configure Supabase Auth Site URL and additional allowed redirects for **the exact deployed HTTPS domain** and its `/auth/callback` path.
9. Test new-user signup/email confirmation, password reset, project creation, curriculum, Code Lab export, checklists and portfolio download from the deployed domain. Verify strict cross-user isolation.
10. Set up logs, cost quotas, database backup/restore, error monitoring and periodic security review before inviting real users.

## Release blockers and ownership

See `docs/RELEASE_HANDOVER.md` §2 and `docs/QA_REPORT.md`. In short: the real install/build/E2E, live Supabase journeys and live provider checks have not run yet. Do not mark the application production-ready until CI is green with a committed lockfile and the 22 journeys in `docs/SUPABASE_E2E_REPORT.md` pass on a disposable project.

Before deploying: `npm ci && npm run build && npm run check:bundle` (fails if a server-only secret reaches browser JavaScript). After deploying: check the response headers of `/` and `/playground` include the `Content-Security-Policy` frame allowlist.
