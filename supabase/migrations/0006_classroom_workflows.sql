-- StackVeya 0006: classroom workflows.
-- Lecturer assignments and student submissions, private evidence file storage,
-- technology-stack decisions, three additional PBL milestones, onboarding
-- project-type fields, video problem reports and lesson completion.
-- Forward-only. Apply AFTER 0005_learning_platform.sql. Does not modify or delete existing rows.

------------------------------------------------------------------------------
-- 1. Onboarding: project type questions (existing columns are kept)
------------------------------------------------------------------------------
alter table public.profiles
  add column if not exists website_type text check (website_type is null or website_type in (
    'portfolio','business','booking','ecommerce','inventory','student_management','lms','event_registration','food_ordering','ai_powered','other')),
  add column if not exists website_problem text check (website_problem is null or char_length(website_problem) <= 600),
  add column if not exists website_features text check (website_features is null or char_length(website_features) <= 1000);

------------------------------------------------------------------------------
-- 2. PBL milestones: add use cases/user flow, repository/README and API testing
--    (existing keys and rows are unchanged)
------------------------------------------------------------------------------
alter table public.pbl_milestones drop constraint if exists pbl_milestones_milestone_key_check;
alter table public.pbl_milestones add constraint pbl_milestones_milestone_key_check check (milestone_key in (
  'idea','objectives','users','requirements','stories','flows','wireframes','stack','environment','repository',
  'frontend','database','backend','api','integration','api_testing','testing','deployment','documentation'));

------------------------------------------------------------------------------
-- 3. Technology-stack decision per project (lecturer may approve an alternative)
------------------------------------------------------------------------------
create table public.project_stacks (
  project_id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  choices jsonb not null default '{}'::jsonb check (jsonb_typeof(choices) = 'object'),
  reasons jsonb not null default '{}'::jsonb check (jsonb_typeof(reasons) = 'object'),
  status text not null default 'draft' check (status in ('draft','submitted','approved','changes_requested')),
  lecturer_comment text not null default '' check (char_length(lecturer_comment) <= 2000),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint project_stacks_owner_fk foreign key (project_id, user_id) references public.projects(id, user_id) on delete cascade
);

------------------------------------------------------------------------------
-- 4. Assignments and submissions
------------------------------------------------------------------------------
create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  lecturer_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 3 and 150),
  instructions text not null check (char_length(trim(instructions)) between 10 and 6000),
  learning_outcome text not null default '' check (char_length(learning_outcome) <= 1000),
  required_evidence text not null default '' check (char_length(required_evidence) <= 2000),
  rubric text not null default '' check (char_length(rubric) <= 4000),
  stage_number integer check (stage_number between 1 and 10),
  milestone_key text check (milestone_key is null or milestone_key in (
    'idea','objectives','users','requirements','stories','flows','wireframes','stack','environment','repository',
    'frontend','database','backend','api','integration','api_testing','testing','deployment','documentation')),
  due_at timestamptz,
  audience text not null default 'class' check (audience in ('class','selected')),
  status text not null default 'draft' check (status in ('draft','published','closed','archived')),
  grading_enabled boolean not null default false,
  allow_files boolean not null default true,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index assignments_cohort_idx on public.assignments(cohort_id, status);

create table public.assignment_targets (
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (assignment_id, user_id)
);
create index assignment_targets_user_idx on public.assignment_targets(user_id);

create table public.assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'draft' check (status in ('draft','submitted','returned','accepted')),
  response_text text not null default '' check (char_length(response_text) <= 8000),
  links jsonb not null default '[]'::jsonb check (jsonb_typeof(links) = 'array' and jsonb_array_length(links) <= 10),
  attempt integer not null default 1 check (attempt between 1 and 50),
  submitted_at timestamptz,
  feedback text not null default '' check (char_length(feedback) <= 4000),
  grade text check (grade is null or char_length(grade) <= 40),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (assignment_id, student_id)
);
create index submissions_student_idx on public.assignment_submissions(student_id);

