-- Second review (23 Dec 2026), migrations 20261223230108 and 20261223230109: a ladder place past step 200 saves; "last played"
-- sees a scored game, a Training answer and a logged maths question; the admin's "active this week" counts any of the three;
-- Training answers by pupil for the parent report; and the class's hardest questions by the page's own rule.
begin;
create extension if not exists pgtap with schema extensions;
select plan(24);

-- Out of school hours a scored game also earns homework achievements; not what this file counts.
alter table public.scored_games disable trigger homework_when_scored;

select setval(pg_get_serial_sequence('public.schools', 'id'), 1);
insert into public.schools (name) values ('Other School');
insert into public.school_domains (domain, school_id) values ('otherschool.school.nz', 2);

create function pg_temp.uid(n integer) returns uuid language sql immutable as $$
  select ('00000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid
$$;
-- School 2 (no starting class to land in). Students 101-106, teacher 201 (class A: 101-105), teacher 202 (class B: 106). 201 is also the school's admin.
insert into auth.users (id, email)
select pg_temp.uid(n), 's' || n || '@otherschool.school.nz' from generate_series(101, 106) n;
insert into auth.users (id, email) values
  (pg_temp.uid(201), 't201@otherschool.school.nz'), (pg_temp.uid(202), 't202@otherschool.school.nz');
update public.profiles set role = 'teacher' where id in (pg_temp.uid(201), pg_temp.uid(202));
update public.profiles set school_admin = true where id = pg_temp.uid(201);

create temp table emails as select id, email from auth.users;
grant select on emails to public;
create function pg_temp.as(n integer) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', pg_temp.uid(n),
           'email', (select e.email from pg_temp.emails e where e.id = pg_temp.uid(n)), 'role', 'authenticated')::text, true)
$$;
create function pg_temp.reset() returns void language sql as $$
  select set_config('role', 'postgres', true), set_config('request.jwt.claims', '', true);
$$;
create temp table made (name text primary key, id uuid);
grant all on made to authenticated;
create function pg_temp.klass(n text) returns uuid language sql as $$ select id from pg_temp.made where name = n $$;

select pg_temp.as(201);
insert into pg_temp.made values ('A', public.teacher_create_class('Room 12', 2026, 5));
select public.teacher_add_to_class(pg_temp.klass('A'), array[pg_temp.uid(101), pg_temp.uid(102), pg_temp.uid(103), pg_temp.uid(104), pg_temp.uid(105)]);
select pg_temp.as(202);
insert into pg_temp.made values ('B', public.teacher_create_class('Room 14', 2026, 5));
select public.teacher_add_to_class(pg_temp.klass('B'), array[pg_temp.uid(106)]);
select pg_temp.reset();

-- ---------------------------------------------------------------------------
-- 1. A place past step 200
-- ---------------------------------------------------------------------------
set local role service_role;
select is(public.record_ladder_place(pg_temp.uid(101), 'round-thousandth', 248), true, 'a place at step 248 saves');
select is((select rank from public.ladder_places where student_id = pg_temp.uid(101)), 248, 'with its rank');
select throws_ok(format('select public.record_ladder_place(%L, %L, 1001)', pg_temp.uid(102), 'x'), '23514', null, 'a rank past 1000 is still refused');
reset role;

-- ---------------------------------------------------------------------------
-- 2. Last played
-- ---------------------------------------------------------------------------
create function pg_temp.last(n integer) returns timestamptz language sql as $$
  select t.last_played from public.teacher_students(pg_temp.klass('A')) t where t.id = pg_temp.uid(n)
$$;
select pg_temp.as(201);
select is(pg_temp.last(102), null, 'a pupil who has done nothing has no last played');
select pg_temp.reset();

