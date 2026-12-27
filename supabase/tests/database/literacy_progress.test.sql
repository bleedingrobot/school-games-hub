-- Literacy progress (migration 20261226143730): the subject picked, the separate records, and that maths is never touched.
begin;
create extension if not exists pgtap with schema extensions;
select plan(56);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000f', 'fin@douglaspark.school.nz');
update public.profiles set role = 'teacher' where id = '00000000-0000-0000-0000-00000000000f';

create function pg_temp.act_as(id text, email text) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', id, 'email', email, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.reset() returns void language sql as $$
  select set_config('role', 'postgres', true), set_config('request.jwt.claims', '', true);
$$;
create function pg_temp.id(who text) returns uuid language sql as $$ select ('00000000-0000-0000-0000-0000000000' || who)::uuid $$;
create function pg_temp.ana() returns void language sql as $$ select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz') $$;
create function pg_temp.fin() returns void language sql as $$ select pg_temp.act_as('00000000-0000-0000-0000-00000000000f', 'fin@douglaspark.school.nz') $$;
-- One answer, `ago` before now, in a batch of its own.
create function pg_temp.answer(is_right boolean, ago interval default '0') returns integer language sql as $$
  select public.record_literacy_answers(pg_temp.id('0f'), gen_random_uuid(),
    jsonb_build_array(jsonb_build_object('key', 'lit:long-i:ight', 'correct', is_right, 'at', (extract(epoch from now() - ago) * 1000)::bigint)))
$$;
create function pg_temp.box() returns integer language sql as $$
  select box::integer from public.literacy_facts where player = pg_temp.id('0f') and fact_key = 'lit:long-i:ight'
$$;

-- ---- Pupils ----
select pg_temp.ana();
select throws_ok($$ select public.set_my_subject('literacy') $$, '42501', null, 'literacy is not open to pupils yet');
select lives_ok($$ select public.set_my_subject('maths') $$, 'a pupil may be on maths');
select throws_ok($$ select * from public.literacy_facts $$, '42501', null, 'nobody reads the records directly');
select throws_ok($$ select * from public.literacy_subjects $$, '42501', null, 'nobody reads the subjects directly');
select throws_ok($$ select public.record_literacy_answers(auth.uid(), gen_random_uuid(), '[]') $$, '42501', null, 'nobody saves answers directly');
select throws_ok($$ select public.subject_context(auth.uid()) $$, '42501', null, 'nobody reads a context directly');
select is(public.my_literacy(), '[]'::jsonb, 'a pupil has no literacy records');

-- ---- A teacher picks Literacy ----
select pg_temp.fin();
select throws_ok($$ select public.set_my_subject('art') $$, '22023', null, 'only maths or literacy');
select lives_ok($$ select public.set_my_subject('literacy') $$, 'a teacher can pick literacy');
select pg_temp.reset();
select is(public.subject_context(pg_temp.id('0f')) ->> 'subject', 'literacy', 'games then ask literacy');
insert into public.literacy_subjects (player, subject) values (pg_temp.id('0a'), 'literacy') on conflict (player) do update set subject = 'literacy';
select is(public.subject_context(pg_temp.id('0a')), public.space_maths_context(pg_temp.id('0a')), 'a pupil always gets maths, whatever is saved');

-- ---- Saving answers ----
select pg_temp.answer(true, '3 minutes');
select pg_temp.answer(true, '2 minutes');
select is(pg_temp.box(), 1, 'two right in a row is not secure');
select pg_temp.answer(true, '1 minute');
select is(pg_temp.box(), 2, 'three right in a row is secure');
select pg_temp.answer(false);
select is(pg_temp.box(), 0, 'a miss drops it');
select is((select count(*)::integer from public.gem_keep_facts where player = pg_temp.id('0f')), 0, 'the maths records are untouched');
select is(public.record_literacy_answers(pg_temp.id('0f'), pg_temp.id('b1'), '[{"key":"lit:long-i:y-short","correct":true,"at":1766700000000}]'), 1, 'a batch counts');
select is(public.record_literacy_answers(pg_temp.id('0f'), pg_temp.id('b1'), '[{"key":"lit:long-i:y-short","correct":true,"at":1766700000000}]'), 0, 'the same batch again does not');
insert into public.maths_help_pending (player, kind) values (pg_temp.id('0f'), 'literacy');
select is(pg_temp.answer(true), 0, 'an answer after Help me changes nothing');
select is(pg_temp.answer(true), 1, 'the next one counts again');

