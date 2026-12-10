-- Stage 4: saved website testing, deployment links and portfolio reflections.
-- Apply AFTER 0003_ai_codelab.sql. These are source migrations; verify on a
-- fresh Supabase project before using them with real accounts.

create table public.project_reflections (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  problem text not null,
  audience text not null,
  solution text not null,
  challenges text not null,
  lessons text not null,
  next_steps text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reflections_project_owner_fk foreign key (project_id, user_id)
    references public.projects (id, user_id) on delete cascade
);
create index deployment_records_latest_idx on public.deployment_records(project_id, created_at desc);
alter table public.project_reflections enable row level security;
create policy "reflection read own" on public.project_reflections for select to authenticated
  using (user_id = (select auth.uid()));
grant select on public.project_reflections to authenticated;

-- Restrict mutation to small, owner-checked, transactional RPC functions.
revoke insert, update, delete on public.deployment_checklists from public, anon, authenticated;
revoke insert, update, delete on public.deployment_records from public, anon, authenticated;
revoke insert, update, delete on public.project_reflections from public, anon, authenticated;

create or replace function public.upsert_launch_checklist(
  p_project uuid, p_key text, p_completed boolean, p_notes text
) returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid();
begin
  if v_user is null or p_completed is null or length(coalesce(p_notes,'')) > 1000 or
    p_key is null or p_key <> all(array[
      'test.content','test.navigation','test.mobile','test.tablet','test.keyboard',
      'test.headings','test.contrast','test.images','test.performance','test.safety',
      'test.export','test.review','deploy.host','deploy.export','deploy.upload',
      'deploy.live','deploy.mobile','deploy.links','deploy.privacy','deploy.record'
    ]) then raise exception 'Invalid checklist data'; end if;
  perform 1 from public.projects where id = p_project and user_id = v_user
    and status in ('active','completed') for update;
  if not found then raise exception 'Project unavailable'; end if;
  insert into public.deployment_checklists(project_id, user_id, item_key, completed, notes)
    values (p_project, v_user, p_key, p_completed, nullif(trim(p_notes),''))
    on conflict (project_id,item_key) do update
    set completed = excluded.completed, notes = excluded.notes, updated_at = now();
  update public.projects set updated_at = now() where id = p_project;
end;
$$;
revoke all on function public.upsert_launch_checklist(uuid,text,boolean,text) from public;
grant execute on function public.upsert_launch_checklist(uuid,text,boolean,text) to authenticated;

create or replace function public.record_launch_deployment(
  p_project uuid, p_provider text, p_url text
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid(); v_id uuid;
begin
  if v_user is null or p_provider not in ('netlify','github_pages','vercel','other')
    or p_url is null or length(p_url) > 2048 or
    p_url !~* '^https://[a-z0-9][a-z0-9.-]+(/[^[:space:]]*)?$' then
    raise exception 'Invalid deployment record'; end if;
  perform 1 from public.projects where id = p_project and user_id = v_user
    and status in ('active','completed') for update;
  if not found then raise exception 'Project unavailable'; end if;
  insert into public.deployment_records(project_id,user_id,deployed_url,provider,deployed_at)
    values (p_project,v_user,p_url,p_provider,now()) returning id into v_id;
  update public.projects set updated_at = now() where id = p_project;
  return v_id;
end;
$$;
revoke all on function public.record_launch_deployment(uuid,text,text) from public;
grant execute on function public.record_launch_deployment(uuid,text,text) to authenticated;

create or replace function public.save_project_reflection(
  p_project uuid, p_problem text, p_audience text, p_solution text,
  p_challenges text, p_lessons text, p_next_steps text
) returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid();
begin
  if v_user is null or length(trim(coalesce(p_problem,''))) not between 20 and 1800
    or length(trim(coalesce(p_audience,''))) not between 10 and 1000
    or length(trim(coalesce(p_solution,''))) not between 20 and 1800
    or length(trim(coalesce(p_challenges,''))) not between 20 and 1800
    or length(trim(coalesce(p_lessons,''))) not between 20 and 1800
    or length(trim(coalesce(p_next_steps,''))) not between 10 and 1200 then
    raise exception 'Invalid reflection'; end if;
  perform 1 from public.projects where id = p_project and user_id = v_user
    and status in ('active','completed') for update;
  if not found then raise exception 'Project unavailable'; end if;
  insert into public.project_reflections(
    project_id,user_id,problem,audience,solution,challenges,lessons,next_steps
  ) values (
    p_project,v_user,trim(p_problem),trim(p_audience),trim(p_solution),
    trim(p_challenges),trim(p_lessons),trim(p_next_steps)
  ) on conflict (project_id) do update set
    problem=excluded.problem,audience=excluded.audience,solution=excluded.solution,
    challenges=excluded.challenges,lessons=excluded.lessons,next_steps=excluded.next_steps,
    updated_at=now();
  update public.projects set updated_at = now() where id = p_project;
end;
$$;
revoke all on function public.save_project_reflection(uuid,text,text,text,text,text,text) from public;
grant execute on function public.save_project_reflection(uuid,text,text,text,text,text,text) to authenticated;
