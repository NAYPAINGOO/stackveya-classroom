\set ON_ERROR_STOP 0
insert into auth.users(id,email,raw_user_meta_data) values
 ('11111111-1111-1111-1111-111111111111','lect@uni.edu','{"display_name":"Dr Lee"}'),
 ('22222222-2222-2222-2222-222222222222','s1@uni.edu','{"display_name":"Aisha"}'),
 ('33333333-3333-3333-3333-333333333333','s2@uni.edu','{"display_name":"Ben"}');
insert into public.user_roles values ('11111111-1111-1111-1111-111111111111','lecturer');
create or replace function pg_temp.as_user(u text) returns void language plpgsql as $$ begin perform set_config('request.jwt.claim.sub',u,false); end $$;
set role authenticated;
-- S1 creates a project + data
select pg_temp.as_user('22222222-2222-2222-2222-222222222222');
select public.create_learner_project('Booking','education','{"a":1}'::jsonb,
 (select jsonb_agg(jsonb_build_object('stage',s,'title','t','description','d')) from unnest(array['plan','prompt','design','build','test','deploy','reflect']) s)) as s1_project \gset
insert into pbl_milestones(project_id,user_id,milestone_key,status,notes) values (:'s1_project','22222222-2222-2222-2222-222222222222','idea','completed','my notes');
insert into ai_journal_entries(user_id,project_id,problem,tool,prompt,output_summary,understanding,modifications,testing,learning) values ('22222222-2222-2222-2222-222222222222',:'s1_project','fix the nav','ChatGPT','why does my nav overlap','suggested flex-wrap','flex wraps items','changed gap','tested on phone','learned flex-wrap');
insert into stage_progress(user_id,stage_slug,completed_items) values ('22222222-2222-2222-2222-222222222222','planning-requirements','{learn-0,learn-1}');
\echo '-- T1 S1 direct insert into cohort_members (expect permission denied)'
insert into cohort_members values (gen_random_uuid(),'22222222-2222-2222-2222-222222222222');
-- S2 data
select pg_temp.as_user('33333333-3333-3333-3333-333333333333');
select public.create_learner_project('Shop','business','{"a":1}'::jsonb,
 (select jsonb_agg(jsonb_build_object('stage',s,'title','t','description','d')) from unnest(array['plan','prompt','design','build','test','deploy','reflect']) s)) as s2_project \gset
insert into pbl_milestones(project_id,user_id,milestone_key) values (:'s2_project','33333333-3333-3333-3333-333333333333','idea');
\echo '-- T2 S2 reads S1 milestones (expect 0)'
select count(*) from pbl_milestones where user_id='22222222-2222-2222-2222-222222222222';
\echo '-- T3 S2 tries to create a cohort (expect RLS violation)'
insert into cohorts(lecturer_id,name) values ('33333333-3333-3333-3333-333333333333','fake');
-- Lecturer
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
insert into cohorts(lecturer_id,name) values ('11111111-1111-1111-1111-111111111111','WDT 2026') returning join_code as code, id as cohort \gset
\echo '-- T4 lecturer sets a custom join code (expect permission denied)'
insert into cohorts(lecturer_id,name,join_code) values ('11111111-1111-1111-1111-111111111111','Hack class','ABCDEF12');
update cohorts set join_code='ZZZZZZZZ';
\echo '-- T5 lecturer reads S1 before S1 joins (expect 0)'
select count(*) from pbl_milestones where user_id='22222222-2222-2222-2222-222222222222';
select pg_temp.as_user('22222222-2222-2222-2222-222222222222');
\echo '-- T6 S1 joins with code (expect class name)'
select public.join_cohort(lower(:'code'));
\echo '-- T7 S1 sees cohort name (expect 1)'
select count(*) from cohorts;
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
\echo '-- T8 lecturer reads S1 milestones/journal/progress/projects (expect 1,1,1,1)'
select (select count(*) from pbl_milestones where user_id='22222222-2222-2222-2222-222222222222'),(select count(*) from ai_journal_entries),(select count(*) from stage_progress),(select count(*) from projects);
\echo '-- T9 lecturer reads S2 (not joined) milestones (expect 0)'
select count(*) from pbl_milestones where user_id='33333333-3333-3333-3333-333333333333';
\echo '-- T10 lecturer updates S1 milestone (expect UPDATE 0)'
update pbl_milestones set notes='hacked' where user_id='22222222-2222-2222-2222-222222222222';
\echo '-- T11 roster (expect Aisha)'
select display_name,email from public.cohort_roster(:'cohort');
\echo '-- T12 feedback to S1 (ok) and S2 (expect RLS violation)'
insert into milestone_feedback(project_id,student_id,lecturer_id,milestone_key,body) values (:'s1_project','22222222-2222-2222-2222-222222222222','11111111-1111-1111-1111-111111111111','idea','Good problem statement');
insert into milestone_feedback(project_id,student_id,lecturer_id,milestone_key,body) values (:'s2_project','33333333-3333-3333-3333-333333333333','11111111-1111-1111-1111-111111111111','idea','x');
\echo '-- T13 lecturer reads S1 lesson reflections/site files (expect 0: not exposed)'
select count(*) from site_files;
select pg_temp.as_user('22222222-2222-2222-2222-222222222222');
\echo '-- T14 S1 reads feedback (expect 1); roster as student (expect error)'
select count(*) from milestone_feedback;
select * from public.cohort_roster(:'cohort');
\echo '-- T15 S1 leaves class, lecturer loses access (expect DELETE 1 then 0)'
delete from cohort_members where user_id='22222222-2222-2222-2222-222222222222';
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
select count(*) from pbl_milestones;
\echo '-- T16 invalid milestone key (expect check violation)'
select pg_temp.as_user('22222222-2222-2222-2222-222222222222');
insert into pbl_milestones(project_id,user_id,milestone_key) values (:'s1_project','22222222-2222-2222-2222-222222222222','hack');
\echo '-- T17 learning_assistant workflow reservation accepted'
select public.reserve_ai_request(:'s1_project','learning_assistant') is not null as reserved;
\echo '-- T18 anon cannot read stage_progress'
reset role; set role anon; select count(*) from stage_progress;
