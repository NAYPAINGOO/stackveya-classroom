-- Stage 3: atomic prompt history, immutable site revisions, and bounded AI usage.
-- Apply after 0002_learning_workflows.sql in a fresh or migrated project.

-- Browser clients may read their own records, but every change that affects
-- versioning, evaluation integrity, or AI quotas goes through a verified RPC.
revoke insert, update, delete on public.site_files from public, anon, authenticated;
revoke insert, update, delete on public.site_file_versions from public, anon, authenticated;
revoke insert, update, delete on public.prompt_iterations from public, anon, authenticated;
revoke insert, update, delete on public.prompt_feedback from public, anon, authenticated;
revoke insert, update, delete on public.ai_usage_events from public, anon, authenticated;

alter table public.site_files add column generation_source text not null default 'manual'
  check (generation_source in ('manual','template','ai'));
alter table public.site_file_versions add column source text not null default 'manual'
  check (source in ('manual','template','ai'));

create or replace function public.record_prompt_review(
  p_project uuid, p_prompt text, p_rubric jsonb,
  p_feedback text, p_improved text, p_source text
) returns integer language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid(); v_version integer; v_iteration uuid;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  perform 1 from public.projects where id = p_project and user_id = v_user and status = 'active' for update;
  if not found then raise exception 'Project unavailable'; end if;
  if length(trim(p_prompt)) not between 15 and 5000 or length(p_feedback) > 5000
    or length(p_improved) not between 15 and 8000 or p_source not in ('rule_based','ai')
    or jsonb_typeof(p_rubric) <> 'object' or pg_catalog.octet_length(p_rubric::text) > 5000 then
    raise exception 'Invalid prompt review';
  end if;
  select coalesce(max(version), 0) + 1 into v_version from public.prompt_iterations where project_id = p_project;
  insert into public.prompt_iterations(project_id,user_id,prompt_text,version)
  values (p_project,v_user,p_prompt,v_version) returning id into v_iteration;
  insert into public.prompt_feedback(iteration_id,user_id,rubric,feedback,improved_prompt,source)
  values (v_iteration,v_user,p_rubric,p_feedback,p_improved,p_source);
  update public.projects set updated_at = now() where id = p_project;
  return v_version;
end;
$$;
revoke all on function public.record_prompt_review(uuid,text,jsonb,text,text,text) from public;
grant execute on function public.record_prompt_review(uuid,text,jsonb,text,text,text) to authenticated;

create or replace function public.write_site_files(
  p_project uuid, p_html text, p_css text, p_replace boolean default false,
  p_source text default 'template'
) returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid(); v_path text; v_content text; v_mime text;
        v_id uuid; v_revision integer;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  perform 1 from public.projects where id = p_project and user_id = v_user and status = 'active' for update;
  if not found then raise exception 'Project not found or inactive'; end if;
  if length(p_html) not between 50 and 100000 or length(p_css) > 75000
     or p_source not in ('template','ai') then
    raise exception 'Site exceeds file size limits';
  end if;
  if not p_replace and exists (select 1 from public.site_files where project_id = p_project) then
    raise exception 'Existing site: explicit replace confirmation required';
  end if;
  for v_path, v_content, v_mime in
    select * from (values ('index.html',p_html,'text/html'),('styles.css',p_css,'text/css')) as f(path,content,mime)
  loop
    select id into v_id from public.site_files where project_id = p_project and user_id = v_user and path = v_path for update;
    if v_id is null then
      insert into public.site_files(project_id,user_id,path,current_content,mime_type,generation_source)
      values (p_project,v_user,v_path,v_content,v_mime,p_source) returning id into v_id;
      v_revision := 1;
    else
      select coalesce(max(version),0) + 1 into v_revision from public.site_file_versions where site_file_id = v_id;
      update public.site_files set current_content = v_content, generation_source = p_source, updated_at = now() where id = v_id;
    end if;
    insert into public.site_file_versions(site_file_id,user_id,version,content,source)
    values (v_id,v_user,v_revision,v_content,p_source);
    v_id := null;
  end loop;
  update public.projects set updated_at = now() where id = p_project;
end;
$$;
revoke all on function public.write_site_files(uuid,text,text,boolean,text) from public;
grant execute on function public.write_site_files(uuid,text,text,boolean,text) to authenticated;

create or replace function public.save_site_file(p_project uuid, p_path text, p_content text)
returns integer language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid(); v_id uuid; v_version integer;
begin
  if v_user is null or p_path not in ('index.html','styles.css') or p_content is null or
     length(p_content) > (case when p_path = 'index.html' then 100000 else 75000 end) then
    raise exception 'Invalid file edit';
  end if;
  perform 1 from public.projects where id = p_project and user_id = v_user and status = 'active' for update;
  if not found then raise exception 'Project unavailable'; end if;
  select id into v_id from public.site_files where project_id = p_project and user_id = v_user and path = p_path for update;
  if v_id is null then raise exception 'Generate a site first'; end if;
  select coalesce(max(version),0) + 1 into v_version from public.site_file_versions where site_file_id = v_id;
  update public.site_files set current_content = p_content, generation_source = 'manual', updated_at = now() where id = v_id;
  insert into public.site_file_versions(site_file_id,user_id,version,content,source)
  values (v_id,v_user,v_version,p_content,'manual');
  update public.projects set updated_at = now() where id = p_project;
  return v_version;
end;
$$;
revoke all on function public.save_site_file(uuid,text,text) from public;
grant execute on function public.save_site_file(uuid,text,text) to authenticated;

-- The profile row is locked to serialize reservations for one learner. A
-- reservation is charged to their allowance even if a provider request fails.
create or replace function public.reserve_ai_request(p_project uuid, p_workflow text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid(); v_id uuid; v_total integer;
begin
  if v_user is null or p_workflow not in ('prompt_critique','website_generation','code_explanation','brief_generation','roadmap_generation') then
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

create or replace function public.finish_ai_request(
  p_event uuid, p_status text, p_model text, p_input_tokens integer,
  p_output_tokens integer, p_duration_ms integer
) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or p_status not in ('success','error','invalid_output','timeout')
    or coalesce(p_input_tokens,0) not between 0 and 100000 or coalesce(p_output_tokens,0) not between 0 and 100000
    or coalesce(p_duration_ms,0) not between 0 and 120000 then raise exception 'Invalid usage event'; end if;
  update public.ai_usage_events set status = p_status, model = left(p_model,100),
    input_tokens = p_input_tokens, output_tokens = p_output_tokens, duration_ms = p_duration_ms
  where id = p_event and user_id = auth.uid() and status = 'reserved';
  if not found then raise exception 'Usage reservation not found'; end if;
end;
$$;
revoke all on function public.finish_ai_request(uuid,text,text,integer,integer,integer) from public;
grant execute on function public.finish_ai_request(uuid,text,text,integer,integer,integer) to authenticated;