------------------------------------------------------------------------------
-- 5. Evidence files (metadata). Objects live in the private "pbl-evidence" bucket.
--    Paths: a/<assignment_id>/<student_id>/<uuid>/<safe-name>  (assignment submissions)
--           m/<project_id>/<student_id>/<uuid>/<safe-name>     (PBL milestone evidence)
------------------------------------------------------------------------------
create table public.evidence_files (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  submission_id uuid references public.assignment_submissions(id) on delete cascade,
  project_id uuid,
  milestone_key text,
  storage_path text not null unique check (storage_path ~ '^(a|m)/[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}/[A-Za-z0-9._-]{1,120}$'),
  original_name text not null check (char_length(original_name) between 1 and 255),
  mime_type text not null check (char_length(mime_type) <= 120),
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 26214400),
  created_at timestamptz not null default now(),
  constraint evidence_target check ((submission_id is not null and project_id is null and milestone_key is null)
    or (submission_id is null and project_id is not null and milestone_key is not null)),
  constraint evidence_project_owner_fk foreign key (project_id, owner_id) references public.projects(id, user_id) on delete cascade
);
create index evidence_files_submission_idx on public.evidence_files(submission_id);
create index evidence_files_project_idx on public.evidence_files(project_id, milestone_key);

------------------------------------------------------------------------------
-- 6. Video reports and lesson completion
------------------------------------------------------------------------------
create table public.video_reports (
  id uuid primary key default gen_random_uuid(),
  video_id text not null check (video_id ~ '^[a-z0-9-]{3,80}$'),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (reason in ('unavailable','embed_blocked','outdated','wrong_content','other')),
  details text not null default '' check (char_length(details) <= 500),
  status text not null default 'open' check (status in ('open','resolved')),
  resolved_by uuid references auth.users(id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.video_lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_slug text not null check (lesson_slug ~ '^[a-z0-9-]{3,80}$'),
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_slug)
);