select pg_temp.fin();
select is(jsonb_array_length(public.my_literacy()), 2, 'a teacher sees their own records');
select lives_ok($$ select public.set_my_subject('maths') $$, 'and can go back to maths');

-- ---- Inside the pages maths has (migration 20261227073900) ----
create temp table made as select public.teacher_create_class('Room 12', 2026, null) as id;
grant all on made to authenticated;
select throws_ok($$ select public.literacy_open_class((select id from made), true) $$, '42501', null, 'only a school admin opens literacy to a class');
select pg_temp.reset();
delete from public.class_members where student_id = pg_temp.id('0a');
insert into public.class_members (class_id, student_id) select id, pg_temp.id('0a') from made;
update public.profiles set school_admin = true where id = pg_temp.id('0f');
select pg_temp.ana();
select throws_ok($$ select public.teacher_class_literacy((select id from made)) $$, '42501', null, 'a pupil cannot open the class''s literacy');
select throws_ok($$ select public.literacy_open_class((select id from made), true) $$, '42501', null, 'nor turn it on');
select is(public.my_literacy_ladder(), null, 'nor have a ladder while it is off');
select is(public.my_home_page() -> 'literacy', 'false'::jsonb, 'the home page says it is off');
select pg_temp.fin();
select is(public.teacher_class_literacy((select id from made)) -> 'open', 'false'::jsonb, 'off until someone turns it on');
select lives_ok($$ select public.literacy_open_class((select id from made), true) $$, 'a school admin can turn it on');
select pg_temp.ana();
select is(public.my_home_page() -> 'literacy', 'true'::jsonb, 'then the home page says so');
select lives_ok($$ select public.set_my_subject('literacy') $$, 'and the pupil can pick it');

-- A literacy focus and a maths focus side by side: each subject follows its own.
select pg_temp.fin();
select is(public.teacher_set_maths_focus((select id from made), 'class', null, array['tables-3'], false, 'week'), 1, 'a maths focus');
select is(public.teacher_set_maths_focus((select id from made), 'class', null, array['lit-long-i'], true, 'week'), 1, 'and a later literacy one');
select throws_ok($$ select public.teacher_set_maths_focus((select id from made), 'class', null, array['tables-3', 'lit-long-i'], false, 'week') $$, '23514', null, 'never both in one');
select pg_temp.reset();
select is(public.maths_focus_of(pg_temp.id('0a')) -> 'skills', '["tables-3"]'::jsonb, 'maths keeps its own focus');
select is(public.subject_context(pg_temp.id('0a')) -> 'focus' -> 'skills', '["lit-long-i"]'::jsonb, 'literacy games follow theirs');

