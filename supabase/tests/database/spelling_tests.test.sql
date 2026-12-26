-- Weekly spelling tests (docs/plans/spelling-tests/PLAN.md): who may do what, that a test never shows its words before it is
-- finished, the marking, words coming back, second goes, and a teacher's change of mark.
-- Run with: npm run test:db, or scripts/plain-db.sh test supabase/tests/database/spelling_tests.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(53);

select setval(pg_get_serial_sequence('public.schools', 'id'), 1);
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz'),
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
create function pg_temp.ben() returns void language sql as $$ select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz') $$;
create function pg_temp.teacher() returns void language sql as $$ select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'mr.teacher@douglaspark.school.nz') $$;
create function pg_temp.other() returns void language sql as $$ select pg_temp.act_as('00000000-0000-0000-0000-00000000000f', 'ms.other@douglaspark.school.nz') $$;
-- A word as the teacher's screen sends it.
create function pg_temp.w(word text, colours text) returns jsonb language sql as $$
  select jsonb_build_object('word', word, 'parts', jsonb_build_array(word), 'sentence', 'Here it is.', 'clip', 'c' || substr(md5(word), 1, 10),
                            'say', 's' || substr(md5(word), 1, 10), 'colours', to_jsonb(string_to_array(colours, ',')))
$$;

select pg_temp.teacher();
create temp table made as select public.teacher_create_class('Room 12', 2026, null) as id;
grant all on made to authenticated;
create temp table kept (k text primary key, v jsonb);
grant all on kept to authenticated;
reset role;
insert into public.class_members (class_id, student_id) select id, '00000000-0000-0000-0000-00000000000a'::uuid from made
  on conflict do nothing;

-- ---- The marking ----
select ok(public.spelling_is_right('knight', ' Knight '), 'capitals and spare spaces do not matter');
select ok(public.spelling_is_right('dog''s bowl', 'dog’s  bowl'), 'a curly apostrophe is an apostrophe');
select ok(not public.spelling_is_right('August', 'august'), 'a word that needs its capital needs it');
select ok(not public.spelling_is_right('whānau', 'whanau'), 'a macron is part of the spelling');

-- ---- Setting a week ----
select pg_temp.other();
select throws_ok($$ select public.spelling_class((select id from made)) $$, '42501', null, 'a teacher cannot see another teacher''s class');
select throws_ok($$ select public.spelling_week_save((select id from made), null, jsonb_build_object('title', 'x', 'items', jsonb_build_array(pg_temp.w('knee', 'blue')))) $$, '42501', null, 'or set it a week');
select pg_temp.ana();
select throws_ok($$ select public.spelling_class((select id from made)) $$, '42501', null, 'a student cannot open the teacher''s tab');
select pg_temp.teacher();
select throws_ok($$ select public.spelling_week_save((select id from made), null, '{"title": "Bad", "items": [{"word": "<b>"}]}') $$, '22023', null, 'a word that is not a word is refused');
insert into kept select 'week', to_jsonb(public.spelling_week_save((select id from made), null, jsonb_build_object('title', 'Silent letters', 'practice', 'Y6 SPL.P1', 'year', 6, 'week', 1,
  'firstTry', true, 'items', jsonb_build_array(pg_temp.w('knee', 'green,blue'), pg_temp.w('knight', 'blue'), pg_temp.w('knowledge', 'red')))));
