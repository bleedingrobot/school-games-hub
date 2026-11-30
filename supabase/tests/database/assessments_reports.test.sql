-- Maths Assessments stage 4 (migration 20261201090002_assessments_reports.sql): any teacher at the school can read a
-- report, a view of a pupil they don't teach is logged, and pupils and other schools are refused. Made-up people only.
-- Run with: npm run test:db  (needs the local Supabase copy running: npx supabase start)
begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

select setval(pg_get_serial_sequence('public.schools', 'id'), 1);
insert into public.schools (name) values ('Other School');
insert into public.school_domains (domain, school_id) values ('otherschool.school.nz', 2);
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000e', 'mr.teacher@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000f', 'ms.other@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000001e', 'boss@otherschool.school.nz');
update public.profiles set role = 'teacher' where id in (
  '00000000-0000-0000-0000-00000000000e', '00000000-0000-0000-0000-00000000000f', '00000000-0000-0000-0000-00000000001e');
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
create function pg_temp.reset() returns void language sql as $$
  select set_config('role', 'postgres', true), set_config('request.jwt.claims', '', true);
$$;
create function pg_temp.boss() returns void language sql as $$ select pg_temp.act_as('00000000-0000-0000-0000-00000000001e', 'boss@otherschool.school.nz') $$;

-- Ana is in Mr Teacher's class and sits a Year 5 assessment; he marks a paper part.
select pg_temp.teacher();
create temp table made as select public.teacher_create_class('Room 12', 2026, null) as id;
grant all on made to authenticated;
select public.teacher_add_to_class((select id from made), array['00000000-0000-0000-0000-00000000000a'::uuid]);
create temp table kept (k text, v jsonb);
grant all on kept to authenticated;
create function pg_temp.sit() returns bigint language sql as $$ select (v ->> 'id')::bigint from kept where k = 'open' $$;
insert into kept select 'open', public.assessment_open((select id from made), 'y5', array['Y5.Q4a', 'Y5.Q13a'], '{}');
select pg_temp.ana();
select is(public.assessment_join((select v ->> 'code' from kept where k = 'open')) ->> 'assessment', 'y5', 'a made-up pupil joins');
select is(public.assessment_save(pg_temp.sit(), 'Y5.Q4a', '{"boxes": {"n": "7/8"}}', null), 'ok', 'and answers');
select pg_temp.teacher();
select lives_ok($$ select public.assessment_set_mark(pg_temp.sit(), '00000000-0000-0000-0000-00000000000a', 'Y5.Q13a', 'correct') $$, 'the teacher marks the paper part');

-- ---- Reading the reports ----
select is(public.assessment_report(pg_temp.sit()) -> 'teacher' -> '00000000-0000-0000-0000-00000000000a' ->> 'Y5.Q13a', 'correct', 'the class teacher reads the report with the marks');
select is(jsonb_array_length(public.teacher_assessment_results('00000000-0000-0000-0000-00000000000a')), 1, 'and the pupil’s assessments for the marker report');

select pg_temp.other();
select is(public.assessment_report(pg_temp.sit()) -> 'answers' -> '00000000-0000-0000-0000-00000000000a' -> 'Y5.Q4a' -> 'boxes' ->> 'n', '7/8', 'any teacher at the school can read it');
select pg_temp.reset();
select is((select count(*)::int from public.admin_log where action = 'report' and actor = '00000000-0000-0000-0000-00000000000f'), 1, 'and a view by a teacher who doesn’t teach the pupil is logged');

-- ---- Who is refused ----
select pg_temp.boss();
select throws_ok($$ select public.assessment_report(pg_temp.sit()) $$, '42501', null, 'a teacher at another school cannot read it');
select pg_temp.ana();
select throws_ok($$ select public.teacher_assessment_results('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read even their own');

select * from finish();
rollback;
