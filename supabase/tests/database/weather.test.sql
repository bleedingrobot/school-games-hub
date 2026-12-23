-- Tiny Weather (migration 20261223205638_weather.sql, id weather): saves, maths sets, the switch and the hub hooks.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh weather, then scripts/scratch-test.sh weather supabase/tests/database/weather.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(51);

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

select is((select count(*)::int from public.app_settings where not weather_enabled), 0, 'the game is on for every class to start');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.weather_saves $$, '42501', null, 'a pupil cannot read anyone''s stash');
select throws_ok($$ select * from public.weather_visits $$, '42501', null, '... or the visits (with their answers)');
select throws_ok($$ select public.weather_open_visit(auth.uid()) $$, '42501', null, '... or read a visit through the server functions');
select throws_ok($$ select public.weather_claim(auth.uid(), '123456', 0, true, 'friend') $$, '42501', null, '... or mark their own answer');
select throws_ok($$ select public.weather_save(auth.uid(), 0, '{"text": "x"}') $$, '42501', null, '... or save their stash');
select throws_ok($$ select public.weather_finish(auth.uid(), 1, 0, null) $$, '42501', null, '... or finish a level themselves');
select throws_ok($$ select public.teacher_set_weather(true) $$, null, null, 'a pupil cannot switch the game on');

-- ---- The teacher's switch ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_weather(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select pg_temp.reset();
select is((select weather_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, '... and it stays off');
update public.app_settings set weather_enabled = true;

-- ---- A visit: started once, each answer marked once, closed after its last answer ----
select pg_temp.act_as_server();
select is(public.weather_load(pg_temp.id('0a')), null, 'a new pupil has no stash yet');
select ok(public.weather_start(pg_temp.id('0a'), '123456', '[{"answer": 4}, {"answer": 6}]'), 'a visit starts');
select ok(not public.weather_start(pg_temp.id('0a'), '123456', '[{"answer": 4}]'), 'a seed is used once per pupil');
select is(public.weather_open_visit(pg_temp.id('0b')), null, 'another pupil has no open visit');
select is(public.weather_open_visit(pg_temp.id('0a')) -> 'questions', '[{"answer": 4}, {"answer": 6}]'::jsonb, 'the questions are kept as the server made them');
select is(public.weather_claim(pg_temp.id('0a'), '123456', 0, true, 'drink'), '{"finished": false, "right": 1}'::jsonb, 'an answer is marked');
select is(public.weather_claim(pg_temp.id('0a'), '123456', 0, false, 'drink'), null, '... once');
select throws_ok($$ select public.weather_claim('00000000-0000-0000-0000-00000000000a', '123456', 1, true, 'gem') $$, '22023', null, 'only the maths moments count');
select is(public.weather_claim(pg_temp.id('0a'), '123456', 1, false, 'friend'), '{"finished": true, "right": 1}'::jsonb, 'the last answer finishes the visit');
select is(public.weather_open_visit(pg_temp.id('0a')), null, '... and closes it');
select is(public.weather_load(pg_temp.id('0a')) -> 'tallies', '{"drink": 1, "rainbow": 0, "again": 0, "friend": 0, "bonus": 0, "visits": 1, "days": 1, "finishes": 0, "finishDays": 0}'::jsonb, 'right answers and the visit are tallied');
select ok(public.weather_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), 'the stash saves from its version');
select ok(not public.weather_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), '... but not from an old one');
select ok(public.weather_save(pg_temp.id('0b'), 0, '{"text": "{}"}'), 'a first stash save lands');