------------------------------------------------------------------------------
-- 7. Helper functions (SECURITY DEFINER, fixed search_path)
------------------------------------------------------------------------------
create or replace function public.is_assignment_lecturer(p_assignment uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.has_role(auth.uid(), 'lecturer') and exists (
    select 1 from public.assignments a join public.cohorts c on c.id = a.cohort_id
    where a.id = p_assignment and a.lecturer_id = auth.uid() and c.lecturer_id = auth.uid());
$$;

-- A student can see a published/closed assignment of a class they belong to, if it targets them.
create or replace function public.can_view_assignment(p_assignment uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.assignments a
    join public.cohort_members m on m.cohort_id = a.cohort_id and m.user_id = auth.uid()
    where a.id = p_assignment and a.status in ('published','closed')
      and (a.audience = 'class' or exists (select 1 from public.assignment_targets t where t.assignment_id = a.id and t.user_id = auth.uid())));
$$;

create or replace function public.can_submit_assignment(p_assignment uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.can_view_assignment(p_assignment)
    and exists (select 1 from public.assignments a where a.id = p_assignment and a.status = 'published');
$$;

-- Storage access for evidence objects. Parses the path defensively (no uuid cast errors).
create or replace function public.evidence_object_access(p_name text, p_action text)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare
  parts text[] := string_to_array(p_name, '/');
  v_kind text; v_parent uuid; v_owner uuid; v_uid uuid := auth.uid();
begin
  if v_uid is null or p_name !~ '^(a|m)/[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}/[A-Za-z0-9._-]{1,120}$' then return false; end if;
  v_kind := parts[1]; v_parent := parts[2]::uuid; v_owner := parts[3]::uuid;
  if p_action in ('insert','delete') then
    if v_owner <> v_uid then return false; end if;
    if v_kind = 'a' then
      return public.can_submit_assignment(v_parent) and exists (
        select 1 from public.assignment_submissions s where s.assignment_id = v_parent and s.student_id = v_uid and s.status in ('draft','returned'));
    else
      return exists (select 1 from public.projects p where p.id = v_parent and p.user_id = v_uid);
    end if;
  elsif p_action = 'select' then
    if v_owner = v_uid then return true; end if;
    if v_kind = 'a' then
      return public.is_assignment_lecturer(v_parent) and exists (
        select 1 from public.assignment_submissions s where s.assignment_id = v_parent and s.student_id = v_owner and s.status <> 'draft');
    else
      return public.is_lecturer_of(v_owner);
    end if;
  end if;
  return false;
end;
$$;

-- Lecturer review of a submission (students cannot write feedback, grade or review status).
create or replace function public.review_submission(p_submission uuid, p_status text, p_feedback text, p_grade text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_sub public.assignment_submissions%rowtype; v_grading boolean;
begin
  select * into v_sub from public.assignment_submissions where id = p_submission for update;
  if not found or not public.is_assignment_lecturer(v_sub.assignment_id) then raise exception 'Not authorized'; end if;
  if v_sub.status = 'draft' then raise exception 'Draft submissions cannot be reviewed'; end if;
  if p_status not in ('returned','accepted','submitted') then raise exception 'Invalid status'; end if;
  if char_length(coalesce(p_feedback,'')) > 4000 or char_length(coalesce(p_grade,'')) > 40 then raise exception 'Too long'; end if;
  select grading_enabled into v_grading from public.assignments where id = v_sub.assignment_id;
  update public.assignment_submissions set status = p_status, feedback = coalesce(p_feedback,''),
    grade = case when v_grading then nullif(trim(coalesce(p_grade,'')),'') else null end,
    reviewed_by = auth.uid(), reviewed_at = now(), updated_at = now()
  where id = p_submission;
end;
$$;

-- Lecturer review of a student's technology-stack decision.
create or replace function public.review_project_stack(p_project uuid, p_approve boolean, p_comment text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_owner uuid;
begin
  select user_id into v_owner from public.project_stacks where project_id = p_project and status = 'submitted' for update;
  if v_owner is null or not public.is_lecturer_of(v_owner) then raise exception 'Not authorized or not submitted'; end if;
  update public.project_stacks set status = case when p_approve then 'approved' else 'changes_requested' end,
    lecturer_comment = left(coalesce(p_comment,''), 2000), reviewed_by = auth.uid(), reviewed_at = now(), updated_at = now()
  where project_id = p_project;
end;
$$;

do $$ declare f text; begin
  foreach f in array array['is_assignment_lecturer(uuid)','can_view_assignment(uuid)','can_submit_assignment(uuid)',
    'evidence_object_access(text,text)','review_submission(uuid,text,text,text)','review_project_stack(uuid,boolean,text)'] loop
    execute format('revoke all on function public.%s from public', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

------------------------------------------------------------------------------
-- 8. Row level security
------------------------------------------------------------------------------
alter table public.project_stacks enable row level security;
alter table public.assignments enable row level security;
alter table public.assignment_targets enable row level security;
alter table public.assignment_submissions enable row level security;
alter table public.evidence_files enable row level security;
alter table public.video_reports enable row level security;
alter table public.video_lesson_progress enable row level security;

-- Stack decisions: owner edits drafts; only the review function can approve.
create policy "stack owner read" on public.project_stacks for select to authenticated using (user_id = (select auth.uid()));
create policy "stack owner insert" on public.project_stacks for insert to authenticated
  with check (user_id = (select auth.uid()) and status in ('draft','submitted') and reviewed_by is null and lecturer_comment = '');
create policy "stack owner update" on public.project_stacks for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and status in ('draft','submitted') and reviewed_by is null);
create policy "stack lecturer read" on public.project_stacks for select to authenticated using (public.is_lecturer_of(user_id));

-- Assignments
create policy "assignments lecturer manage" on public.assignments for all to authenticated
  using (lecturer_id = (select auth.uid()) and public.is_cohort_lecturer(cohort_id))
  with check (lecturer_id = (select auth.uid()) and public.is_cohort_lecturer(cohort_id));
create policy "assignments student read" on public.assignments for select to authenticated using (public.can_view_assignment(id));

create policy "targets lecturer manage" on public.assignment_targets for all to authenticated
  using (public.is_assignment_lecturer(assignment_id))
  with check (public.is_assignment_lecturer(assignment_id) and exists (
    select 1 from public.assignments a join public.cohort_members m on m.cohort_id = a.cohort_id
    where a.id = assignment_id and m.user_id = assignment_targets.user_id));
create policy "targets student read own" on public.assignment_targets for select to authenticated using (user_id = (select auth.uid()));

-- Submissions: students write their own drafts/resubmissions; lecturers read non-drafts of their assignments.
create policy "submissions student read" on public.assignment_submissions for select to authenticated using (student_id = (select auth.uid()));
create policy "submissions student insert" on public.assignment_submissions for insert to authenticated
  with check (student_id = (select auth.uid()) and public.can_submit_assignment(assignment_id)
    and status in ('draft','submitted') and feedback = '' and grade is null and reviewed_by is null);
create policy "submissions student update" on public.assignment_submissions for update to authenticated
  using (student_id = (select auth.uid()) and status in ('draft','returned') and public.can_submit_assignment(assignment_id))
  with check (student_id = (select auth.uid()) and status in ('draft','submitted'));
create policy "submissions lecturer read" on public.assignment_submissions for select to authenticated
  using (status <> 'draft' and public.is_assignment_lecturer(assignment_id));

-- Evidence metadata
create policy "evidence owner read" on public.evidence_files for select to authenticated using (owner_id = (select auth.uid()));
create policy "evidence owner insert" on public.evidence_files for insert to authenticated
  with check (owner_id = (select auth.uid()) and public.evidence_object_access(storage_path, 'insert')
    and (submission_id is null or exists (select 1 from public.assignment_submissions s where s.id = submission_id and s.student_id = (select auth.uid())
         and storage_path like 'a/' || s.assignment_id::text || '/%'))
    and (project_id is null or storage_path like 'm/' || project_id::text || '/%'));
create policy "evidence owner delete" on public.evidence_files for delete to authenticated
  using (owner_id = (select auth.uid()) and public.evidence_object_access(storage_path, 'delete'));
create policy "evidence lecturer read" on public.evidence_files for select to authenticated
  using (public.evidence_object_access(storage_path, 'select'));

-- Video reports: reporters see their own; admins review all.
create policy "video reports insert own" on public.video_reports for insert to authenticated
  with check (reporter_id = (select auth.uid()) and status = 'open' and resolved_by is null);
create policy "video reports read" on public.video_reports for select to authenticated
  using (reporter_id = (select auth.uid()) or public.has_role((select auth.uid()), 'admin'));
create policy "video reports admin update" on public.video_reports for update to authenticated
  using (public.has_role((select auth.uid()), 'admin')) with check (public.has_role((select auth.uid()), 'admin'));
create policy "lesson progress owner" on public.video_lesson_progress for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Privileges: revoke Supabase defaults, then grant precisely.
revoke all on public.project_stacks, public.assignments, public.assignment_targets, public.assignment_submissions,
  public.evidence_files, public.video_reports, public.video_lesson_progress from public, anon, authenticated;
grant select, insert, update on public.project_stacks to authenticated;
grant select, insert, update, delete on public.assignments to authenticated;
grant select, insert, delete on public.assignment_targets to authenticated;
grant select on public.assignment_submissions to authenticated;
grant insert (assignment_id, student_id, status, response_text, links, attempt, submitted_at, updated_at) on public.assignment_submissions to authenticated;
grant update (status, response_text, links, attempt, submitted_at, updated_at) on public.assignment_submissions to authenticated;
grant select, insert, delete on public.evidence_files to authenticated;
grant select, insert on public.video_reports to authenticated;
grant update (status, resolved_by, resolved_at) on public.video_reports to authenticated;
grant select, insert, update, delete on public.video_lesson_progress to authenticated;

------------------------------------------------------------------------------
-- 9. Private storage bucket and object policies (Supabase Storage)
------------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pbl-evidence', 'pbl-evidence', false, 26214400, array[
  'application/pdf','image/png','image/jpeg','text/plain','text/markdown','text/csv','application/zip','application/x-zip-compressed',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "pbl evidence insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'pbl-evidence' and public.evidence_object_access(name, 'insert'));
create policy "pbl evidence select" on storage.objects for select to authenticated
  using (bucket_id = 'pbl-evidence' and public.evidence_object_access(name, 'select'));
create policy "pbl evidence delete" on storage.objects for delete to authenticated
  using (bucket_id = 'pbl-evidence' and public.evidence_object_access(name, 'delete'));
-- No UPDATE policy: files are never overwritten. "Replace" = delete + upload.
