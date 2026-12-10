-- LOCAL TEST ONLY: run on a throwaway PostgreSQL database after
-- 00_local_auth_stub.sql, migrations 0001-0006 and seed.sql.
-- Every check prints "PASS: ..." or "FAIL: ...". Run with:
--   psql -v ON_ERROR_STOP=1 -f supabase/tests/0006_classroom_scenarios.sql 2>&1 | grep -E "PASS|FAIL"
\set QUIET on
insert into auth.users(id,email,raw_user_meta_data) values
 ('10000000-0000-0000-0000-000000000001','l1@uni.edu','{"display_name":"Lecturer One"}'),
 ('10000000-0000-0000-0000-000000000002','l2@uni.edu','{"display_name":"Lecturer Two"}'),
 ('20000000-0000-0000-0000-000000000001','s1@uni.edu','{"display_name":"Student One"}'),
 ('20000000-0000-0000-0000-000000000002','s2@uni.edu','{"display_name":"Student Two"}'),
 ('20000000-0000-0000-0000-000000000003','s3@uni.edu','{"display_name":"Student Three"}'),
 ('30000000-0000-0000-0000-000000000001','admin@uni.edu','{"display_name":"Admin"}');
insert into public.user_roles values ('10000000-0000-0000-0000-000000000001','lecturer'),('10000000-0000-0000-0000-000000000002','lecturer'),('30000000-0000-0000-0000-000000000001','admin');
insert into public.cohorts(id,lecturer_id,name) values ('c0000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','Class One'),('c0000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000002','Class Two');
insert into public.cohort_members values ('c0000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001'),('c0000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000002');

create function pg_temp.as_user(u text) returns void language plpgsql as $$ begin perform set_config('request.jwt.claim.sub', u, false); end $$;
create function pg_temp.ok(label text, cond boolean) returns void language plpgsql as $$ begin raise notice '%: %', case when cond then 'PASS' else 'FAIL' end, label; end $$;
-- Runs a statement that must be rejected (permission/RLS/check error).
create function pg_temp.denied(label text, stmt text) returns void language plpgsql as $$
begin execute stmt; raise notice 'FAIL: % (was allowed)', label;
exception when others then raise notice 'PASS: % (%)', label, left(sqlerrm, 70); end $$;
-- Runs an UPDATE/DELETE that must affect zero rows.
create function pg_temp.zero(label text, stmt text) returns void language plpgsql as $$
declare n int; begin execute stmt; get diagnostics n = row_count; raise notice '%: % (% rows)', case when n = 0 then 'PASS' else 'FAIL' end, label, n;
exception when others then raise notice 'PASS: % (rejected: %)', label, left(sqlerrm, 60); end $$;

set role authenticated;
-- Projects for S1 and S2
select pg_temp.as_user('20000000-0000-0000-0000-000000000001');
select public.create_learner_project('S1 Booking','education','{"a":1}'::jsonb,(select jsonb_agg(jsonb_build_object('stage',s,'title','t','description','d')) from unnest(array['plan','prompt','design','build','test','deploy','reflect']) s)) as p1 \gset
select pg_temp.as_user('20000000-0000-0000-0000-000000000002');
select public.create_learner_project('S2 Shop','business','{"a":1}'::jsonb,(select jsonb_agg(jsonb_build_object('stage',s,'title','t','description','d')) from unnest(array['plan','prompt','design','build','test','deploy','reflect']) s)) as p2 \gset

-- ===== Assignments =====
select pg_temp.as_user('10000000-0000-0000-0000-000000000001');
insert into assignments(id,cohort_id,lecturer_id,title,instructions,status,stage_number,milestone_key,due_at)
 values ('a0000000-0000-0000-0000-000000000001','c0000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','ERD submission','Upload your ERD and explain each relationship.','published',5,'database',now()+interval '7 days');
insert into assignments(id,cohort_id,lecturer_id,title,instructions,status) values ('a0000000-0000-0000-0000-000000000002','c0000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','Draft only','Not yet published to students.','draft');
insert into assignments(id,cohort_id,lecturer_id,title,instructions,status,audience) values ('a0000000-0000-0000-0000-000000000003','c0000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','For S2 only','Selected student assignment.','published','selected');
insert into assignment_targets values ('a0000000-0000-0000-0000-000000000003','20000000-0000-0000-0000-000000000002');
select pg_temp.ok('L1 created assignments in own class', (select count(*) from assignments) = 3);
select pg_temp.denied('L1 cannot create an assignment in L2''s class', $$insert into assignments(cohort_id,lecturer_id,title,instructions) values ('c0000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000001','Hijack','Should not be allowed here')$$);
select pg_temp.denied('L1 cannot target a student outside the class', $$insert into assignment_targets values ('a0000000-0000-0000-0000-000000000003','20000000-0000-0000-0000-000000000003')$$);

