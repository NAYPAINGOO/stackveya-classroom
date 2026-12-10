# Database design

`0001_initial_schema.sql` creates 19 tables covering user profiles, trusted roles, projects, brief versions, roadmap steps, modules and lessons, lesson progress, quizzes and attempts, prompts and feedback, generated files and versions, deployment records, AI usage and admin audit events.

`0002_learning_workflows.sql` adds a 20th table (`site_templates`), composite ownership foreign keys, safe project and roadmap RPC functions, privileged quiz grading and aggregate admin counts. It also restricts direct access to quiz answer keys and blocks forged quiz-attempt writes.

`0003_ai_codelab.sql` adds `generation_source` and revision `source` metadata, revokes client-direct writes to prompt/file/usage tables, and defines five authenticated SECURITY DEFINER RPCs:

- `record_prompt_review` — locks the owned project, increments prompt version and saves score/feedback atomically.
- `write_site_files` — writes or explicitly replaces HTML/CSS files and appends both revision records atomically.
- `save_site_file` — appends a new manual revision while updating the current file content.
- `reserve_ai_request` — locks the profile row, verifies the owned project, caps reservations at 10 per rolling 24 hours, and inserts the reserved event.
- `finish_ai_request` — finalizes a reserved event with safe, bounded usage metadata.

`0004_launch_portfolio.sql` adds a 21st table, `project_reflections`, with an ownership-enforced composite foreign key and private read policy. It creates an index for deployment history and revokes direct client mutations on `deployment_checklists`, `deployment_records` and `project_reflections`. Three authenticated SECURITY DEFINER functions verify project ownership and transactional writes:

- `upsert_launch_checklist` — save one allowlisted test/deployment checklist item and optional note.
- `record_launch_deployment` — save a self-reported HTTPS URL and the hosting provider as an append-only deployment record.
- `save_project_reflection` — upsert six validated reflection fields, one record per owned project.

All learner-owned rows have `user_id` and RLS ownership checks. Related rows cannot reference a project, prompt iteration or site file owned by another learner. Anonymous visitors can read only published curriculum/template content; curriculum writes require a trusted admin. Admin roles cannot be changed through client profile updates.

Apply `0001` to `0006` in order (see `docs/SETUP_SUPABASE.md` for fresh vs existing databases), then the idempotent `supabase/seed/seed.sql` file. Do not rerun migrations blindly on a populated database. No live database migration or RLS test has been run in this environment. See `SETUP_SUPABASE.md`.


## 0005 — learning platform

`stage_progress`, `pbl_milestones`, `ai_journal_entries`, `cohorts`, `cohort_members`, `milestone_feedback`; `projects.repository_url`; `lecturer` role; helper functions `is_cohort_lecturer`, `is_cohort_member`, `is_lecturer_of`, `join_cohort`, `cohort_roster`, `admin_set_lecturer`. Lecturers get read-only access to a student's work only after the student joins their class.

## 0006 — classroom workflows

| Table / object | Purpose | Who can write | Who can read |
|---|---|---|---|
| `profiles` (+ `website_type`, `website_problem`, `website_features`) | Onboarding answers | Owner | Owner |
| `pbl_milestones` key check | Adds `flows`, `repository`, `api_testing` (19 keys) | — | — |
| `project_stacks` | Technology-stack decision | Owner (draft/submitted only); lecturer via `review_project_stack()` | Owner, class lecturer |
| `assignments` | Lecturer activities linked to a stage/milestone | Owning lecturer of the class | Owning lecturer; targeted class members when published/closed |
| `assignment_targets` | "Selected students" audience | Owning lecturer (members only) | Lecturer; the targeted student |
| `assignment_submissions` | Student work: text, links, status, attempt | Student (column grants: content/status only, while draft/returned and the assignment is published); lecturer via `review_submission()` for feedback/grade/status | Student; owning lecturer (never drafts) |
| `evidence_files` | Metadata for uploaded files | Owner, while the submission is editable / on own project | Owner; owning lecturer (submitted work) or class lecturer (milestone files) |
| `storage.objects` in bucket `pbl-evidence` | The files (private bucket, 25 MB hard cap, allowed MIME list) | Policies via `evidence_object_access()`; no UPDATE policy (no overwrite) | Same as `evidence_files`; downloads via 60-second signed URLs |
| `video_reports` | Broken/outdated video reports | Signed-in reporter | Reporter; admins (resolve) |
| `video_lesson_progress` | Learner-declared lesson completion | Owner | Owner |

Admin and lecturer permissions are deliberately separate: the admin role alone grants no access to assignments, submissions or evidence. All new tables have Supabase's default grants revoked before precise grants are applied.
