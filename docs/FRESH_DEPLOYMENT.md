# StackVeya Classroom — clean deployment runbook

This runbook deliberately separates the final classroom release from the previous StackVeya deployment. Keep the old GitHub repository, Vercel project and Supabase project intact until the new deployment has passed the acceptance checks below.

## New resource names

- GitHub repository: `stackveya-classroom`
- Vercel project: `stackveya-classroom`
- Supabase project: `StackVeya Classroom`
- Production origin: the new Vercel production domain assigned after the first deployment

The GitHub account currently connected to the ChatGPT GitHub integration is `naypaingoo-lab`. The previous repository discussed during setup was owned by `NAYPAINGOO`; these are different GitHub logins. Create the new repository under the GitHub login you intend to connect to Vercel, and connect that same login in Vercel. Do not mix the two identities.

## 1. Prepare the source folder

1. Extract the release ZIP.
2. Open the inner `launchpath-ai` folder as the project root (the folder containing `package.json`).
3. Use Node.js 22 or newer.
4. Run `npm install` once to generate a real `package-lock.json` on a networked computer.
5. Commit the generated lockfile. Subsequent clean installs should use `npm ci`.
6. Run the checks before publishing:

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npm run check:bundle
```

Do not commit `.env.local`, `.env`, API keys, database passwords, Supabase secret keys or service-role keys.

## 2. Create a new GitHub repository

1. Sign in to the GitHub account that will also be connected to Vercel.
2. Create an empty repository named `stackveya-classroom`.
3. Do not initialise it with a README, licence or `.gitignore` because those files are already in this source folder.
4. In PowerShell, from the `launchpath-ai` project root:

```powershell
git init
git branch -M main
git add .
git commit -m "Initial StackVeya Classroom release"
git remote add origin https://github.com/<YOUR_GITHUB_LOGIN>/stackveya-classroom.git
git push -u origin main
```

Set `git config user.email` to an email verified on that GitHub account before committing. If using Vercel Hobby with a private repository, make sure the commit author is recognised as a contributor with access. A public repository avoids the private-repository collaboration restriction, and this source archive contains no application secrets.

## 3. Create a fresh Supabase project

Create a new project named `StackVeya Classroom` in the Supabase account you control. This is a new database and new Auth user directory; it does not reuse the previous project's users or tables. Save the database password privately.

In the new project's SQL Editor, run each file once, in this exact order:

1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_learning_workflows.sql`
3. `supabase/migrations/0003_ai_codelab.sql`
4. `supabase/migrations/0004_launch_portfolio.sql`
5. `supabase/migrations/0005_learning_platform.sql`
6. `supabase/migrations/0006_classroom_workflows.sql`
7. `supabase/seed/seed.sql`

This is a genuinely empty project, so all six migrations are required. Do not run this fresh-project sequence against the previous production database.

In Authentication settings:

- Email provider: enabled.
- Allow new users to sign up: ON.
- Confirm email: OFF only for the first controlled smoke test. Before inviting real students, configure custom SMTP and turn email confirmation back ON.
- Anonymous sign-ins: OFF.

In Storage, verify that `pbl-evidence` exists and is private.

## 4. Create a new Vercel project

1. Sign in to the Vercel account that will own the new deployment.
2. Import the new `stackveya-classroom` GitHub repository. If asked to connect GitHub, connect the same GitHub login that owns the repository.
3. Name the Vercel project `stackveya-classroom`.
4. Framework preset: Next.js. Root directory: `./` (the GitHub repository root must be the inner `launchpath-ai` project root).
5. Add these environment variables for Production and Preview:

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | New Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | New Supabase publishable key (`sb_publishable_...`) |
| `APP_URL` | New Vercel production origin, e.g. `https://stackveya-classroom.vercel.app` (Production only) |

`OPENAI_API_KEY` is optional and must be server-only (never `NEXT_PUBLIC_`). Do not add a Supabase secret/service-role key to the frontend environment.

6. Deploy. Copy the exact production domain Vercel assigns; if it differs from the example above, use the assigned domain for `APP_URL`.

## 5. Configure Supabase Auth URLs

In the new Supabase project → Authentication → URL Configuration:

- Site URL: the exact new Vercel production origin.
- Redirect URL: `https://<new-vercel-domain>/auth/callback`.
- Also allow the password recovery callback: `https://<new-vercel-domain>/auth/callback?next=%2Freset-password` (or a narrowly scoped wildcard supported by the Supabase UI).
- For local development, add `http://localhost:3000/auth/callback` and set local `APP_URL=http://localhost:3000`.

The auth actions now use `VERCEL_URL` as a deployment-specific fallback when `APP_URL` is not set, so Preview confirmation links return to the Preview deployment. Keep `APP_URL` set to the stable production origin in Production.

## 6. Authentication smoke test

With `Confirm email` temporarily OFF:

1. Open the new production `/sign-up` page in a private/incognito window.
2. Create a brand-new test learner account using an email address you control and a password of at least 8 characters.
3. The updated sign-up action redirects directly to `/dashboard` when Supabase returns an active session.
4. Confirm the new user appears in the new Supabase project's Authentication → Users.
5. Sign out, sign back in and confirm `/dashboard` opens.
6. Open Learning Path and a public learning resource while signed in.

If registration fails, the form now returns a specific safe Supabase error code, and the Vercel Runtime Logs record the error code/status (never the password or publishable key). Use that code to diagnose the issue instead of a generic message.

## 7. Prepare for real students

Before inviting students:

1. Configure custom SMTP (for example, Resend) in Supabase Authentication → SMTP Settings.
2. Verify the sender domain and test delivery to an ordinary external mailbox.
3. Turn Confirm email back ON.
4. Test sign-up, email confirmation, sign-in, forgot password and reset password using a disposable student account.
5. Complete the live classroom checks in `docs/SUPABASE_E2E_REPORT.md` and the lecturer acceptance checklist in `docs/RELEASE_HANDOVER.md`.

## 8. Retire old resources only after acceptance

Do not delete the previous Supabase project, GitHub repository or Vercel project until the new platform has passed registration, sign-in, learner resource access, PBL project creation, saved progress, lecturer assignment/submission and private evidence upload/download checks. Once accepted, remove old deployments and credentials deliberately; deleting the old Supabase project permanently deletes its users and data.