select pg_temp.as_user('10000000-0000-0000-0000-000000000002');
select pg_temp.ok('L2 cannot see L1''s assignments', (select count(*) from assignments) = 0);
select pg_temp.zero('L2 cannot edit L1''s assignment', $$update assignments set title='changed' where id='a0000000-0000-0000-0000-000000000001'$$);

select pg_temp.as_user('20000000-0000-0000-0000-000000000001');
select pg_temp.ok('S1 sees the published class assignment only (not draft, not S2-only)', (select array_agg(title order by title) from assignments) = array['ERD submission']);
select pg_temp.zero('S1 cannot edit an assignment', $$update assignments set title='x' where id='a0000000-0000-0000-0000-000000000001'$$);
select pg_temp.as_user('20000000-0000-0000-0000-000000000002');
select pg_temp.ok('S2 sees class assignment and the one targeted to them', (select count(*) from assignments) = 2);
select pg_temp.as_user('20000000-0000-0000-0000-000000000003');
select pg_temp.ok('S3 (not in class) sees no assignments', (select count(*) from assignments) = 0);
select pg_temp.denied('S3 cannot submit to a class they are not in', $$insert into assignment_submissions(assignment_id,student_id,status) values ('a0000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000003','submitted')$$);

-- ===== Submissions =====
select pg_temp.as_user('20000000-0000-0000-0000-000000000001');
insert into assignment_submissions(assignment_id,student_id,status,response_text) values ('a0000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','draft','Work in progress');
select pg_temp.denied('Students cannot choose their own submission id', $$insert into assignment_submissions(id,assignment_id,student_id,status) values (gen_random_uuid(),'a0000000-0000-0000-0000-000000000003','20000000-0000-0000-0000-000000000001','draft')$$);
select pg_temp.denied('S1 cannot write lecturer feedback or a grade', $$update assignment_submissions set feedback='Great', grade='A' where assignment_id='a0000000-0000-0000-0000-000000000001' and student_id='20000000-0000-0000-0000-000000000001'$$);
select pg_temp.denied('S1 cannot mark own work accepted', $$update assignment_submissions set status='accepted' where assignment_id='a0000000-0000-0000-0000-000000000001' and student_id='20000000-0000-0000-0000-000000000001'$$);
select pg_temp.denied('S1 cannot submit to the draft assignment', $$insert into assignment_submissions(assignment_id,student_id,status) values ('a0000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000001','submitted')$$);
select pg_temp.denied('S1 cannot submit on behalf of S2', $$insert into assignment_submissions(assignment_id,student_id,status) values ('a0000000-0000-0000-0000-000000000003','20000000-0000-0000-0000-000000000002','submitted')$$);

select pg_temp.as_user('10000000-0000-0000-0000-000000000001');
select pg_temp.ok('L1 cannot see S1''s draft', (select count(*) from assignment_submissions) = 0);

-- Evidence upload while draft
select pg_temp.as_user('20000000-0000-0000-0000-000000000001');
insert into storage.objects(bucket_id,name,owner) values ('pbl-evidence','a/a0000000-0000-0000-0000-000000000001/20000000-0000-0000-0000-000000000001/f0000000-0000-0000-0000-000000000001/erd.pdf','20000000-0000-0000-0000-000000000001');
insert into evidence_files(owner_id,submission_id,storage_path,original_name,mime_type,size_bytes) values ('20000000-0000-0000-0000-000000000001',(select id from assignment_submissions where assignment_id='a0000000-0000-0000-0000-000000000001' and student_id='20000000-0000-0000-0000-000000000001'),'a/a0000000-0000-0000-0000-000000000001/20000000-0000-0000-0000-000000000001/f0000000-0000-0000-0000-000000000001/erd.pdf','ERD v1.pdf','application/pdf',2048);
select pg_temp.ok('S1 uploaded an evidence file to their own draft', (select count(*) from evidence_files) = 1);
select pg_temp.denied('S1 cannot upload into S2''s folder', $$insert into storage.objects(bucket_id,name) values ('pbl-evidence','a/a0000000-0000-0000-0000-000000000001/20000000-0000-0000-0000-000000000002/f0000000-0000-0000-0000-000000000009/x.pdf')$$);
select pg_temp.denied('Path traversal is rejected', $$insert into storage.objects(bucket_id,name) values ('pbl-evidence','a/a0000000-0000-0000-0000-000000000001/20000000-0000-0000-0000-000000000001/../../etc/passwd')$$);
select pg_temp.denied('Unsafe file name is rejected', $$insert into storage.objects(bucket_id,name) values ('pbl-evidence','a/a0000000-0000-0000-0000-000000000001/20000000-0000-0000-0000-000000000001/f0000000-0000-0000-0000-000000000002/my file<script>.pdf')$$);
select pg_temp.denied('S1 cannot upload to an assignment that is not theirs', $$insert into storage.objects(bucket_id,name) values ('pbl-evidence','a/a0000000-0000-0000-0000-000000000003/20000000-0000-0000-0000-000000000001/f0000000-0000-0000-0000-000000000003/x.pdf')$$);
select pg_temp.zero('Files cannot be overwritten (no update policy)', $$update storage.objects set name = name where bucket_id='pbl-evidence'$$);

