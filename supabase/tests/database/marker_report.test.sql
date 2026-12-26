-- The progress marker report (migrations 20261129183316_marker_report.sql and 20261227115523_marker_report_literacy.sql): any teacher at the pupil's school may read it,
-- a view by a teacher who doesn't teach the pupil is logged, and pupils and other schools are refused.
-- Run with: npm run test:db  (needs the local Supabase copy running: npx supabase start)
begin;
create extension if not exists pgtap with schema extensions;
select plan(19);

-- School 1 is Douglas Park (made by the migration). School 2 is made here.
select setval(pg_get_serial_sequence('public.schools', 'id'), 1);
insert into public.schools (name) values ('Other School');
insert into public.school_domains (domain, school_id) values ('otherschool.school.nz', 2);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000e', 'mr.teacher@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000f', 'ms.other@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000001a', 'zed@otherschool.school.nz'),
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
create function pg_temp.reset() returns void language sql as $$
  select set_config('role', 'postgres', true), set_config('request.jwt.claims', '', true);
$$;
create function pg_temp.id(who text) returns uuid language sql as $$ select ('00000000-0000-0000-0000-0000000000' || who)::uuid $$;
create function pg_temp.ana() returns void language sql as $$ select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz') $$;
create function pg_temp.teacher() returns void language sql as $$ select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'mr.teacher@douglaspark.school.nz') $$;
create function pg_temp.other() returns void language sql as $$ select pg_temp.act_as('00000000-0000-0000-0000-00000000000f', 'ms.other@douglaspark.school.nz') $$;
create function pg_temp.boss() returns void language sql as $$ select pg_temp.act_as('00000000-0000-0000-0000-00000000001e', 'boss@otherschool.school.nz') $$;

-- Ana is in Mr Teacher's class. Ben is in no class. Ms Other teaches a different class at the same school.
select pg_temp.teacher();
create temp table made as select public.teacher_create_class('Room 12', 2026, null) as id;
grant all on made to authenticated;
select public.teacher_add_to_class((select id from made), array[pg_temp.id('0a')]);
select pg_temp.other();
select public.teacher_create_class('Room 9', 2026, null);
select pg_temp.reset();

-- Ana's records: 7 × 8 in the game record (box 3, with the two Training answers copied into it), 3 + 4 in a game, 6 × 6 in Training (right twice).
insert into public.gem_keep_facts (player, pack, fact_key, attempts, correct, avg_ms, box, last_seen) values
  (pg_temp.id('0a'), 'times-tables', 'mul:7x8', 5, 4, 2000, 3, '2026-11-20 01:00+00'),
  (pg_temp.id('0a'), 'add-sub', 'add:3+4', 2, 2, 2000, 1, '2026-11-19 01:00+00');
insert into public.training_answers (player, batch_id, seed, fact_key, given, correct, answer_ms, typing_ms, day, answered_at) values
  (pg_temp.id('0a'), gen_random_uuid(), 1, 'mul:7x8', 56, true, 900, 300, '2026-11-21', '2026-11-21 01:00+00'),
  (pg_temp.id('0a'), gen_random_uuid(), 1, 'mul:7x8', 54, false, 900, 300, '2026-11-22', '2026-11-22 01:00+00'),
  (pg_temp.id('0a'), gen_random_uuid(), 1, 'mul:6x6', 36, true, 900, 300, '2026-11-21', '2026-11-21 01:00+00'),
  (pg_temp.id('0a'), gen_random_uuid(), 1, 'mul:6x6', 36, true, 900, 300, '2026-11-22', '2026-11-22 01:00+00'),
  (pg_temp.id('0a'), gen_random_uuid(), 1, 'sub:line-5', 5, true, 900, 300, '2026-11-22', '2026-11-22 01:00+00');

-- Ana's literacy: one question type answered. Her spelling: a test with a mark her teacher changed, plus a first try, a second go
-- and a test she hasn't finished, which don't count.
insert into public.literacy_facts (player, fact_key, attempts, correct, run, box, last_seen) values
  (pg_temp.id('0a'), 'lit:long-i:gap', 4, 3, 2, 1, '2026-12-19 12:00+00');
