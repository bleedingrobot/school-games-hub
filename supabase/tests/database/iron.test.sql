-- Iron Thunder (migration 20261202051952_iron.sql, id iron): progress, races, kept questions, marked answers, the switch, the
-- hub row, the 8 races a day and Reset my turns. Pupils can't read or change any of it directly except my_iron(); the server
-- function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh iron, then scripts/scratch-test.sh iron supabase/tests/database/iron.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(36);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
update public.profiles set role = 'teacher', school_admin = true where id = '00000000-0000-0000-0000-00000000000e';
select set_config('test.cls', (select default_class::text from public.schools where id = 1), true);
insert into public.class_teachers (class_id, teacher_id) values (current_setting('test.cls')::uuid, '00000000-0000-0000-0000-00000000000e') on conflict do nothing;

create function pg_temp.act_as(id text, email text) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', id, 'email', email, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.reset() returns void language sql as $$
  select set_config('role', 'postgres', true), set_config('request.jwt.claims', '', true);
$$;
create function pg_temp.id(who text) returns uuid language sql as $$ select ('00000000-0000-0000-0000-0000000000' || who)::uuid $$;
-- Starts a race (seed) and finishes it in a place: the status.
create function pg_temp.race(who text, seed integer, place integer, steps integer default 5000, unlimited boolean default false)
returns text language sql as $$
  select public.iron_store_race(pg_temp.id(who), seed, '{"track":"testyard"}'::jsonb, '[{"slot":0},{"slot":1}]'::jsonb)::text ||
         (public.record_iron_finish(pg_temp.id(who), seed, place, steps, 900, 10 + case place when 1 then 8 when 2 then 5 when 3 then 3 else 0 end,
           case when place <= 3 then 4 else 2 end, '0.0.4', unlimited) ->> 'status')
$$;

-- ---- On for every class, and in the hub's list ----
select is((select bool_and(iron_enabled) from public.app_settings), true, 'the game is on everywhere (the code switch holds it back)');
select ok(exists (select 1 from public.hub_games where id = 'iron' and switch_column = 'iron_enabled' and counts_fn is not null
  and rules_fn is not null and last_played_fn is not null and turns_reset_fn = 'public.iron_reset_turns(uuid)'::regprocedure),
  'it is in hub_games with its switch, counts, rules, last played and Reset my turns');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.iron_progress $$, '42501', null, 'a pupil cannot read anyone''s progress');
select throws_ok($$ select * from public.iron_races $$, '42501', null, '... or the races');
select throws_ok($$ select * from public.iron_questions $$, '42501', null, '... or the kept questions');
select throws_ok($$ select * from public.iron_answers $$, '42501', null, '... or the marked answers');
select throws_ok($$ select public.iron_load(auth.uid()) $$, '42501', null, '... or load through the server function');
select throws_ok($$ select public.iron_load_race(auth.uid(), 5) $$, '42501', null, '... or load a race''s questions');
select throws_ok($$ select public.iron_claim_answer(auth.uid(), 5, 0, 1, true, true) $$, '42501', null, '... or mark an answer');
select throws_ok($$ select public.iron_store_race(auth.uid(), 5, '{}', '[]') $$, '42501', null, '... or start a race');
select throws_ok($$ select public.record_iron_finish(auth.uid(), 5, 1, 100, 30, 18, 4, '', true) $$, '42501', null, '... or save a finish');
select throws_ok($$ select public.iron_reset_turns(auth.uid()) $$, '42501', null, '... or reset their races');
select throws_ok($$ select public.teacher_set_iron(false) $$, null, null, 'a pupil cannot switch the game off');
select is(public.my_iron() ->> 'races', '0', 'a pupil can read their own Iron Thunder');
select pg_temp.reset();
set local role anon;
select throws_ok($$ select * from public.iron_progress $$, '42501', null, 'signed out: no progress');
select throws_ok($$ select public.my_iron() $$, '42501', null, '... and not even my_iron');
reset role;

-- ---- The teacher's switch and Unlimited today ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_iron(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off for the class');
select throws_ok($$ select public.teacher_set_iron(null, current_setting('test.cls')::uuid) $$, '22023', null, 'a setting must be given');
select lives_ok($$ select public.teacher_set_unlimited_today('iron', true, current_setting('test.cls')::uuid) $$, 'Unlimited today takes iron');
select lives_ok($$ select public.teacher_set_unlimited_today('neonjump', true, current_setting('test.cls')::uuid) $$, '... and still takes neonjump');
select pg_temp.reset();
select is((select iron_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, '... the switch stays off');

-- ---- Answers: each slot marked once, only while the race runs ----
select public.iron_store_race(pg_temp.id('0a'), 77, '{"track":"testyard"}', '[{"slot":0}]');
select is(public.iron_claim_answer(pg_temp.id('0a'), 77, 0, 56, true, true), true, 'a crate''s answer is marked');
select is(public.iron_claim_answer(pg_temp.id('0a'), 77, 0, 12, false, false), false, '... once');
select is(public.iron_claim_answer(pg_temp.id('0b'), 77, 1, 56, true, true), false, 'not on another pupil''s race');
select is(public.iron_load_race(pg_temp.id('0a'), 77) -> 'answered' -> '0' ->> 'right', 'true', 'the race keeps the mark');
select is(public.iron_load_race(pg_temp.id('0b'), 77), null, '... and another pupil can''t load it');

-- ---- Finishes and the 8 a day ----
select is(public.record_iron_finish(pg_temp.id('0a'), 77, 1, 4000, 900, 18, 4, '0.0.4', false) ->> 'status', 'best', 'a first finish is the best');
select is(public.record_iron_finish(pg_temp.id('0a'), 77, 1, 3000, 900, 18, 4, '0.0.4', false) ->> 'status', 'duplicate', 'a race counts once');
select is(public.iron_claim_answer(pg_temp.id('0a'), 77, 1, 56, true, true), false, 'no answers after the finish');
select is(pg_temp.race('0a', 101, 5, 5000) || pg_temp.race('0a', 102, 2, 4500) || pg_temp.race('0a', 103, 8) || pg_temp.race('0a', 104, 8)
  || pg_temp.race('0a', 105, 8) || pg_temp.race('0a', 106, 8) || pg_temp.race('0a', 107, 8),
  'truesavedtruesavedtruesavedtruesavedtruesavedtruesavedtruesaved', 'races 2 to 8 are saved');
select is(pg_temp.race('0a', 108, 1), 'truedone-today', 'the 9th race today is refused');
select is(pg_temp.race('0a', 109, 1, 3900, true), 'truebest', '... unless the class has Unlimited today');
select is(public.iron_load(pg_temp.id('0a')) - 'best', '{"coins": 111, "races": 9, "wins": 2, "podiums": 3, "today": 9}'::jsonb,
  'coins, races, wins, podiums and today add up');
select is((select sum(points_raw)::integer from public.game_points where player = pg_temp.id('0a') and game = 'iron'), 4 + 2 + 4 + 2 * 5 + 0,
  'points for the day''s 8 (4 a podium, 2 a race), none for the extra one');
select is(public.iron_reset_turns(pg_temp.id('0a')), 'Iron Thunder', 'Reset my turns names the game');
select is(public.iron_load(pg_temp.id('0a')) ->> 'today', '0', '... and today''s races go back to 0');

select * from finish();
rollback;
