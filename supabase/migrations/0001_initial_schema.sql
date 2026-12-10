-- LaunchPath AI initial schema. Apply to a fresh Supabase project.
create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  experience_level text check (experience_level in ('beginner','some_experience','intermediate')),
  website_purpose text,
  target_audience text,
  learning_preference text,
  available_minutes_per_week integer check (available_minutes_per_week between 15 and 10080),
  theme_preference text not null default 'system' check (theme_preference in ('light','dark','system')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('learner','admin')),
  assigned_at timestamptz not null default now(),
  primary key (user_id, role)
);

create or replace function public.has_role(_user_id uuid, _role text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role);
$$;
revoke all on function public.has_role(uuid,text) from public;
grant execute on function public.has_role(uuid,text) to authenticated;

create table public.projects (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100), website_type text not null,
  status text not null default 'active' check (status in ('active','archived','completed')),
  last_visited_step text not null default 'plan', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index projects_user_updated_idx on public.projects(user_id, updated_at desc);

create table public.project_briefs (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade, version integer not null,
  brief jsonb not null, generation_source text not null default 'template' check (generation_source in ('template','ai','manual')),
  approved_at timestamptz, created_at timestamptz not null default now(), unique(project_id, version)
);
create table public.roadmap_steps (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade, stage text not null,
  title text not null, description text not null, position integer not null, status text not null default 'locked' check (status in ('locked','available','in_progress','completed')),
  completed_at timestamptz, created_at timestamptz not null default now(), unique(project_id, position)
);

create table public.learning_modules (
  id uuid primary key default gen_random_uuid(), slug text unique not null, title text not null,
  description text not null default '', position integer not null, is_published boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.lessons (
  id uuid primary key default gen_random_uuid(), module_id uuid not null references public.learning_modules(id) on delete cascade,
  slug text unique not null, title text not null, summary text not null, content jsonb not null default '{}'::jsonb,
  position integer not null, is_published boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.lesson_progress (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade, project_id uuid references public.projects(id) on delete cascade,
  status text not null default 'not_started' check (status in ('not_started','in_progress','completed')),
  reflection text, started_at timestamptz, completed_at timestamptz, updated_at timestamptz not null default now(), unique(user_id, lesson_id, project_id)
);

create table public.quizzes (
  id uuid primary key default gen_random_uuid(), lesson_id uuid not null references public.lessons(id) on delete cascade,
  title text not null, is_published boolean not null default false
);
create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(), quiz_id uuid not null references public.quizzes(id) on delete cascade,
  question text not null, options jsonb not null, correct_option integer not null, explanation text not null, position integer not null
);
create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  quiz_id uuid not null references public.quizzes(id) on delete cascade, answers jsonb not null,
  score integer not null check (score >= 0), total integer not null check (total > 0), submitted_at timestamptz not null default now()
);

create table public.prompt_iterations (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade, prompt_text text not null,
  version integer not null, created_at timestamptz not null default now(), unique(project_id, version)
);
create table public.prompt_feedback (
  id uuid primary key default gen_random_uuid(), iteration_id uuid not null references public.prompt_iterations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade, rubric jsonb not null,
  feedback text not null, improved_prompt text not null, source text not null check (source in ('rule_based','ai')),
  created_at timestamptz not null default now()
);