insert into public.spelling_weeks (class_id, title, items) select id, 'Week 1', '[{"word": "night"}, {"word": "light"}, {"word": "bright"}]' from made;
insert into public.spelling_goes (week, student, kind, again, colour, words, finished_at)
select w.id, pg_temp.id('0a'), v.kind, v.again, 'blue', w.items, v.at::timestamptz
from public.spelling_weeks w, (values ('test', false, '2026-12-17 12:00+00'), ('first', false, '2026-12-14 01:00+00'), ('test', true, '2026-12-20 01:00+00'), ('test', false, null)) v(kind, again, at);
insert into public.spelling_answers (go, pos, typed, is_right, teacher_right)
select g.id, a.pos, a.typed, a.ok, a.said from public.spelling_goes g,
  (values (0, 'night', true, null::boolean), (1, 'lite', false, true), (2, 'brite', false, null)) a(pos, typed, ok, said);

-- ---- Who is refused ----
select pg_temp.ana();
select throws_ok($$ select public.teacher_marker_report(array[pg_temp.id('0a')]) $$, '42501', 'Only teachers can do that.', 'a pupil can''t read their own report');
select throws_ok($$ select public.teacher_school_pupils() $$, '42501', 'Only teachers can do that.', 'or the list of pupils');
select pg_temp.boss();
select throws_ok($$ select public.teacher_marker_report(array[pg_temp.id('0a')]) $$, '42501', 'That pupil isn''t at your school.', 'a teacher at another school is refused');
select is(public.teacher_school_pupils() @> '[{"realName": "zed"}]'::jsonb, true, 'and their list has their own pupil');
select is(public.teacher_school_pupils()::text ~ '(ana|ben)', false, 'but none of ours');
select pg_temp.teacher();
select throws_ok($$ select public.teacher_marker_report(array[pg_temp.id('1a')]) $$, '42501', 'That pupil isn''t at your school.', 'our teacher can''t read the other school''s pupil');
select throws_ok($$ select public.teacher_marker_report(array[pg_temp.id('0f')]) $$, '42501', 'That pupil isn''t at your school.', 'or a teacher');
select throws_ok($$ select public.teacher_marker_report((select array_agg(gen_random_uuid()) from generate_series(1, 41))) $$, '22023',
  'Ask for 40 pupils or fewer at a time.', 'or more than 40 at once');

-- ---- The pupil's own teacher ----
select set_config('test.got', public.teacher_marker_report(array[pg_temp.id('0a')])::text, true);
select is(jsonb_array_length(current_setting('test.got')::jsonb), 1, 'the teacher gets one pupil');
select is(current_setting('test.got')::jsonb -> 0 ->> 'realName', 'ana', 'by real name');
select is(current_setting('test.got')::jsonb -> 0 -> 'classes', '["Room 12"]'::jsonb, 'with their class');
select is(current_setting('test.got')::jsonb -> 0 -> 'facts',
  '[["add:3+4", 2, 2, 1, "2026-11-19"], ["mul:6x6", 2, 2, 2, "2026-11-22"], ["mul:7x8", 5, 4, 3, "2026-11-22"]]'::jsonb,
  'each answer counts once (Training answers are copied into the game record, so the fuller of the two is used); two right in a row in Training is box 2; Quick looks keys are left out');
select is(current_setting('test.got')::jsonb -> 0 -> 'literacy', '[["lit:long-i:gap", 4, 3, 1, "2026-12-20"]]'::jsonb, 'with their literacy records, on the New Zealand day');
select is(current_setting('test.got')::jsonb -> 0 -> 'spelling', '{"tests": 1, "words": 3, "right": 2, "last": "2026-12-18"}'::jsonb,
  'and only the finished spelling tests, with the teacher''s change of mark');
select is(public.teacher_marker_report(array[pg_temp.id('0b')]) -> 0 -> 'literacy', '[]'::jsonb, 'a pupil with no literacy has an empty list');
select is(public.teacher_marker_report(array[pg_temp.id('0b')]) -> 0 -> 'spelling', 'null'::jsonb, 'and no spelling');
select pg_temp.reset();
select is((select count(*)::int from public.admin_log where action = 'report' and detail ->> 'student' = pg_temp.id('0a')::text), 0, 'their own pupil is not logged');

-- ---- Another teacher at the same school ----
select pg_temp.other();
select is(jsonb_array_length(public.teacher_marker_report(array[pg_temp.id('0a'), pg_temp.id('0b')])), 2, 'a teacher who doesn''t teach them still gets the report');
select pg_temp.reset();
select is((select array_agg(detail ->> 'student' order by detail ->> 'student') from public.admin_log
           where action = 'report' and actor = pg_temp.id('0f')),
  array[pg_temp.id('0a')::text, pg_temp.id('0b')::text], 'and each view is written to the school''s log');

select * from finish();
rollback;