-- Counted, but never as maths.
select public.record_literacy_answers(pg_temp.id('0a'), gen_random_uuid(), (select jsonb_agg(jsonb_build_object('key', 'lit:long-i:ight', 'correct', true, 'at', (extract(epoch from now()) * 1000)::bigint)) from generate_series(1, 3)));
select is((select answered || '/' || correct from public.answer_totals where source = 'literacy'), '3/3', 'a pupil''s answers join the school total');
select is(public.space_maths_context(pg_temp.id('0a')) -> 'facts', '[]'::jsonb, 'and their maths records stay empty');
select pg_temp.fin();
select is(public.teacher_class_literacy((select id from made)) #> '{students,0,week}', '[["lit:long-i:ight", 3, 3]]'::jsonb, 'the teacher sees the week');
select is(public.teacher_class_literacy((select id from made)) #> '{students,0,secured}', '["lit:long-i:ight"]'::jsonb, 'and what became secure');
select is(public.teacher_maths_week((select id from made)) -> '00000000-0000-0000-0000-00000000000a' -> 'answers', null, 'the maths week does not count it');
select public.literacy_open_class((select id from made), false);
select pg_temp.reset();
select is(public.subject_context(pg_temp.id('0a')), public.space_maths_context(pg_temp.id('0a')), 'turned off, games ask maths again');
-- ---- Apart from maths in the teacher's reports, and in Help me (migration 20261227110144) ----
select pg_temp.reset();
delete from public.maths_help_pending;
select pg_temp.ana();
select is(public.log_questions(jsonb_build_array(
  jsonb_build_object('game', 'bite', 'spot', 'Pit stop', 'skipped', false, 'ms', 900, 'at', (extract(epoch from now()) * 1000)::bigint, 'literacy', true),
  jsonb_build_object('game', 'bite', 'spot', 'Pit stop', 'skipped', false, 'ms', 900, 'at', (extract(epoch from now()) * 1000)::bigint))), 2, 'both questions are noted');
select pg_temp.reset();
select is((select count(*)::integer from public.question_log where player = pg_temp.id('0a') and literacy), 1, '... one of them as literacy');
insert into public.maths_help_pending (player, kind) values (pg_temp.id('0a'), 'literacy');
select is(public.record_fact_answers(pg_temp.id('0a'), 'mul', gen_random_uuid(),
  jsonb_build_array(jsonb_build_object('key', 'mul:6x7', 'correct', true, 'ms', 900, 'at', (extract(epoch from now()) * 1000)::bigint)), 3000, 3, 4), 1, 'help on a literacy question leaves the next maths answer to count');
update public.maths_help_pending set kind = 'array' where player = pg_temp.id('0a');
select is(public.record_literacy_answers(pg_temp.id('0a'), gen_random_uuid(),
  jsonb_build_array(jsonb_build_object('key', 'lit:long-i:ight', 'correct', true, 'at', (extract(epoch from now()) * 1000)::bigint))), 1, '... and the other way round');

-- ---- A student's own literacy focus (migration 20261227124001) ----
select pg_temp.ana();
select throws_ok($$ select public.set_my_literacy_focus(array['lit-long-i']) $$, '42501', null, 'no pick while literacy is off for the class');
select pg_temp.fin();
select public.literacy_open_class((select id from made), true);
select pg_temp.ana();
select throws_ok($$ select public.set_my_literacy_focus(array['tables-3']) $$, '23514', null, 'never a maths skill');
select is(public.set_my_literacy_focus(array['lit-short-a'], true) #> '{own,skills}', '["lit-short-a"]'::jsonb, 'a student picks their own');
select is(public.my_literacy_ladder() #>> '{focus,source}', 'teacher-class', 'the teacher''s focus still comes first');
select throws_ok($$ select * from public.student_literacy_focus $$, '42501', null, 'nobody reads the picks directly');
select pg_temp.reset();
update public.maths_focuses set ended_at = now() where skills[1] like 'lit-%';
select is(public.subject_context(pg_temp.id('0a')) -> 'focus' ->> 'source', 'student', 'then the games follow their pick');
select is(public.maths_focus_of(pg_temp.id('0a')) ->> 'source', 'teacher-class', 'and maths is not touched');
select pg_temp.fin();
select is(public.teacher_class_literacy((select id from made)) #>> '{students,0,focus,source}', 'student', 'the teacher sees it is their own');
select is(public.teacher_class_literacy((select id from made)) #>> '{students,0,month}', '4', 'and four weeks of answers');
select public.teacher_set_students_choose_focus(false, (select id from made));
select pg_temp.ana();
select is(public.my_literacy_ladder() -> 'focus', 'null'::jsonb, 'the class switch turns it off');
select is(public.set_my_literacy_focus(null) -> 'own', 'null'::jsonb, 'and going back to auto always works');

select * from finish();
rollback;
