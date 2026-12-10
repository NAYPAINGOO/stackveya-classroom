-- StackVeya learning platform: ten-stage progress, PBL workspace milestones,
-- AI usage journal, AI learning assistant quota, and consent-based lecturer classes.
-- Apply AFTER 0004_launch_portfolio.sql. Review on a fresh Supabase project first.

------------------------------------------------------------------------------
-- 1. Roles: add "lecturer"
------------------------------------------------------------------------------
alter table public.user_roles drop constraint if exists user_roles_role_check;
alter table public.user_roles add constraint user_roles_role_check
  check (role in ('learner','lecturer','admin'));

------------------------------------------------------------------------------
-- 2. Ten-stage learning path progress (content lives in the app; slugs are validated there)
------------------------------------------------------------------------------
create table public.stage_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  stage_slug text not null check (stage_slug ~ '^[a-z0-9-]{3,60}$'),
  completed_items text[] not null default '{}' check (cardinality(completed_items) <= 40),
  quiz_score integer check (quiz_score >= 0),
  quiz_total integer check (quiz_total between 1 and 20),
  quiz_attempted_at timestamptz,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, stage_slug),
  constraint stage_quiz_valid check (quiz_score is null or (quiz_total is not null and quiz_score <= quiz_total))
);

------------------------------------------------------------------------------
-- 3. PBL workspace: sixteen milestones per project, plus repository link
------------------------------------------------------------------------------
alter table public.projects add column if not exists repository_url text
  check (repository_url is null or (repository_url ~ '^https://[^\s]+$' and char_length(repository_url) <= 300));

create table public.pbl_milestones (
  project_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  milestone_key text not null check (milestone_key in (
    'idea','objectives','users','requirements','stories','wireframes','stack','environment',
    'frontend','database','backend','api','integration','testing','deployment','documentation')),
  status text not null default 'not_started' check (status in ('not_started','in_progress','completed')),
  notes text not null default '' check (char_length(notes) <= 4000),
  evidence_links jsonb not null default '[]'::jsonb
    check (jsonb_typeof(evidence_links) = 'array' and jsonb_array_length(evidence_links) <= 10),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (project_id, milestone_key),
  constraint pbl_milestones_project_owner_fk foreign key (project_id, user_id)
    references public.projects (id, user_id) on delete cascade
);
create index pbl_milestones_user_idx on public.pbl_milestones(user_id);

------------------------------------------------------------------------------
-- 4. AI usage journal
------------------------------------------------------------------------------
create table public.ai_journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid,
  stage_number integer check (stage_number between 1 and 10),
  problem text not null check (char_length(problem) between 5 and 1500),
  tool text not null check (char_length(tool) between 2 and 80),
  prompt text not null check (char_length(prompt) between 5 and 4000),
  output_summary text not null check (char_length(output_summary) between 5 and 2500),
  understanding text not null check (char_length(understanding) between 5 and 2000),
  modifications text not null check (char_length(modifications) between 2 and 2000),
  testing text not null check (char_length(testing) between 2 and 2000),
  learning text not null check (char_length(learning) between 5 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ai_journal_project_owner_fk foreign key (project_id, user_id)
    references public.projects (id, user_id) on delete set null (project_id)
);
create index ai_journal_user_created_idx on public.ai_journal_entries(user_id, created_at desc);

------------------------------------------------------------------------------
-- 5. Lecturer classes (cohorts). Students opt in by entering a join code.
------------------------------------------------------------------------------
create table public.cohorts (
  id uuid primary key default gen_random_uuid(),
  lecturer_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 2 and 100),
  join_code text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))
    check (join_code ~ '^[A-Z0-9]{6,12}$'),
  is_open boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.cohort_members (
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (cohort_id, user_id)
);
create index cohort_members_user_idx on public.cohort_members(user_id);

create table public.milestone_feedback (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null,
  student_id uuid not null references auth.users(id) on delete cascade,
  lecturer_id uuid not null references auth.users(id) on delete cascade,
  milestone_key text not null,
  body text not null check (char_length(trim(body)) between 2 and 2000),
  created_at timestamptz not null default now(),
  constraint feedback_project_owner_fk foreign key (project_id, student_id)
    references public.projects (id, user_id) on delete cascade
);
create index milestone_feedback_project_idx on public.milestone_feedback(project_id, created_at desc);