create temp table at_ as select n, date_trunc('second', now()) - make_interval(days => 20 - n) as t from generate_series(1, 3) n;
grant select on at_ to public;
create function pg_temp.at(k integer) returns timestamptz language sql as $$ select t from pg_temp.at_ where n = k $$;
-- 102: only a Training answer, 19 days ago. 103: only a logged maths question. 104: only a scored game.
insert into public.training_answers (player, batch_id, seed, fact_key, given, correct, answer_ms, typing_ms, day, answered_at, created_at)
values (pg_temp.uid(102), gen_random_uuid(), 1, 'mul:7x8', 56, true, 2000, 500, current_date, pg_temp.at(1), pg_temp.at(1));
insert into public.question_log (player, game, spot, skipped, shown_ms, at)
values (pg_temp.uid(103), 'marble', 'gate', false, 3000, pg_temp.at(2));
with p as (
  insert into public.game_points (player, game, once, points_raw) values (pg_temp.uid(104), 'weka', 'review2-test', 5) returning id
)
insert into public.scored_games (player, game, kind, game_points, result, reason, points, finished_at, nz_day)
select pg_temp.uid(104), 'weka', 'solo', p.id, 'won', 'test', 5, pg_temp.at(3), (pg_temp.at(3) at time zone 'Pacific/Auckland')::date from p
where not exists (select 1 from public.scored_games s where s.game_points = p.id);
update public.scored_games set finished_at = pg_temp.at(3) where player = pg_temp.uid(104);

select pg_temp.as(201);
select is(pg_temp.last(102), pg_temp.at(1), 'a Training answer counts as playing');
select is(pg_temp.last(103), pg_temp.at(2), 'so does a maths question in a game');
select is(pg_temp.last(104), pg_temp.at(3), 'and a scored game');
select is(pg_temp.last(105), null, 'another pupil is untouched');
select is(
  (select s ->> 'lastActive' from jsonb_array_elements(public.teacher_class_overview(pg_temp.klass('A')) -> 'students') s where s ->> 'id' = pg_temp.uid(103)::text)::timestamptz,
  pg_temp.at(2), 'Today''s last active sees a question older than 7 days');
select is(
  (select (s ->> 'lastPlayed')::timestamptz from jsonb_array_elements(public.admin_students() -> 'students') s where s ->> 'id' = pg_temp.uid(102)::text),
  pg_temp.at(1), 'the admin''s Students list has it too');
select pg_temp.reset();

-- ---------------------------------------------------------------------------
-- 3. Active this week (admin overview)
-- ---------------------------------------------------------------------------
select pg_temp.as(201);
select is((public.admin_overview() -> 'counts' ->> 'activeWeek')::integer, 0, 'nobody active in the last 7 days yet');
select pg_temp.reset();
insert into public.training_answers (player, batch_id, seed, fact_key, given, correct, answer_ms, typing_ms, day, answered_at)
select pg_temp.uid(102), gen_random_uuid(), n, 'mul:7x8', 56, true, 2000, 500, current_date, now() from generate_series(1, 3) n;
insert into public.training_answers (player, batch_id, seed, fact_key, given, correct, answer_ms, typing_ms, day, answered_at)
values (pg_temp.uid(106), gen_random_uuid(), 1, 'mul:7x8', 56, true, 2000, 500, current_date, now());
insert into public.question_log (player, game, spot, skipped, shown_ms, at)
values (pg_temp.uid(103), 'marble', 'gate', false, 3000, now()), (pg_temp.uid(102), 'marble', 'gate', true, 3000, now());
select pg_temp.as(201);
select is((public.admin_overview() -> 'counts' ->> 'activeWeek')::integer, 3, 'Training-only pupils count as active, each pupil once');
select is((public.admin_overview() -> 'counts' ->> 'shownWeek')::integer, 2, 'questions shown is still the game questions');
select is((public.admin_overview() -> 'counts' ->> 'skippedWeek')::integer, 1, 'and skipped');

