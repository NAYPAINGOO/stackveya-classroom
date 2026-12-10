-- Stage 2: enforce relationships, make learner writes atomic and keep quiz keys private.
-- Apply after 0001_initial_schema.sql. Do not run this twice against existing production data.

-- A user-owned child must reference a parent owned by the SAME user.
alter table public.projects add constraint projects_id_owner_key unique (id, user_id);
alter table public.prompt_iterations add constraint prompt_iterations_id_owner_key unique (id, user_id);
alter table public.site_files add constraint site_files_id_owner_key unique (id, user_id);
alter table public.quizzes add constraint quizzes_lesson_unique unique (lesson_id);
alter table public.quiz_questions add constraint quiz_questions_position_unique unique (quiz_id, position);

create table public.site_templates (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (length(slug) between 2 and 80),
  title text not null check (length(title) between 2 and 120),
  description text not null default '',
  html text not null default '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>My site</title></head><body><h1>Hello!</h1></body></html>',
  css text not null default '',
  is_published boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.site_templates enable row level security;
create policy "published templates read" on public.site_templates for select to anon, authenticated
  using (is_published or public.has_role((select auth.uid()), 'admin'));
create policy "admin templates manage" on public.site_templates for all to authenticated
  using (public.has_role((select auth.uid()), 'admin'))
  with check (public.has_role((select auth.uid()), 'admin'));
grant select, insert, update, delete on public.site_templates to authenticated;
grant select on public.site_templates to anon;

-- Separate anonymous and authenticated publication policies. Anonymous visitors
-- must not need EXECUTE permission on the private role-checking function.
drop policy if exists "published modules read" on public.learning_modules;
create policy "anon published modules" on public.learning_modules for select to anon using (is_published);
create policy "auth published modules" on public.learning_modules for select to authenticated
  using (is_published or public.has_role((select auth.uid()), 'admin'));
drop policy if exists "published lessons read" on public.lessons;
create policy "anon published lessons" on public.lessons for select to anon
  using (is_published and exists (select 1 from public.learning_modules m where m.id = module_id and m.is_published));
create policy "auth published lessons" on public.lessons for select to authenticated
  using (public.has_role((select auth.uid()), 'admin') or (is_published and exists
    (select 1 from public.learning_modules m where m.id = module_id and m.is_published)));
drop policy if exists "published quizzes read" on public.quizzes;
create policy "anon published quizzes" on public.quizzes for select to anon using (is_published and exists
  (select 1 from public.lessons l where l.id = lesson_id and l.is_published));
create policy "auth published quizzes" on public.quizzes for select to authenticated
  using (is_published or public.has_role((select auth.uid()), 'admin'));
drop policy if exists "questions via published quiz" on public.quiz_questions;
create policy "anon published questions" on public.quiz_questions for select to anon using (exists
  (select 1 from public.quizzes q where q.id = quiz_id and q.is_published));
create policy "auth published questions" on public.quiz_questions for select to authenticated using (exists
  (select 1 from public.quizzes q where q.id = quiz_id and (q.is_published or public.has_role((select auth.uid()), 'admin'))));
drop policy if exists "published templates read" on public.site_templates;
create policy "anon published templates" on public.site_templates for select to anon using (is_published);
create policy "auth published templates" on public.site_templates for select to authenticated
  using (is_published or public.has_role((select auth.uid()), 'admin'));

alter table public.project_briefs add constraint briefs_project_owner_fk foreign key (project_id, user_id) references public.projects (id, user_id) on delete cascade;
alter table public.roadmap_steps add constraint roadmap_project_owner_fk foreign key (project_id, user_id) references public.projects (id, user_id) on delete cascade;
alter table public.lesson_progress add constraint lesson_progress_project_owner_fk foreign key (project_id, user_id) references public.projects (id, user_id) on delete cascade;
alter table public.prompt_iterations add constraint prompt_project_owner_fk foreign key (project_id, user_id) references public.projects (id, user_id) on delete cascade;
alter table public.site_files add constraint site_project_owner_fk foreign key (project_id, user_id) references public.projects (id, user_id) on delete cascade;
alter table public.deployment_checklists add constraint checklist_project_owner_fk foreign key (project_id, user_id) references public.projects (id, user_id) on delete cascade;
alter table public.deployment_records add constraint deployment_project_owner_fk foreign key (project_id, user_id) references public.projects (id, user_id) on delete cascade;
alter table public.ai_usage_events add constraint ai_usage_project_owner_fk foreign key (project_id, user_id) references public.projects (id, user_id) on delete set null (project_id);
alter table public.prompt_feedback add constraint feedback_iteration_owner_fk foreign key (iteration_id, user_id) references public.prompt_iterations (id, user_id) on delete cascade;
alter table public.site_file_versions add constraint versions_file_owner_fk foreign key (site_file_id, user_id) references public.site_files (id, user_id) on delete cascade;

-- Admins may manage curriculum and see aggregate operational counts, but may not
-- inspect learners' private project files, prompts, briefs or lesson reflections.
do $$ declare t text; begin
  foreach t in array array['projects','project_briefs','roadmap_steps','lesson_progress','quiz_attempts','prompt_iterations','prompt_feedback','site_files','site_file_versions','deployment_checklists','deployment_records'] loop
    execute format('drop policy if exists %I on public.%I', t || ' owner access', t);
    execute format('create policy %I on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t || ' owner access', t);
  end loop;
end $$;
drop policy if exists "AI usage own or admin" on public.ai_usage_events;
create policy "AI usage own" on public.ai_usage_events for select to authenticated using (user_id = (select auth.uid()));

-- The first 0001 policy would let any logged-in learner read correct_option.
-- PostgreSQL column grants prevent direct REST API access even if RLS allows rows.
revoke select on public.quiz_questions from public, anon, authenticated;
grant select (id, quiz_id, question, options, position) on public.quiz_questions to anon, authenticated;
-- Attempts are graded only by the server-side database function below.
revoke insert, update, delete on public.quiz_attempts from public, anon, authenticated;
-- Roadmap progression must go through an ownership-checked, ordered RPC.
revoke insert, update, delete on public.roadmap_steps from public, anon, authenticated;

create or replace function public.create_learner_project(
  p_name text, p_website_type text, p_brief jsonb, p_steps jsonb
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_user uuid := auth.uid();
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  if length(trim(p_name)) not between 2 and 100 or length(p_website_type) > 40
     or jsonb_typeof(p_brief) <> 'object' or pg_catalog.octet_length(p_brief::text) > 12000
     or jsonb_typeof(p_steps) <> 'array' or jsonb_array_length(p_steps) <> 7 then
    raise exception 'Invalid project data';
  end if;
  if exists (select 1 from jsonb_array_elements(p_steps) as step(value)
             where (step.value ->> 'stage') not in ('plan','prompt','design','build','test','deploy','reflect')) then
    raise exception 'Unknown roadmap stage';
  end if;
  insert into public.projects (user_id, name, website_type)
  values (v_user, trim(p_name), p_website_type) returning id into v_id;
  insert into public.project_briefs (project_id, user_id, version, brief, generation_source, approved_at)
  values (v_id, v_user, 1, p_brief, 'template', now());
  insert into public.roadmap_steps (project_id, user_id, stage, title, description, position, status)
  select v_id, v_user, value ->> 'stage', left(value ->> 'title', 180),
         left(value ->> 'description', 2000), ordinality::integer,
         case when ordinality = 1 then 'available' else 'locked' end
  from jsonb_array_elements(p_steps) with ordinality as s(value, ordinality);
  return v_id;
end;
$$;
revoke all on function public.create_learner_project(text,text,jsonb,jsonb) from public;
grant execute on function public.create_learner_project(text,text,jsonb,jsonb) to authenticated;

create or replace function public.complete_roadmap_step(p_project uuid, p_position integer)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid(); v_status text;
begin
  if v_user is null or p_position not between 1 and 7 then raise exception 'Invalid step'; end if;
  perform 1 from public.projects where id = p_project and user_id = v_user and status = 'active' for update;
  if not found then raise exception 'Project not found or archived'; end if;
  select status into v_status from public.roadmap_steps
    where project_id = p_project and user_id = v_user and position = p_position;
  if v_status is null or v_status = 'locked' then raise exception 'Complete previous stages first'; end if;
  if v_status = 'completed' then return; end if;
  if exists (select 1 from public.roadmap_steps where project_id = p_project
             and user_id = v_user and position < p_position and status <> 'completed') then
    raise exception 'Complete previous stages first';
  end if;
  update public.roadmap_steps set status = 'completed', completed_at = now()
    where project_id = p_project and position = p_position and user_id = v_user;
  update public.roadmap_steps set status = 'available'
    where project_id = p_project and position = p_position + 1 and user_id = v_user and status = 'locked';
  update public.projects set last_visited_step = coalesce(
    (select stage from public.roadmap_steps where project_id = p_project and position = p_position + 1),
    'reflect'), status = case when p_position = 7 then 'completed' else 'active' end, updated_at = now()
    where id = p_project and user_id = v_user;
end;
$$;
revoke all on function public.complete_roadmap_step(uuid,integer) from public;
grant execute on function public.complete_roadmap_step(uuid,integer) to authenticated;

create or replace function public.grade_quiz(p_quiz uuid, p_answers jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid(); v_score int; v_total int;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  if jsonb_typeof(p_answers) <> 'array' or jsonb_array_length(p_answers) > 30 then
    raise exception 'Invalid answers';
  end if;
  if not exists (select 1 from public.quizzes q join public.lessons l on q.lesson_id = l.id
                 join public.learning_modules m on m.id = l.module_id
                 where q.id = p_quiz and q.is_published and l.is_published and m.is_published) then
    raise exception 'Quiz is unavailable';
  end if;
  -- Answer indexes follow the displayed sort order, even when an admin uses
  -- nonconsecutive question positions (e.g. 1, 3, 5).
  with numbered as (
    select correct_option, row_number() over (order by position) - 1 as answer_index
    from public.quiz_questions where quiz_id = p_quiz
  )
  select count(*)::int,
         count(*) filter (where p_answers ->> (answer_index::int) = correct_option::text)::int
    into v_total, v_score from numbered;
  if v_total = 0 or jsonb_array_length(p_answers) <> v_total then raise exception 'Answer every question'; end if;
  insert into public.quiz_attempts (user_id, quiz_id, answers, score, total)
  values (v_user, p_quiz, p_answers, v_score, v_total);
  return jsonb_build_object('score', v_score, 'total', v_total);
end;
$$;
revoke all on function public.grade_quiz(uuid,jsonb) from public;
grant execute on function public.grade_quiz(uuid,jsonb) to authenticated;

create or replace function public.admin_statistics()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Not authorized'; end if;
  return jsonb_build_object(
    'users', (select count(*) from public.profiles),
    'projects', (select count(*) from public.projects),
    'completed_lessons', (select count(*) from public.lesson_progress where status = 'completed'),
    'ai_requests', (select count(*) from public.ai_usage_events)
  );
end;
$$;
revoke all on function public.admin_statistics() from public;
grant execute on function public.admin_statistics() to authenticated;

-- Audit curriculum mutations inside the same SQL transaction, including deletions.
create or replace function public.audit_curriculum_change()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if tg_op = 'DELETE' then v_id := old.id; else v_id := new.id; end if;
  insert into public.admin_audit_events (actor_user_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), tg_op, tg_table_name, v_id, jsonb_build_object('source', 'database_trigger'));
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;
do $$ declare t text; begin
  foreach t in array array['learning_modules','lessons','quizzes','quiz_questions','site_templates'] loop
    execute format('create trigger audit_%I after insert or update or delete on public.%I for each row execute function public.audit_curriculum_change()', t, t);
  end loop;
end $$;