-- Submit, lecturer reviews
update assignment_submissions set status='submitted', submitted_at=now() where assignment_id='a0000000-0000-0000-0000-000000000001' and student_id='20000000-0000-0000-0000-000000000001';
select pg_temp.zero('S1 cannot edit after submitting', $$update assignment_submissions set response_text='sneaky edit' where assignment_id='a0000000-0000-0000-0000-000000000001' and student_id='20000000-0000-0000-0000-000000000001'$$);
select pg_temp.denied('S1 cannot add files after submitting', $$insert into storage.objects(bucket_id,name) values ('pbl-evidence','a/a0000000-0000-0000-0000-000000000001/20000000-0000-0000-0000-000000000001/f0000000-0000-0000-0000-000000000004/late.pdf')$$);
select pg_temp.denied('S1 cannot review own submission', $$select public.review_submission((select id from assignment_submissions where assignment_id='a0000000-0000-0000-0000-000000000001' and student_id='20000000-0000-0000-0000-000000000001'),'accepted','me','A')$$);

select pg_temp.as_user('20000000-0000-0000-0000-000000000002');
select pg_temp.ok('S2 cannot read S1''s submission', (select count(*) from assignment_submissions where student_id='20000000-0000-0000-0000-000000000001') = 0);
select pg_temp.ok('S2 cannot read S1''s evidence metadata', (select count(*) from evidence_files) = 0);
select pg_temp.ok('S2 cannot read S1''s evidence object', (select count(*) from storage.objects) = 0);

select pg_temp.as_user('10000000-0000-0000-0000-000000000002');
select pg_temp.ok('L2 cannot read L1''s submissions or files', (select count(*) from assignment_submissions) + (select count(*) from storage.objects) = 0);
select pg_temp.denied('L2 cannot review L1''s submission', $$select public.review_submission((select id from assignment_submissions where assignment_id='a0000000-0000-0000-0000-000000000001' and student_id='20000000-0000-0000-0000-000000000001'),'accepted','x',null)$$);

select pg_temp.as_user('30000000-0000-0000-0000-000000000001');
select pg_temp.ok('Admin role alone gives no access to submissions (separate permissions)', (select count(*) from assignment_submissions) + (select count(*) from storage.objects) = 0);

select pg_temp.as_user('10000000-0000-0000-0000-000000000001');
select pg_temp.ok('L1 sees the submitted work and its file', (select count(*) from assignment_submissions) = 1 and (select count(*) from storage.objects) = 1);
select public.review_submission((select id from assignment_submissions where assignment_id='a0000000-0000-0000-0000-000000000001' and student_id='20000000-0000-0000-0000-000000000001'),'returned','Add cardinality to the ERD.','B');
select pg_temp.ok('Grade ignored when grading is disabled', (select grade from assignment_submissions) is null);

select pg_temp.as_user('20000000-0000-0000-0000-000000000001');
select pg_temp.ok('S1 sees returned status and feedback', (select status || '|' || feedback from assignment_submissions) = 'returned|Add cardinality to the ERD.');
update assignment_submissions set status='submitted', attempt=attempt+1, response_text='Updated ERD with cardinality', submitted_at=now() where assignment_id='a0000000-0000-0000-0000-000000000001' and student_id='20000000-0000-0000-0000-000000000001';
select pg_temp.ok('S1 resubmitted after revision request', (select status || attempt from assignment_submissions) = 'submitted2');