create table public.site_files (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade, path text not null,
  current_content text not null default '', mime_type text not null default 'text/plain', updated_at timestamptz not null default now(), unique(project_id, path)
);
create table public.site_file_versions (
  id uuid primary key default gen_random_uuid(), site_file_id uuid not null references public.site_files(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade, version integer not null,
  content text not null, created_at timestamptz not null default now(), unique(site_file_id, version)
);

create table public.deployment_checklists (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade, item_key text not null,
  completed boolean not null default false, notes text, updated_at timestamptz not null default now(), unique(project_id, item_key)
);
create table public.deployment_records (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade, deployed_url text,
  provider text, deployed_at timestamptz, created_at timestamptz not null default now()
);
create table public.ai_usage_events (
  id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null, workflow text not null,
  provider text not null, model text, input_tokens integer, output_tokens integer,
  status text not null, duration_ms integer, created_at timestamptz not null default now()
);
create index ai_usage_user_created_idx on public.ai_usage_events(user_id, created_at desc);
create table public.admin_audit_events (
  id uuid primary key default gen_random_uuid(), actor_user_id uuid references auth.users(id) on delete set null,
  action text not null, entity_type text not null, entity_id uuid, metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Enable RLS for all application tables.
do $$ declare t text; begin
  foreach t in array array['profiles','user_roles','projects','project_briefs','roadmap_steps','learning_modules','lessons','lesson_progress','quizzes','quiz_questions','quiz_attempts','prompt_iterations','prompt_feedback','site_files','site_file_versions','deployment_checklists','deployment_records','ai_usage_events','admin_audit_events'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Profiles and roles: learners can read/update only their own profile. Role writes are admin-only and not exposed to learners.
create policy "profile read own" on public.profiles for select to authenticated using (id = (select auth.uid()) or public.has_role((select auth.uid()), 'admin'));
create policy "profile insert own" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "profile update own" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "roles read own or admin" on public.user_roles for select to authenticated using (user_id = (select auth.uid()) or public.has_role((select auth.uid()), 'admin'));
create policy "roles admin manage" on public.user_roles for all to authenticated using (public.has_role((select auth.uid()), 'admin')) with check (public.has_role((select auth.uid()), 'admin'));

-- Learner-owned data policies.
do $$ declare t text; begin
  foreach t in array array['projects','project_briefs','roadmap_steps','lesson_progress','quiz_attempts','prompt_iterations','prompt_feedback','site_files','site_file_versions','deployment_checklists','deployment_records'] loop
    execute format('create policy %I on public.%I for all to authenticated using (user_id = (select auth.uid()) or public.has_role((select auth.uid()), ''admin'')) with check (user_id = (select auth.uid()) or public.has_role((select auth.uid()), ''admin''))', t || ' owner access', t);
  end loop;
end $$;
create policy "AI usage own or admin" on public.ai_usage_events for select to authenticated using (user_id = (select auth.uid()) or public.has_role((select auth.uid()), 'admin'));
create policy "AI usage insert own" on public.ai_usage_events for insert to authenticated with check (user_id = (select auth.uid()));
create policy "audit admin read" on public.admin_audit_events for select to authenticated using (public.has_role((select auth.uid()), 'admin'));
create policy "audit admin insert" on public.admin_audit_events for insert to authenticated with check (public.has_role((select auth.uid()), 'admin'));

-- Published curriculum is public-readable; only trusted admins can manage it.
create policy "published modules read" on public.learning_modules for select to anon, authenticated using (is_published or public.has_role((select auth.uid()), 'admin'));
create policy "admin modules manage" on public.learning_modules for all to authenticated using (public.has_role((select auth.uid()), 'admin')) with check (public.has_role((select auth.uid()), 'admin'));
create policy "published lessons read" on public.lessons for select to anon, authenticated using (is_published or public.has_role((select auth.uid()), 'admin'));
create policy "admin lessons manage" on public.lessons for all to authenticated using (public.has_role((select auth.uid()), 'admin')) with check (public.has_role((select auth.uid()), 'admin'));
create policy "published quizzes read" on public.quizzes for select to anon, authenticated using (is_published or public.has_role((select auth.uid()), 'admin'));
create policy "admin quizzes manage" on public.quizzes for all to authenticated using (public.has_role((select auth.uid()), 'admin')) with check (public.has_role((select auth.uid()), 'admin'));
create policy "questions via published quiz" on public.quiz_questions for select to anon, authenticated using (exists (select 1 from public.quizzes q where q.id = quiz_id and (q.is_published or public.has_role((select auth.uid()), 'admin'))));
create policy "admin questions manage" on public.quiz_questions for all to authenticated using (public.has_role((select auth.uid()), 'admin')) with check (public.has_role((select auth.uid()), 'admin'));

-- Provision a basic learner profile and role when Supabase Auth creates a user.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(new.raw_user_meta_data ->> 'display_name', ''))
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role)
  values (new.id, 'learner')
  on conflict (user_id, role) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