-- ---------------------------------------------------------------------------
-- 4. Training answers for the parent report
-- ---------------------------------------------------------------------------
select is(
  (select (t ->> 'answered')::integer from jsonb_array_elements(public.teacher_training_answered(pg_temp.klass('A'), 7)) t where t ->> 'id' = pg_temp.uid(102)::text),
  3, 'Training answers in the days asked for (the one from 19 days ago is too old for 7 days)');
select is(
  (select (t ->> 'answered')::integer from jsonb_array_elements(public.teacher_training_answered(pg_temp.klass('A'), 28)) t where t ->> 'id' = pg_temp.uid(102)::text),
  4, 'and over 28 days');
select is(jsonb_array_length(public.teacher_training_answered(pg_temp.klass('A'), 28)), 1, 'only pupils in the class, only those with answers');
select pg_temp.as(202);
select throws_ok(format('select public.teacher_training_answered(%L, 28)', pg_temp.klass('A')), '42501', null, 'not for a class you don''t teach');
select pg_temp.as(101);
select throws_ok(format('select public.teacher_training_answered(%L, 28)', pg_temp.klass('A')), '42501', null, 'not for a pupil');
select throws_ok(format('select public.teacher_class_hardest(%L)', pg_temp.klass('A')), '42501', null, 'nor the hardest questions');
select pg_temp.reset();

-- ---------------------------------------------------------------------------
-- 5. Hardest questions: 3 or more pupils, under 75% right, in the last 28 days
-- ---------------------------------------------------------------------------
insert into public.gem_keep_facts (player, pack, fact_key, attempts, correct, avg_ms, box, last_seen)
select pg_temp.uid(n), 'generated', 'bedmas:mixed', 10, 5, 4000, 0, now() from generate_series(101, 103) n;          -- 3 pupils, 50%: in
insert into public.gem_keep_facts (player, pack, fact_key, attempts, correct, avg_ms, box, last_seen)
select pg_temp.uid(n), 'division', 'div:28/4', 4, 2, 4000, 0, now() from generate_series(101, 104) n;                -- 4 pupils, 50%, fewer wrong: in, second
insert into public.gem_keep_facts (player, pack, fact_key, attempts, correct, avg_ms, box, last_seen)
select pg_temp.uid(n), 'times-tables', 'mul:7x8', 10, 1, 4000, 0, now() from generate_series(101, 102) n;            -- only 2 pupils: out
insert into public.gem_keep_facts (player, pack, fact_key, attempts, correct, avg_ms, box, last_seen)
select pg_temp.uid(n), 'times-tables', 'mul:2x2', 4, 3, 4000, 0, now() from generate_series(101, 104) n;             -- exactly 75%: out
insert into public.gem_keep_facts (player, pack, fact_key, attempts, correct, avg_ms, box, last_seen)
select pg_temp.uid(n), 'times-tables', 'mul:6x7', 10, 0, 4000, 0, now() - interval '40 days' from generate_series(101, 104) n; -- old: out
insert into public.gem_keep_facts (player, pack, fact_key, attempts, correct, avg_ms, box, last_seen)
values (pg_temp.uid(106), 'generated', 'bedmas:mixed', 50, 0, 4000, 0, now());                                       -- another class
select pg_temp.as(201);
select is(jsonb_array_length(public.teacher_class_hardest(pg_temp.klass('A'))), 2, 'two questions meet the rule');
select is(public.teacher_class_hardest(pg_temp.klass('A')) -> 0,
  jsonb_build_object('pack', 'generated', 'key', 'bedmas:mixed', 'students', 3, 'attempts', 30, 'correct', 15),
  'the one with the most wrong answers first, any kind of question, this class only');
select is(public.teacher_class_hardest(pg_temp.klass('A')) -> 1 ->> 'key', 'div:28/4', 'then the next');
select pg_temp.as(202);
select throws_ok(format('select public.teacher_class_hardest(%L)', pg_temp.klass('A')), '42501', null, 'not for a class you don''t teach');
select pg_temp.reset();

select * from finish();
rollback;
