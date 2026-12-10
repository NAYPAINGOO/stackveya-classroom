# Connect StackVeya to Supabase

These instructions apply to a **new, empty Supabase project**. Never paste secrets into a chat or commit them to Git.

## 1. Create a project

1. Open [Supabase](https://supabase.com/dashboard) and create a new project.
2. Locate its **Project URL** and **publishable key** in the project's API settings.
3. In the StackVeya project folder, copy `.env.example` to `.env.local`.
4. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to the corresponding values.
5. Do **not** use a service-role key or secret key in these public environment variables.

## 2. Apply schema and content

There are two procedures. **Choose the one that matches your database.** Never rerun a migration that has already been applied.

### 2A. Fresh (empty) Supabase project

In the SQL Editor, run each file once, in this order:

1. `supabase/migrations/0001_initial_schema.sql` — initial tables, RLS and profile trigger.
2. `supabase/migrations/0002_learning_workflows.sql` — ownership constraints, safe quiz grading, admin stats and trusted template controls.
3. `supabase/migrations/0003_ai_codelab.sql` — atomic prompt and file revisions, protected AI usage reservation, quota limits.
4. `supabase/migrations/0004_launch_portfolio.sql` — test/deployment checklists, published URL history and portfolio reflections.
5. `supabase/migrations/0005_learning_platform.sql` — ten-stage progress, PBL milestones, AI Usage Journal, lecturer role, classes, milestone feedback, `learning_assistant` AI workflow.
6. `supabase/migrations/0006_classroom_workflows.sql` — assignments and submissions, the private `pbl-evidence` Storage bucket and its policies, evidence file metadata, technology-stack decisions, three extra PBL milestones, onboarding project-type fields, video reports and lesson completion.
7. `supabase/seed/seed.sql` — seven modules, 14 lessons, seven quizzes and one starter template (idempotent).

### 2B. Existing project (upgrade)

1. **Back up first** (Supabase dashboard → Database → Backups, or `pg_dump`).
2. Find out which migrations are already applied. In the SQL Editor run:
   ```sql
   select
     to_regclass('public.site_files')          is not null as has_0003,
     to_regclass('public.project_reflections') is not null as has_0004,
     to_regclass('public.stage_progress')      is not null as has_0005,
     to_regclass('public.assignments')         is not null as has_0006;
   ```
3. Apply **only** the migrations after the last `true`, in order. For a database already on 0005, apply only `0006_classroom_workflows.sql`.
4. Do not rerun `seed.sql` unless you want its published content refreshed (it is written to be idempotent, but review it first).
5. 0006 is forward-only and additive: it adds columns and tables, widens the milestone-key check, and creates the Storage bucket with `on conflict … do update` so it is safe if the bucket already exists. It does not delete or rewrite existing rows.

### What was verified, and what was not

* Verified (9 December 2026): migrations 0001–0006 and the seed apply cleanly, in order, to PostgreSQL 16 with a local stub of Supabase's `auth` and `storage` schemas (`supabase/tests/00_local_auth_stub.sql`). The permission suite `supabase/tests/0006_classroom_scenarios.sql` passes 51/51 and the 0005 scenarios behave as expected. Run it yourself with `npm run test:db` against a throwaway PostgreSQL server; CI runs it in a PostgreSQL 16 container.
* **Not verified:** application against a real Supabase project (Auth emails, the hosted Storage API, signed URLs, the Data API). Treat live behaviour as unverified until you complete section 7 with real test accounts.

## 3. Set up Auth URLs

In Supabase Authentication settings, configure the development Site URL as `http://localhost:3000` and allow `http://localhost:3000/auth/callback` and the callback with `next=/reset-password` (or a trusted callback wildcard) in the redirect URL list. In your local `.env.local`, set `APP_URL=http://localhost:3000`. For production set `APP_URL` to the exact HTTPS origin and add the deployed callback URLs in Supabase. Confirm email-verification settings and mail-delivery behavior before enrolling users.

## 4. Test the first learner

1. Run `npm install` and `npm run dev`.
2. Visit `/sign-up` and create a real learner account.
3. Confirm email if your Supabase Auth settings require it.
4. Sign in, complete onboarding and create a portfolio project.
5. Refresh and sign out/in; confirm project name, roadmap and profile persist.
6. Open a lesson, save a reflection, take its quiz and check that scores persist.
7. In the project workspace, open Prompt Coach. Submit a rule-based prompt review and confirm the history persists after refresh.
8. Open Code Lab, generate a deterministic website, edit/save a file, restore an older revision and download/unzip the ZIP. The resulting `index.html` should open as a static website.
9. Open Website Test Studio; save a test note and checkbox, refresh and confirm it remains. Open Deployment Studio; save a test HTTPS link (clearly labeled as self-reported) and confirm history.
10. Open Portfolio Builder; save six substantial reflection fields, download the Markdown case study and check it contains only your own text and real checklist counts.
11. Test **Forgot your password?**, email delivery, callback session exchange and successful password update using an account made for testing.

Optional live OpenAI workflow: place `OPENAI_API_KEY` (and optionally `OPENAI_MODEL`) **only** in the server environment, then test prompt critique, generation, explanation and the 10-requests-per-24-hours quota with disposable test accounts. These requests can incur provider charges.

## 5. Assign an administrator securely

An admin must be assigned by someone authorized to use the SQL Editor. After signing up with the intended email, run the following SQL in the trusted editor, replacing the placeholder email:

```sql
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where email = 'ADMIN_EMAIL_HERE'
on conflict (user_id, role) do nothing;
```

Do not put this admin assignment into sign-up code, allow users to self-select the admin role or expose it through a public endpoint. Sign in as the admin and open `/admin`. Verify a normal learner cannot access this route.

## 6. Verify security before releasing

Use **two separate learner accounts** and one admin account:

- Learner A creates a project and brief. Learner B must not be able to read, modify, or delete them by ID or by using the Supabase Data API.
- Learner B must not be able to insert a brief, roadmap or site file that references Learner A's project ID.
- Unauthenticated users may only view published curriculum and templates.
- Logged-in learners must not be able to select `correct_option` or `explanation` from `quiz_questions`.
- Logged-in learners must not be able to insert forged scores into `quiz_attempts`.
- Quiz scoring should work through the `grade_quiz` RPC, and submitted attempts should belong to the authenticated user.
- A normal learner must not be able to set an admin role, publish lessons or invoke `admin_statistics` successfully.
- Admin content changes should create entries in `admin_audit_events`.
- Learner B cannot read Learner A's prompt history, site files or their revisions, nor invoke the protected write RPCs using A's project UUID.
- Only server actions can write prompt feedback, website revisions and usage events; the authenticated direct-table write grants are revoked by migration `0003`.
- Ten successful or failed AI reservations within 24 hours should block an eleventh one for that user, including concurrent attempts.
- Learner B cannot read, write or export Learner A's deployment checklist, URL records or portfolio reflection, even when they know A's project UUID.
- The three Stage 4 SQL write RPCs must reject unknown checklist keys, archived or foreign projects, invalid URLs and excessively long text.

These are **required manual/integration checks**, not a claim that those tests have passed.

## 7. Classroom workflows (migration 0006) — live checks

Use one admin, two lecturers (L1, L2) and two students (S1, S2). The database rules behind each check are covered by the local policy suite; these steps confirm the hosted services behave the same.

1. **Storage bucket:** Dashboard → Storage shows a **private** bucket named `pbl-evidence`. Do not make it public.
2. L1 creates a class; S1 and S2 join with the code. L1 publishes an assignment to the whole class.
3. S1 saves a draft, uploads a small PDF (watch the "Checking → Uploading → Verifying" steps) and a `.exe` (must be rejected), adds a link, and submits.
4. L1 opens the submission and downloads the PDF. The browser receives a short-lived signed URL (expires after 60 seconds).
5. S2 cannot see S1's submission or open the download link `/api/evidence/<id>` (404).
6. L2 cannot open L1's class or assignment URLs (404).
7. L1 returns the work; S1 sees feedback and resubmits (attempt 2).
8. S1 attaches a file to a PBL milestone and submits a stack decision; L1 approves it from the student review page.
9. As admin, open `/api/health?deep=1`: every table and `storage:pbl-evidence` should report `ok`.

The full numbered list of 22 live journeys, with which ones are automated by `e2e/classroom.spec.ts`, is in `docs/SUPABASE_E2E_REPORT.md`. Record outcomes there before inviting real students.



## 8. Lecturer accounts (migration 0005)

An admin can grant the lecturer role from **Admin console → Lecturer accounts**, or in the SQL editor:

```sql
insert into public.user_roles (user_id, role)
select id, 'lecturer' from auth.users where email = 'lecturer@example.edu'
on conflict do nothing;
```

Lecturers open **My classes**, create a class and share the join code. Students join from their dashboard. Lecturers get read-only access to joined students' projects, PBL milestones, evidence links, Learning Path progress, self-check scores, deployment links and AI journal entries, and can post milestone feedback. Access ends when the student leaves or is removed.

The permission rules were tested on PostgreSQL 16 with a stubbed `auth` schema: see `supabase/tests/0005_rls_scenarios.sql` (run it after `00_local_auth_stub.sql` and all migrations on a throwaway local database, never on production).