create function pg_temp.wk() returns bigint language sql as $$ select (v #>> '{}')::bigint from kept where k = 'week' $$;
select is(jsonb_array_length(public.spelling_class((select id from made)) -> 'weeks'), 1, 'the week is on the class''s tab');

-- ---- Closed to students until an admin opens it ----
select pg_temp.ana();
select is(jsonb_array_length(public.my_spelling() -> 'weeks'), 0, 'a student sees nothing while the class is not open');
select throws_ok($$ select public.spelling_start(pg_temp.wk(), 'first') $$, '42501', null, 'and cannot start it');
select pg_temp.teacher();
select throws_ok($$ select public.spelling_open_class((select id from made), true) $$, '42501', null, 'an ordinary teacher cannot open it to students');
insert into kept select 'try', public.spelling_start(pg_temp.wk(), 'test', 'red');
select is(jsonb_array_length((select v from kept where k = 'try') -> 'words'), 1, 'a teacher can try it as a red student, before it is open');
reset role;
update public.profiles set school_admin = true where id = '00000000-0000-0000-0000-00000000000e';
select pg_temp.teacher();
select lives_ok($$ select public.spelling_open_class((select id from made), true) $$, 'a school admin opens it');

-- ---- The first try ----
select pg_temp.ana();
select ok(public.my_spelling_waiting() and (public.my_home_page() ->> 'spelling')::boolean, 'now the student has spelling, and the home page says so');
insert into kept select 'first', public.spelling_start(pg_temp.wk(), 'first', 'red');
select is(jsonb_array_length((select v from kept where k = 'first') -> 'words'), 2, 'a student gets their own list, whatever colour they ask for');
select ok((select v from kept where k = 'first')::text !~ 'knee|knight|"parts"|blue', 'and is not sent the words, their parts or the colour');
select throws_ok($$ select public.spelling_start(pg_temp.wk(), 'test') $$, '55000', null, 'the test waits for the teacher');
-- Answer: "knee" right, the other wrong. The clip says which place is which.
create function pg_temp.pos(which text, word text) returns integer language sql as $$
  select (x.n - 1)::int from kept, jsonb_array_elements(kept.v -> 'words') with ordinality as x(item, n)
  where kept.k = which and x.item ->> 'clip' = 'c' || substr(md5(word), 1, 10) $$;
create function pg_temp.go(which text) returns bigint language sql as $$ select (v ->> 'id')::bigint from kept where k = which $$;
select is(public.spelling_save(pg_temp.go('first'), pg_temp.pos('first', 'knee'), 'knee'), 'ok', 'an answer saves without saying if it is right');
select 'saved: ' || public.spelling_save(pg_temp.go('first'), pg_temp.pos('first', 'knight'), 'nite');
select is(public.spelling_start(pg_temp.wk(), 'first') ->> 'id', (select v ->> 'id' from kept where k = 'first'), 'starting again carries on with the same one');
select is((public.spelling_finish(pg_temp.go('first')) -> 'words' -> pg_temp.pos('first', 'knight') ->> 'right')::boolean, false, 'finishing shows the marks');
select is(public.spelling_save(pg_temp.go('first'), 0, 'x'), 'done', 'and nothing changes after that');
select is(jsonb_path_query_array(public.my_spelling(), '$.weeks[0].practice[*].word'), '["knight"]'::jsonb, 'only the missed word is practised');
select lives_ok($$ select public.spelling_practise(pg_temp.wk(), 'knight') $$, 'a practised word is noted');

-- ---- The test ----
select pg_temp.ben();
select is(public.spelling_save(pg_temp.go('first'), 0, 'x'), 'not-yours', 'another student cannot write in it');
select pg_temp.teacher();
select throws_ok($$ select public.spelling_week_save((select id from made), pg_temp.wk(), jsonb_build_object('title', 'x', 'items', jsonb_build_array(pg_temp.w('knee', 'blue')))) $$, '55000', null, 'the words cannot change once students have started');
select public.spelling_week_stage(pg_temp.wk(), 'test');
select pg_temp.ana();
select is(public.my_spelling() -> 'weeks' -> 0 -> 'practice', '[]'::jsonb, 'practice is shut while the test is open');
insert into kept select 'test', public.spelling_start(pg_temp.wk(), 'test');
select 'saved: ' || public.spelling_save(pg_temp.go('test'), pg_temp.pos('test', 'knee'), 'nee');
select is(public.spelling_finish(pg_temp.go('test')) ->> 'done', 'true', 'a word never reached counts as left blank');
select is(public.my_spelling() -> 'toWin', '["knee", "knight"]'::jsonb, 'missed words wait to be won back');

-- ---- The teacher marks, and a second go ----
select pg_temp.teacher();
select public.spelling_change_mark(pg_temp.go('test'), pg_temp.pos('test', 'knee'), true);
select public.spelling_let_again(pg_temp.wk(), '00000000-0000-0000-0000-00000000000a');
select public.spelling_week_stage(pg_temp.wk(), 'closed');
select is(jsonb_array_length(public.spelling_results(pg_temp.wk()) -> 0 -> 'goes'), 3, 'both tests and the first try are kept');
select pg_temp.ana();
select is(public.my_spelling() -> 'toWin', '["knight"]'::jsonb, 'a changed mark takes the word off the list');
select is(public.spelling_start(pg_temp.wk(), 'test') ->> 'again', 'true', 'a second go works after the test has closed');

-- ---- Next week: the missed word comes back ----
reset role;
update public.spelling_goes set finished_at = finished_at - interval '7 days' where finished_at is not null;
select pg_temp.teacher();
insert into kept select 'week2', to_jsonb(public.spelling_week_save((select id from made), null, jsonb_build_object('title', 'Two', 'firstTry', false,
  'items', jsonb_build_array(pg_temp.w('scene', 'green,blue,red')))));
select public.spelling_week_stage((select (v #>> '{}')::bigint from kept where k = 'week2'), 'test');
select pg_temp.ana();
insert into kept select 'test2', public.spelling_start((select (v #>> '{}')::bigint from kept where k = 'week2'), 'test');
select is(jsonb_array_length((select v from kept where k = 'test2') -> 'words'), 2, 'the missed word is in the next test');
select 'saved: ' || public.spelling_save(pg_temp.go('test2'), pg_temp.pos('test2', 'knight'), 'knight');
select public.spelling_finish(pg_temp.go('test2'));
reset role;
select is((select due from public.spelling_comebacks('00000000-0000-0000-0000-00000000000a') where word = 'knight'), false, 'right once: it rests for three weeks');
update public.spelling_goes set finished_at = finished_at - interval '22 days' where student = '00000000-0000-0000-0000-00000000000a' and kind = 'test' and finished_at is not null;
select is((select due from public.spelling_comebacks('00000000-0000-0000-0000-00000000000a') where word = 'knight'), true, 'then it comes back once more');

-- ---- The daily plan ----
-- Last Monday: all five days are open whatever day this runs on. Next Monday: none is.
create function pg_temp.monday(weeks integer) returns text language sql as $$
  select (date_trunc('week', now() at time zone 'Pacific/Auckland')::date + 7 * weeks)::text $$;
select pg_temp.teacher();
select throws_ok($$ select public.spelling_week_save((select id from made), null, jsonb_build_object('title', 'x', 'items', jsonb_build_array(pg_temp.w('a', 'blue')),
  'days', '["build", "first", null, null, "test"]'::jsonb, 'starts', '2026-12-28')) $$, '22023', null, 'the first try cannot come after another day');
select throws_ok($$ select public.spelling_week_save((select id from made), null, jsonb_build_object('title', 'x', 'items', jsonb_build_array(pg_temp.w('a', 'blue')),
  'days', '["build", null, null, null, "test"]'::jsonb, 'starts', (pg_temp.monday(0)::date + 1)::text)) $$, '22023', null, 'a plan starts on a Monday');
insert into kept select 'week3', to_jsonb(public.spelling_week_save((select id from made), null, jsonb_build_object('title', 'Planned', 'firstTry', false,
  'days', '["first", "build", "game", null, "test"]'::jsonb, 'starts', pg_temp.monday(-1),
  'items', jsonb_build_array(pg_temp.w('ghost', 'blue'), pg_temp.w('gnome', 'blue')))));
insert into kept select 'week4', to_jsonb(public.spelling_week_save((select id from made), null, jsonb_build_object('title', 'Later',
  'days', '["first", "build", "game", "sentence", "test"]'::jsonb, 'starts', pg_temp.monday(1), 'items', jsonb_build_array(pg_temp.w('ghost', 'blue')))));
create function pg_temp.wk(which text) returns bigint language sql as $$ select (v #>> '{}')::bigint from kept where k = which $$;
create function pg_temp.mine(which text) returns jsonb language sql as $$
  select x from jsonb_array_elements(public.my_spelling() -> 'weeks') x where (x ->> 'id')::bigint = pg_temp.wk(which) $$;
select pg_temp.ana();
select is(pg_temp.mine('week4'), null, 'a week is not shown before its Monday');
select is(jsonb_path_query_array(pg_temp.mine('week3'), '$.days[*].activity'), '["first", "build", "game", "test"]'::jsonb, 'a student sees the days that have something on them');
select is(pg_temp.mine('week3') -> 'practice', '[]'::jsonb, 'and no words before the first try');
insert into kept select 'first3', public.spelling_start(pg_temp.wk('week3'), 'first');
select 'saved: ' || public.spelling_save(pg_temp.go('first3'), pg_temp.pos('first3', 'ghost'), 'ghost');
select 'finished: ' || (public.spelling_finish(pg_temp.go('first3')) ->> 'done');
select is(jsonb_path_query_array(pg_temp.mine('week3'), '$.practice[*] ? (@.missed == true).word'), '["gnome"]'::jsonb, 'the missed word is marked');
select is(jsonb_array_length(pg_temp.mine('week3') -> 'practice'), 2, 'and the rest of the list comes too');
select lives_ok($$ select public.spelling_day_done(pg_temp.wk('week3'), 1) $$, 'a day can be finished late');
select throws_ok($$ select public.spelling_day_done(pg_temp.wk('week3'), 3) $$, '22023', null, 'a day with nothing on it cannot');
select throws_ok($$ select public.spelling_day_done(pg_temp.wk('week3'), 4) $$, '22023', null, 'nor can the test');
select throws_ok($$ select public.spelling_day_done(pg_temp.wk('week4'), 1) $$, '22023', null, 'nor a day that has not come yet');
select is(jsonb_path_query_array(pg_temp.mine('week3'), '$.days[*].done'), '[true, true, false, false]'::jsonb, 'done days are ticked');
select throws_ok($$ select public.spelling_week_days(pg_temp.wk('week3'), null, null) $$, '42501', null, 'a student cannot change the plan');
select pg_temp.ben();
select throws_ok($$ select public.spelling_day_done(pg_temp.wk('week3'), 1) $$, '42501', null, 'someone outside the class cannot finish a day');
select pg_temp.teacher();
select lives_ok($$ select public.spelling_day_done(pg_temp.wk('week3'), 2) $$, 'a teacher trying a day out is let through');
select is(jsonb_path_query_array(public.spelling_results(pg_temp.wk('week3')), '$[*].days'), '[[1]]'::jsonb, 'and leaves no mark: the teacher sees who did what');
select lives_ok($$ select public.spelling_week_days(pg_temp.wk('week3'), '[null, "sentence", "practice", "build", null]', pg_temp.monday(-1)) $$, 'days can be swapped after students have started');
select pg_temp.ana();
select is(jsonb_path_query_array(pg_temp.mine('week3'), '$.days[*].done'), '[true, false, false]'::jsonb, 'and a day already done stays done');

select * from finish();
rollback;
