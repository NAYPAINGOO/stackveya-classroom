-- LOCAL TEST ONLY: canonical website types and PBL initialisation (Phase 3).
-- Run after 00_local_auth_stub.sql, all migrations and seed.sql on a throwaway database.
-- No new migration is needed: projects.website_type has only a length check (0002),
-- profiles.website_type has a CHECK listing exactly the 11 canonical keys (0006).
\set QUIET on
insert into auth.users(id,email,raw_user_meta_data) values ('70000000-0000-0000-0000-000000000001','t1@uni.edu','{"display_name":"Types Student"}'),
  ('70000000-0000-0000-0000-000000000002','t2@uni.edu','{"display_name":"Other Student"}');
create function pg_temp.as_user(u text) returns void language plpgsql as $$ begin perform set_config('request.jwt.claim.sub', u, false); end $$;
create function pg_temp.ok(label text, cond boolean) returns void language plpgsql as $$ begin raise notice '%: %', case when cond then 'PASS' else 'FAIL' end, label; end $$;
create function pg_temp.denied(label text, stmt text) returns void language plpgsql as $$
begin execute stmt; raise notice 'FAIL: % (was allowed)', label;
exception when others then raise notice 'PASS: % (%)', label, left(sqlerrm, 70); end $$;
create function pg_temp.steps() returns jsonb language sql as $$ select jsonb_agg(jsonb_build_object('stage',s,'title','t','description','d')) from unnest(array['plan','prompt','design','build','test','deploy','reflect']) s $$;

set role authenticated;
select pg_temp.as_user('70000000-0000-0000-0000-000000000001');
do $$ declare t text; n int := 0; begin
  foreach t in array array['portfolio','business','booking','ecommerce','inventory','student_management','lms','event_registration','food_ordering','ai_powered','other'] loop
    perform public.create_learner_project('Type '||t, t,
      jsonb_build_object('schema_version',2,'website_type',t,'problem','Students queue with no way to book.','needs_accounts','yes','needs_data_storage','yes','user_roles',jsonb_build_array('Student','Staff'),'suggestion',jsonb_build_object('backend',true,'note','not applied')),
      pg_temp.steps());
    n := n + 1;
  end loop;
  raise notice '%: all 11 canonical types create a project', case when n = 11 and (select count(*) from public.projects where user_id = auth.uid()) = 11 then 'PASS' else 'FAIL' end;
end $$;
select pg_temp.ok('brief v2 fields are stored (problem, accounts, roles, suggestion)',
  (select bool_and(brief ? 'problem' and brief ? 'needs_accounts' and brief->'suggestion'->>'note' = 'not applied') from public.project_briefs where user_id = auth.uid()));
select public.create_learner_project('Legacy restaurant','restaurant','{"a":1}'::jsonb, pg_temp.steps()) is not null as legacy_ok \gset
select pg_temp.ok('legacy value still accepted for old clients (read via normalizeWebsiteType)', :'legacy_ok'::boolean);
select pg_temp.ok('optional 7-step practice roadmap created alongside (not milestones)',
  (select count(*) = 7 from public.roadmap_steps r join public.projects p on p.id = r.project_id where p.name = 'Type booking'));
select pg_temp.ok('new project starts with no milestone rows: workspace shows all 19 as not started',
  (select count(*) = 0 from public.pbl_milestones m join public.projects p on p.id = m.project_id where p.name = 'Type booking'));
insert into public.pbl_milestones(project_id,user_id,milestone_key,status)
  select id, auth.uid(), 'api_testing', 'in_progress' from public.projects where name = 'Type booking';
select pg_temp.ok('a 19-milestone key (api_testing) can be saved', (select count(*) = 1 from public.pbl_milestones where milestone_key = 'api_testing' and user_id = auth.uid()));
select pg_temp.denied('unknown milestone key rejected',
  $q$insert into public.pbl_milestones(project_id,user_id,milestone_key,status) select id, auth.uid(), 'made_up', 'in_progress' from public.projects where name = 'Type lms'$q$);
select pg_temp.denied('oversized brief rejected (> 12000 bytes)',
  format($q$select public.create_learner_project('Too big','other', jsonb_build_object('x', repeat('a', 13000)), %L::jsonb)$q$, pg_temp.steps()::text));
select pg_temp.denied('website_type over 40 chars rejected',
  format($q$select public.create_learner_project('Long type', repeat('x', 41), '{"a":1}'::jsonb, %L::jsonb)$q$, pg_temp.steps()::text));
update public.profiles set website_type = 'food_ordering' where id = auth.uid();
select pg_temp.ok('profile accepts a canonical onboarding type', (select website_type = 'food_ordering' from public.profiles where id = auth.uid()));
select pg_temp.denied('profile rejects a legacy/unknown onboarding type', $q$update public.profiles set website_type = 'restaurant' where id = auth.uid()$q$);

-- Figma "Save as PBL Evidence" writes provider metadata into the existing evidence_links column (no migration).
update public.pbl_milestones set evidence_links = '[{"label":"Figma design","url":"https://www.figma.com/design/AbCdEfGhIj1234","provider":"figma","evidence_type":"design","added_at":"2026-12-10T01:00:00Z"}]'::jsonb
  where milestone_key = 'api_testing' and user_id = auth.uid();
select pg_temp.ok('Figma evidence with provider metadata is stored on the owner''s milestone',
  (select evidence_links->0->>'provider' = 'figma' from public.pbl_milestones where milestone_key = 'api_testing' and user_id = auth.uid()));
select pg_temp.denied('more than 10 evidence links rejected',
  $q$update public.pbl_milestones set evidence_links = (select jsonb_agg(jsonb_build_object('label','x','url','https://a.b/'||g)) from generate_series(1,11) g) where milestone_key = 'api_testing' and user_id = auth.uid()$q$);
-- Student B tries to attach evidence to Student A's project.
select id as a_project from public.projects where name = 'Type booking' \gset
select pg_temp.as_user('70000000-0000-0000-0000-000000000002');
select pg_temp.denied('student B cannot save evidence on student A''s project (own user_id)',
  format($q$insert into public.pbl_milestones(project_id,user_id,milestone_key,status,evidence_links) values (%L, auth.uid(), 'wireframes', 'in_progress', '[{"label":"x","url":"https://www.figma.com/design/AbCdEfGhIj1234"}]')$q$, :'a_project'));
select pg_temp.denied('student B cannot save evidence on student A''s project (A''s user_id)',
  format($q$insert into public.pbl_milestones(project_id,user_id,milestone_key,status) values (%L, '70000000-0000-0000-0000-000000000001', 'wireframes', 'in_progress')$q$, :'a_project'));
select pg_temp.ok('student B cannot read student A''s milestone evidence', (select count(*) = 0 from public.pbl_milestones));
reset role;
