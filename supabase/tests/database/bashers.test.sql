-- Sky Bashers (migration 20261221195429_bashers.sql, id bashers): saves, maths sets, the switch and the hub hooks.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh bashers, then scripts/scratch-test.sh bashers supabase/tests/database/bashers.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(37);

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
create function pg_temp.act_as_server() returns void language sql as $$
  select set_config('role', 'service_role', true), set_config('request.jwt.claims', '{"role":"service_role"}', true);
$$;
create function pg_temp.reset() returns void language sql as $$
  select set_config('role', 'postgres', true), set_config('request.jwt.claims', '', true);
$$;
create function pg_temp.id(who text) returns uuid language sql as $$ select ('00000000-0000-0000-0000-0000000000' || who)::uuid $$;

select is((select count(*)::int from public.app_settings where not bashers_enabled), 0, 'the game is on for every class to start');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.bashers_saves $$, '42501', null, 'a pupil cannot read anyone''s stash');
select throws_ok($$ select * from public.bashers_visits $$, '42501', null, '... or the visits (with their answers)');
select throws_ok($$ select public.bashers_open_visit(auth.uid()) $$, '42501', null, '... or read a visit through the server functions');
select throws_ok($$ select public.bashers_claim(auth.uid(), '123456', 0, true, 'hero') $$, '42501', null, '... or mark their own answer');
select throws_ok($$ select public.bashers_save(auth.uid(), 0, '{"text": "x"}') $$, '42501', null, '... or save their stash');
select throws_ok($$ select public.teacher_set_bashers(true) $$, null, null, 'a pupil cannot switch the game on');

-- ---- The teacher's switch ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_bashers(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select pg_temp.reset();
select is((select bashers_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, '... and it stays off');
update public.app_settings set bashers_enabled = true;

-- ---- A visit: started once, each answer marked once, closed after its last answer ----
select pg_temp.act_as_server();
select is(public.bashers_load(pg_temp.id('0a')), null, 'a new pupil has no stash yet');
select ok(public.bashers_start(pg_temp.id('0a'), '123456', '[{"answer": 4}, {"answer": 6}]'), 'a visit starts');
select ok(not public.bashers_start(pg_temp.id('0a'), '123456', '[{"answer": 4}]'), 'a seed is used once per pupil');
select is(public.bashers_open_visit(pg_temp.id('0b')), null, 'another pupil has no open visit');
select is(public.bashers_open_visit(pg_temp.id('0a')) -> 'questions', '[{"answer": 4}, {"answer": 6}]'::jsonb, 'the questions are kept as the server made them');
select is(public.bashers_claim(pg_temp.id('0a'), '123456', 0, true, 'power'), '{"finished": false, "right": 1}'::jsonb, 'an answer is marked');
select is(public.bashers_claim(pg_temp.id('0a'), '123456', 0, false, 'power'), null, '... once');
select throws_ok($$ select public.bashers_claim('00000000-0000-0000-0000-00000000000a', '123456', 1, true, 'dive') $$, '22023', null, 'only the maths moments count');
select is(public.bashers_claim(pg_temp.id('0a'), '123456', 1, false, 'hero'), '{"finished": true, "right": 1}'::jsonb, 'the last answer finishes the visit');
select is(public.bashers_open_visit(pg_temp.id('0a')), null, '... and closes it');
select is(public.bashers_load(pg_temp.id('0a')) -> 'tallies', '{"power": 1, "heal": 0, "hero": 0, "bonus": 0, "visits": 1, "days": 1}'::jsonb, 'right answers and the visit are tallied');
select ok(public.bashers_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), 'the stash saves from its version');
select ok(not public.bashers_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), '... but not from an old one');
select ok(public.bashers_save(pg_temp.id('0b'), 0, '{"text": "{}"}'), 'a first stash save lands');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'bashers' and switch_column = 'bashers_enabled' and counts_fn is not null
  and season_fn is null and keep_achievements), 'Sky Bashers is registered with its hooks');
select is(public.bashers_counts(pg_temp.id('0a')) -> 'bashers_visits', '1'::jsonb, 'its counts give the visits');
select public.game_progress_changed(pg_temp.id('0a'), 'bashers');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'bashers-first')
  and not exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'bashers-power5'), '... and First Set with it, but not Powered Up (5 needed)');

-- ---- The Golden Basher Trophy: 20 different days ----
update public.bashers_saves set days = 19 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'bashers-trophy'), 0, 'no Golden Basher Trophy at 19 days');
update public.bashers_saves set days = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'bashers-trophy'), 1, '... and the trophy on the 20th day');

-- ---- Class quests: a finished visit counts, a replaced one doesn't ----
select is((select count(*)::int from public.quest_kinds where id like 'bashers-%'), 2, 'Sky Bashers has its two class quests');
insert into public.class_quests (class_id, kind, starts_on, ends_on)
  values (current_setting('test.cls')::uuid, 'bashers-total', public.nz_day(now()), public.nz_day(now()) + 6);
select pg_temp.act_as_server();
select ok(public.bashers_start(pg_temp.id('0a'), '900001', '[{"answer": 1}]'), 'another visit starts');
select ok((public.bashers_claim(pg_temp.id('0a'), '900001', 0, false, 'heal') ->> 'finished')::boolean, '... and finishes with a wrong answer');
select ok(public.bashers_start(pg_temp.id('0a'), '900002', '[{"answer": 1}, {"answer": 2}]'), 'a third starts and is left when a fourth starts');
select ok(public.bashers_start(pg_temp.id('0a'), '900003', '[{"answer": 1}]'), '... (the fourth)');
select pg_temp.reset();
select is((select coalesce(sum(n), 0)::int from public.quest_tallies where player = pg_temp.id('0a') and measure = 'bashers_finishes'), 1, 'only the finished visit counts for the class quest');

-- ---- The teacher's read and the shared function ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_bashers_student('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read another pupil''s stash');
select pg_temp.reset();
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%bashers_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%klepto_saves%',
  'the Progress tab''s Other games column has a Sky Bashers block and still has the others');

-- ---- The boards (docs/game-guide/11-leaderboards.md), from a save copied out of the running game ----
update public.bashers_saves set stash = jsonb_build_object('text', '{"stars":{"meadow-1":3,"meadow-4":2},"coins":576,"heroes":["kiwi","woolly"],"hero":"kiwi","colours":{},"wear":{},"losses":{},"best":{"kos":6,"run":1,"streak":4,"boss":31.5}}')
  where player = pg_temp.id('0a');
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select is((select jsonb_object_agg(m, public.game_bests_board('bashers', m, 'school') #> '{rows,0,value}') from unnest(array['kos', 'streak', 'boss', 'stars']) m),
  '{"kos": 6, "streak": 4, "boss": 31.5, "stars": 5}'::jsonb, 'every board gives its number');
select pg_temp.reset();

select * from finish();
rollback;