-- Helper functions (SECURITY DEFINER avoids recursive RLS between cohorts and members).
create or replace function public.is_cohort_lecturer(p_cohort uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.cohorts c where c.id = p_cohort and c.lecturer_id = auth.uid())
    and public.has_role(auth.uid(), 'lecturer');
$$;
create or replace function public.is_cohort_member(p_cohort uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.cohort_members m where m.cohort_id = p_cohort and m.user_id = auth.uid());
$$;
create or replace function public.is_lecturer_of(p_student uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.has_role(auth.uid(), 'lecturer') and exists (
    select 1 from public.cohorts c join public.cohort_members m on m.cohort_id = c.id
    where c.lecturer_id = auth.uid() and m.user_id = p_student);
$$;
revoke all on function public.is_cohort_lecturer(uuid) from public;
revoke all on function public.is_cohort_member(uuid) from public;
revoke all on function public.is_lecturer_of(uuid) from public;
grant execute on function public.is_cohort_lecturer(uuid) to authenticated;
grant execute on function public.is_cohort_member(uuid) to authenticated;
grant execute on function public.is_lecturer_of(uuid) to authenticated;

-- Students join with a code; membership cannot be inserted directly.
create or replace function public.join_cohort(p_code text)
returns text language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid(); v_cohort public.cohorts%rowtype;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  select * into v_cohort from public.cohorts where join_code = upper(trim(p_code)) and is_open;
  if not found then raise exception 'Class code not found or closed'; end if;
  if v_cohort.lecturer_id = v_user then raise exception 'Lecturers cannot join their own class'; end if;
  insert into public.cohort_members (cohort_id, user_id) values (v_cohort.id, v_user)
    on conflict do nothing;
  return v_cohort.name;
end;
$$;
revoke all on function public.join_cohort(text) from public;
grant execute on function public.join_cohort(text) to authenticated;

-- Roster for a lecturer's own class: display name and email of students who joined.
create or replace function public.cohort_roster(p_cohort uuid)
returns table (user_id uuid, display_name text, email text, joined_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_cohort_lecturer(p_cohort) then raise exception 'Not authorized'; end if;
  return query
    select m.user_id, p.display_name, u.email::text, m.joined_at
    from public.cohort_members m
    join auth.users u on u.id = m.user_id
    left join public.profiles p on p.id = m.user_id
    where m.cohort_id = p_cohort
    order by coalesce(p.display_name, u.email::text);
end;
$$;
revoke all on function public.cohort_roster(uuid) from public;
grant execute on function public.cohort_roster(uuid) to authenticated;

------------------------------------------------------------------------------
-- 6. Row level security
------------------------------------------------------------------------------
alter table public.stage_progress enable row level security;
alter table public.pbl_milestones enable row level security;
alter table public.ai_journal_entries enable row level security;
alter table public.cohorts enable row level security;
alter table public.cohort_members enable row level security;
alter table public.milestone_feedback enable row level security;

-- Learner-owned data: full access to own rows only.
create policy "stage progress owner" on public.stage_progress for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "milestones owner" on public.pbl_milestones for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "journal owner" on public.ai_journal_entries for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Lecturers: READ-ONLY access to work of students who joined one of their classes.
create policy "stage progress lecturer read" on public.stage_progress for select to authenticated
  using (public.is_lecturer_of(user_id));
create policy "milestones lecturer read" on public.pbl_milestones for select to authenticated
  using (public.is_lecturer_of(user_id));
create policy "journal lecturer read" on public.ai_journal_entries for select to authenticated
  using (public.is_lecturer_of(user_id));
create policy "projects lecturer read" on public.projects for select to authenticated
  using (public.is_lecturer_of(user_id));
create policy "deployments lecturer read" on public.deployment_records for select to authenticated
  using (public.is_lecturer_of(user_id));

-- Classes
create policy "cohorts lecturer manage" on public.cohorts for all to authenticated
  using (lecturer_id = (select auth.uid()) and public.has_role((select auth.uid()), 'lecturer'))
  with check (lecturer_id = (select auth.uid()) and public.has_role((select auth.uid()), 'lecturer'));
create policy "cohorts member read" on public.cohorts for select to authenticated
  using (public.is_cohort_member(id));
create policy "members read own or lecturer" on public.cohort_members for select to authenticated
  using (user_id = (select auth.uid()) or public.is_cohort_lecturer(cohort_id));
create policy "members leave or lecturer remove" on public.cohort_members for delete to authenticated
  using (user_id = (select auth.uid()) or public.is_cohort_lecturer(cohort_id));

-- Feedback: lecturers write on their students' projects; students read feedback on their own work.
create policy "feedback read" on public.milestone_feedback for select to authenticated
  using (student_id = (select auth.uid()) or lecturer_id = (select auth.uid()));
create policy "feedback lecturer write" on public.milestone_feedback for insert to authenticated
  with check (lecturer_id = (select auth.uid()) and public.is_lecturer_of(student_id));
create policy "feedback lecturer delete" on public.milestone_feedback for delete to authenticated
  using (lecturer_id = (select auth.uid()));

-- Explicit privileges (do not rely on project-level defaults).
-- Supabase grants ALL on new tables by default, so revoke first and then grant precisely.
revoke all on public.stage_progress, public.pbl_milestones, public.ai_journal_entries,
  public.cohorts, public.cohort_members, public.milestone_feedback from public, anon, authenticated;
grant select, insert, update, delete on public.stage_progress, public.pbl_milestones, public.ai_journal_entries to authenticated;
grant select, delete on public.cohorts to authenticated;
-- Column grants: join codes are generated by the database and can never be chosen or changed by users.
grant insert (lecturer_id, name, is_open) on public.cohorts to authenticated;
grant update (name, is_open) on public.cohorts to authenticated;
grant select, delete on public.cohort_members to authenticated;
grant select, insert, delete on public.milestone_feedback to authenticated;

------------------------------------------------------------------------------
-- 7. Allow the AI Learning Assistant workflow in the existing metered quota
------------------------------------------------------------------------------
create or replace function public.reserve_ai_request(p_project uuid, p_workflow text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid(); v_id uuid; v_total integer;
begin
  if v_user is null or p_workflow not in ('prompt_critique','website_generation','code_explanation','brief_generation','roadmap_generation','learning_assistant') then
    raise exception 'Invalid AI request';
  end if;
  perform 1 from public.profiles where id = v_user for update;
  if not found then raise exception 'Profile not found'; end if;
  if not exists (select 1 from public.projects where id = p_project and user_id = v_user and status = 'active') then
    raise exception 'Project unavailable';
  end if;
  select count(*)::integer into v_total from public.ai_usage_events
  where user_id = v_user and created_at > now() - interval '24 hours';
  if v_total >= 10 then raise exception 'Daily AI allowance reached'; end if;
  insert into public.ai_usage_events(user_id,project_id,workflow,provider,status,model)
  values(v_user,p_project,p_workflow,'openai','reserved',null) returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.reserve_ai_request(uuid,text) from public;
grant execute on function public.reserve_ai_request(uuid,text) to authenticated;

------------------------------------------------------------------------------
-- 8. Admins grant or revoke the lecturer role by email (audited)
------------------------------------------------------------------------------
create or replace function public.admin_set_lecturer(p_email text, p_grant boolean)
returns text language plpgsql security definer set search_path = '' as $$
declare v_target uuid;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Not authorized'; end if;
  select id into v_target from auth.users where lower(email) = lower(trim(p_email));
  if v_target is null then raise exception 'No account with that email'; end if;
  if p_grant then
    insert into public.user_roles (user_id, role) values (v_target, 'lecturer') on conflict do nothing;
  else
    delete from public.user_roles where user_id = v_target and role = 'lecturer';
  end if;
  insert into public.admin_audit_events (actor_user_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), case when p_grant then 'GRANT_LECTURER' else 'REVOKE_LECTURER' end, 'user_roles', v_target, '{}'::jsonb);
  return case when p_grant then 'granted' else 'revoked' end;
end;
$$;
revoke all on function public.admin_set_lecturer(text, boolean) from public;
grant execute on function public.admin_set_lecturer(text, boolean) to authenticated;
