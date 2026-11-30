-- Maths Assessments stage 3 (migration 20261201090001_assessments_marking.sql): the review screen's read, keeping the
-- app's marks, the teacher's marks and overrides, and who is refused. Made-up people only.
-- Run with: npm run test:db  (needs the local Supabase copy running: npx supabase start)
begin;
create extension if not exists pgtap with schema extensions;
select plan(12);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000e', 'mr.teacher@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000f', 'ms.other@douglaspark.school.nz');
update public.profiles set role = 'teacher' where id in ('00000000-0000-0000-0000-00000000000e', '00000000-0000-0000-0000-00000000000f');
update public.schools set default_class = null;
delete from public.class_members;
delete from public.class_teachers;

create function pg_temp.act_as(id text, email text) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', id, 'email', email, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.ana() returns void language sql as $$ select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz') $$;
create function pg_temp.teacher() returns void language sql as $$ select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'mr.teacher@douglaspark.school.nz') $$;
create function pg_temp.other() returns void language sql as $$ select pg_temp.act_as('00000000-0000-0000-0000-00000000000f', 'ms.other@douglaspark.school.nz') $$;

select pg_temp.teacher();
create temp table made as select public.teacher_create_class('Room 12', 2026, null) as id;
grant all on made to authenticated;
create temp table kept (k text, v jsonb);
grant all on kept to authenticated;
create function pg_temp.sit() returns bigint language sql as $$ select (v ->> 'id')::bigint from kept where k = 'open' $$;
insert into kept select 'open', public.assessment_open((select id from made), 'y5', array['Y5.Q4a', 'Y5.Q13a'], '{}');

select pg_temp.ana();
select public.assessment_join((select v ->> 'code' from kept where k = 'open'));
select is(public.assessment_save(pg_temp.sit(), 'Y5.Q4a', '{"boxes": {"n": "7/16"}}', null), 'ok', 'a made-up pupil saves an answer');

-- ---- The review screen ----
select pg_temp.teacher();
select is(public.assessment_review(pg_temp.sit()) -> 'answers' -> '00000000-0000-0000-0000-00000000000a' -> 'Y5.Q4a' -> 'boxes' ->> 'n', '7/16', 'the teacher sees each pupil’s answers');
select is(public.assessment_record_auto(pg_temp.sit(), '[
  {"pupil": "00000000-0000-0000-0000-00000000000a", "part": "Y5.Q4a", "auto": "not-yet", "flags": [{"box": "n", "answer": "7/16", "why": "added the denominators"}]},
  {"pupil": "00000000-0000-0000-0000-00000000000a", "part": "Y5.Q13a", "auto": "waiting", "flags": []},
  {"pupil": "00000000-0000-0000-0000-00000000000a", "part": "Y5.Q9a", "auto": "correct", "flags": []}]'), 2,
  'the app’s marks are kept, only for parts in the sitting');
select is(public.assessment_record_auto(pg_temp.sit(), '[{"pupil": "00000000-0000-0000-0000-00000000000a", "part": "Y5.Q4a", "auto": "not-yet", "flags": [{"box": "n", "answer": "7/16", "why": "added the denominators"}]}]'),
  0, 'and nothing is written again when they haven''t changed');
select is(public.assessment_review(pg_temp.sit()) -> 'marks' -> '00000000-0000-0000-0000-00000000000a' -> 'Y5.Q4a' -> 'flags' -> 0 ->> 'why', 'added the denominators', 'with the misconception the answer shows');

select lives_ok($$ select public.assessment_set_mark(pg_temp.sit(), '00000000-0000-0000-0000-00000000000a', 'Y5.Q13a', 'partly') $$, 'the teacher marks a paper part');
select lives_ok($$ select public.assessment_set_mark(pg_temp.sit(), '00000000-0000-0000-0000-00000000000a', 'Y5.Q4a', 'correct') $$, 'and overrides the app’s mark');
select public.assessment_record_auto(pg_temp.sit(), '[{"pupil": "00000000-0000-0000-0000-00000000000a", "part": "Y5.Q4a", "auto": "not-yet", "flags": []}]');
select is(public.assessment_review(pg_temp.sit()) -> 'marks' -> '00000000-0000-0000-0000-00000000000a' -> 'Y5.Q4a' ->> 'mark', 'correct', 'the app’s marks never undo the teacher’s');
select throws_ok($$ select public.assessment_set_mark(pg_temp.sit(), '00000000-0000-0000-0000-00000000000a', 'Y5.Q4a', 'wrong') $$, '22023', null, 'only the four marks');
select is((public.assessment_class_marking((select id from made)) -> 0 ->> 'teacherMarks')::int, 2, 'the class list counts the teacher’s marks');

-- ---- Who is refused ----
select pg_temp.other();
select throws_ok($$ select public.assessment_review(pg_temp.sit()) $$, '42501', null, 'a teacher of another class cannot read it');
select pg_temp.ana();
select throws_ok($$ select public.assessment_set_mark(pg_temp.sit(), '00000000-0000-0000-0000-00000000000a', 'Y5.Q4a', 'correct') $$, '42501', null, 'a pupil cannot mark');

select * from finish();
rollback;