select pg_temp.as_user('10000000-0000-0000-0000-000000000001');
select public.review_submission((select id from assignment_submissions where assignment_id='a0000000-0000-0000-0000-000000000001' and student_id='20000000-0000-0000-0000-000000000001'),'accepted','Well done.',null);
update assignments set status='closed' where id='a0000000-0000-0000-0000-000000000001';
select pg_temp.as_user('20000000-0000-0000-0000-000000000002');
select pg_temp.denied('Nobody can submit to a closed assignment', $$insert into assignment_submissions(assignment_id,student_id,status) values ('a0000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000002','submitted')$$);
select pg_temp.ok('Closed assignment still visible to students', (select count(*) from assignments where id='a0000000-0000-0000-0000-000000000001') = 1);

-- ===== Milestone evidence files =====
select pg_temp.as_user('20000000-0000-0000-0000-000000000001');
insert into storage.objects(bucket_id,name) values ('pbl-evidence','m/' || :'p1' || '/20000000-0000-0000-0000-000000000001/f0000000-0000-0000-0000-000000000005/wireframe.png');
insert into evidence_files(owner_id,project_id,milestone_key,storage_path,original_name,mime_type,size_bytes) values ('20000000-0000-0000-0000-000000000001',:'p1','wireframes','m/' || :'p1' || '/20000000-0000-0000-0000-000000000001/f0000000-0000-0000-0000-000000000005/wireframe.png','Wireframe.png','image/png',4096);
select pg_temp.ok('S1 attached a file to their own milestone', (select count(*) from evidence_files where project_id is not null) = 1);
select pg_temp.denied('S1 cannot attach files to S2''s project', 'insert into storage.objects(bucket_id,name) values (''pbl-evidence'',''m/' || :'p2' || '/20000000-0000-0000-0000-000000000001/f0000000-0000-0000-0000-000000000006/x.png'')');
select pg_temp.as_user('10000000-0000-0000-0000-000000000001');
select pg_temp.ok('L1 (S1''s lecturer) can read S1''s milestone file', (select count(*) from storage.objects where name like 'm/%') = 1);
select pg_temp.as_user('10000000-0000-0000-0000-000000000002');
select pg_temp.ok('L2 cannot read S1''s milestone file', (select count(*) from storage.objects where name like 'm/%') = 0);

-- ===== Technology stack decisions =====
select pg_temp.as_user('20000000-0000-0000-0000-000000000001');
select pg_temp.denied('Student cannot self-approve a stack', 'insert into project_stacks(project_id,user_id,status) values (''' || :'p1' || ''',''20000000-0000-0000-0000-000000000001'',''approved'')');
insert into project_stacks(project_id,user_id,choices,reasons,status) values (:'p1','20000000-0000-0000-0000-000000000001','{"backend":"django"}','{"backend":"Team knows Python"}','submitted');
select pg_temp.as_user('10000000-0000-0000-0000-000000000002');
select pg_temp.denied('L2 cannot review S1''s stack', 'select public.review_project_stack(''' || :'p1' || ''', true, ''ok'')');
select pg_temp.as_user('10000000-0000-0000-0000-000000000001');
select public.review_project_stack(:'p1', true, 'Approved: justified alternative.');
select pg_temp.as_user('20000000-0000-0000-0000-000000000001');
select pg_temp.ok('S1 sees the approved stack', (select status from project_stacks) = 'approved');
select pg_temp.denied('Editing an approved stack cannot keep it approved', $$update project_stacks set choices='{"backend":"laravel"}' where status='approved'$$);

-- ===== Video reports and lesson progress =====
insert into video_reports(video_id,reporter_id,reason) values ('github-git-intro','20000000-0000-0000-0000-000000000001','unavailable');
insert into video_lesson_progress(user_id,lesson_slug) values ('20000000-0000-0000-0000-000000000001','git-github');
select pg_temp.zero('Students cannot resolve video reports', $$update video_reports set status='resolved'$$);
select pg_temp.as_user('20000000-0000-0000-0000-000000000002');
select pg_temp.ok('S2 cannot read S1''s report or lesson progress', (select count(*) from video_reports) + (select count(*) from video_lesson_progress) = 0);
select pg_temp.as_user('30000000-0000-0000-0000-000000000001');
select pg_temp.ok('Admin can read video reports', (select count(*) from video_reports) = 1);
update video_reports set status='resolved', resolved_by='30000000-0000-0000-0000-000000000001', resolved_at=now();
select pg_temp.ok('Admin resolved the report', (select status from video_reports) = 'resolved');

-- ===== Anonymous =====
reset role; set role anon;
select pg_temp.denied('Anonymous visitors cannot read assignments', 'select count(*) from assignments');
select pg_temp.denied('Anonymous visitors cannot read evidence metadata', 'select count(*) from evidence_files');
reset role;