-- ---- Levels: in order, the day's new ones, the gap ----
select is(public.weather_finish(pg_temp.id('0a'), 2, 0, 2), '{"result": "order", "level": 0, "used": 0}'::jsonb, 'level 2 is shut until level 1 is finished');
select is(public.weather_finish(pg_temp.id('0a'), 1, 15000, 2), '{"result": "ok", "level": 1, "used": 1}'::jsonb, 'a first finish counts');
select is(public.weather_finish(pg_temp.id('0a'), 2, 15000, 2), '{"result": "soon", "level": 1, "used": 1}'::jsonb, '... but not another straight after');
select is(public.weather_finish(pg_temp.id('0a'), 2, 0, 2), '{"result": "ok", "level": 2, "used": 2}'::jsonb, 'the second new level of the day');
select is(public.weather_finish(pg_temp.id('0a'), 3, 0, 2), '{"result": "today", "level": 2, "used": 2}'::jsonb, '... and no third');
select is(public.weather_finish(pg_temp.id('0a'), 1, 0, 2), '{"result": "ok", "level": 2, "used": 2}'::jsonb, 'replays are free');
select is(public.weather_finish(pg_temp.id('0a'), 3, 0, null), '{"result": "ok", "level": 3, "used": 3}'::jsonb, 'an unlimited day has no cap');
select throws_ok($$ select public.weather_finish('00000000-0000-0000-0000-00000000000a', 37, 0, null) $$, '22023', null, 'there are 36 forecasts');
select pg_temp.reset();
update public.weather_saves set level_day = level_day - 1 where player = pg_temp.id('0a');
select pg_temp.act_as_server();
select is(public.weather_finish(pg_temp.id('0a'), 4, 0, 2), '{"result": "ok", "level": 4, "used": 1}'::jsonb, 'a new day starts again');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'weather' and switch_column = 'weather_enabled' and counts_fn is not null
  and season_fn is null and keep_achievements and turns_reset_fn is not null), 'Tiny Weather is registered with its hooks');
select is(public.weather_counts(pg_temp.id('0a')) -> 'weather_visits', '1'::jsonb, 'its counts give the visits');
select public.game_progress_changed(pg_temp.id('0a'), 'weather');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'weather-first')
  and not exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'weather-rainbow5'), '... and First Forecast with it, but not Rainbow Maker (5 needed)');
select is(public.weather_counts(pg_temp.id('0a')) -> 'weather_forecasts', '4'::jsonb, '... and the forecasts finished');
select is(public.weather_reset_turns(pg_temp.id('0a')), 'Tiny Weather', 'Reset my turns clears today''s new levels');
select is((select level_today from public.weather_saves where player = pg_temp.id('0a')), 0, '... to 0');
select ok('weather' = any (public.century_turns_games()), 'Bonus Turns Days can be for Tiny Weather');
select ok(pg_get_functiondef('public.teacher_set_unlimited_today(text, boolean, uuid)'::regprocedure) like '%''weather''%', '... and so can Unlimited today');

-- ---- The Golden Cloud Trophy: all 36 forecasts ----
update public.weather_saves set level = 35 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'weather-trophy'), 0, 'no Golden Cloud Trophy at 35 forecasts');
update public.weather_saves set level = 36 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'weather-trophy'), 1, '... and the trophy at 36');

-- ---- Class quests: a counted finish counts ----
select is((select count(*)::int from public.achievement_types where game = 'weather'), 10, 'Tiny Weather has its ten achievements');
select is((select count(*)::int from public.quest_kinds where id like 'weather-%'), 2, 'Tiny Weather has its two class quests');
insert into public.class_quests (class_id, kind, starts_on, ends_on)
  values (current_setting('test.cls')::uuid, 'weather-total', public.nz_day(now()), public.nz_day(now()) + 6);
select pg_temp.act_as_server();
select is(public.weather_finish(pg_temp.id('0a'), 7, 0, null) ->> 'result', 'ok', 'a replay is finished');
select is(public.weather_finish(pg_temp.id('0a'), 8, 15000, null) ->> 'result', 'soon', '... and one too soon after it');
select pg_temp.reset();
select is((select coalesce(sum(n), 0)::int from public.quest_tallies where player = pg_temp.id('0a') and measure = 'weather_finishes'), 1, 'only the counted finish counts for the class quest');

-- ---- The teacher's read and the shared function ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_weather_student('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read another pupil''s stash');
select pg_temp.reset();
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%weather_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%klepto_saves%',
  'the Progress tab''s Other games column has a Tiny Weather block and still has the others');

-- ---- The Game boards tab ----
select pg_temp.reset();
update public.weather_saves set stash = jsonb_build_object('text', jsonb_build_object('weather.save',
  '{"days":{"1":3,"3":2},"suns":5,"critters":4,"album":[1,2,3,5],"forever":31,"row":17}'::text)::text) where player = pg_temp.id('0a');
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select is((select jsonb_agg(public.game_bests_board('weather', m, 'school') #> '{rows,0,value}' order by o)
  from unnest(array['forever', 'suns', 'critters', 'row']) with ordinality u(m, o)), '[31, 5, 4, 17]'::jsonb, 'its four boards read the save');
select pg_temp.reset();

select * from finish();
rollback;
