-- Maths Assessments stage 2 (migration 20261201072712_assessments_live.sql): saved selections, a sitting's code, pupils
-- joining with it, saving and handing in, and who is refused.
-- Run with: npm run test:db  (needs the local Supabase copy running: npx supabase start)
begin;
create extension if not exists pgtap with schema extensions;
select plan(16);

select setval(pg_get_serial_sequence('public.schools', 'id'), 1);
insert into public.schools (name) values ('Other School');
insert into public.school_domains (domain, school_id) values ('otherschool.school.nz', 2);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000e', 'mr.teacher@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000f', 'ms.other@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000001a', 'zed@otherschool.school.nz');
update public.profiles set role = 'teacher' where id in ('00000000-0000-0000-0000-00000000000e', '00000000-0000-0000-0000-00000000000f');
update public.schools set default_class = null;
delete from public.class_members;
delete from public.class_teachers;

create function pg_temp.act_as(id text, email text) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', id, 'email', email, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.ana() returns void language sql as $$ select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz') $$;
create function pg_temp.zed() returns void language sql as $$ select pg_temp.act_as('00000000-0000-0000-0000-00000000001a', 'zed@otherschool.school.nz') $$;
create function pg_temp.teacher() returns void language sql as $$ select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'mr.teacher@douglaspark.school.nz') $$;
create function pg_temp.other() returns void language sql as $$ select pg_temp.act_as('00000000-0000-0000-0000-00000000000f', 'ms.other@douglaspark.school.nz') $$;

select pg_temp.teacher();
create temp table made as select public.teacher_create_class('Room 12', 2026, null) as id;
grant all on made to authenticated;
create temp table kept (k text, v jsonb);
grant all on kept to authenticated;

-- ---- Saved selections ----
select ok(public.assessment_selection_save(null, 'y5', 'Number only', array['Y5.Q1a', 'Y5.Q5a'], '{"Y5.Q5a": "paper"}') > 0, 'a teacher saves a pick');
select is(jsonb_array_length(public.assessment_selections_mine()), 1, 'and sees it to use again');
select throws_ok($$ select public.assessment_selection_save(null, 'y5', 'Bad', array['Y6.Q1a'], '{}') $$, '22023', null, 'parts from the other assessment are refused');
select pg_temp.other();
select is(jsonb_array_length(public.assessment_selections_mine()), 0, 'another teacher does not see it');
select throws_ok($$ select public.assessment_open((select id from made), 'y5', array['Y5.Q1a'], '{}') $$, '42501', null, 'a teacher cannot start one for a class they do not teach');

-- ---- A sitting ----
select pg_temp.teacher();
insert into kept select 'open', public.assessment_open((select id from made), 'y5', array['Y5.Q1a', 'Y5.Q5a'], '{"Y5.Q5a": "paper"}');
select matches((select v ->> 'code' from kept where k = 'open'), '^[0-9]{4}$', 'starting one gives a 4-digit code');

select pg_temp.zed();
select is(public.assessment_join((select v ->> 'code' from kept where k = 'open')), null, 'a pupil of another school cannot join with the code');

select pg_temp.ana();
select is(public.assessment_join('0000'), null, 'a wrong code finds nothing (the Lobby tries Class Live next)');
select is(public.assessment_join((select v ->> 'code' from kept where k = 'open')) ->> 'assessment', 'y5', 'a pupil of the school joins with the code');
select is(public.assessment_save(((select v ->> 'id' from kept where k = 'open'))::bigint, 'Y5.Q1a', '{"boxes": {"a": "406 250"}}', 'Y5.Q1a'), 'ok', 'an answer saves');
select throws_ok($$ select public.assessment_save(((select v ->> 'id' from kept where k = 'open'))::bigint, 'Y5.Q9a', '{"boxes": {}}', null) $$, '22023', null, 'a part that is not in the sitting is refused');
select is(public.assessment_join((select v ->> 'code' from kept where k = 'open')) -> 'answers' -> 'Y5.Q1a' -> 'boxes' ->> 'a', '406 250', 'joining again carries on with the answers');
select throws_ok($$ select public.assessment_teacher_view(((select v ->> 'id' from kept where k = 'open'))::bigint) $$, '42501', null, 'a pupil cannot open the teacher screen');

select pg_temp.teacher();
select is((public.assessment_teacher_view(((select v ->> 'id' from kept where k = 'open'))::bigint) -> 'pupils' -> 0 ->> 'answered')::int, 1, 'the teacher sees who joined and how far they are');
select public.assessment_end(((select v ->> 'id' from kept where k = 'open'))::bigint);

select pg_temp.ana();
select is(public.assessment_save(((select v ->> 'id' from kept where k = 'open'))::bigint, 'Y5.Q5a', '{"paper": true}', null), 'closed', 'once ended, nothing more saves');
select is(public.assessment_join((select v ->> 'code' from kept where k = 'open')), null, 'and the code no longer works');

select * from finish();
rollback;
