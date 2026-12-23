-- Dungeon Scoundrel (migration 20261223210844_scoundrel.sql, id scoundrel): saves, maths sets, the switch and the hub hooks.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh scoundrel, then scripts/scratch-test.sh scoundrel supabase/tests/database/scoundrel.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(55);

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

select is((select count(*)::int from public.app_settings where not scoundrel_enabled), 0, 'the game is on for every class to start');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.scoundrel_saves $$, '42501', null, 'a pupil cannot read anyone''s stash');
select throws_ok($$ select * from public.scoundrel_visits $$, '42501', null, '... or the visits (with their answers)');
select throws_ok($$ select public.scoundrel_open_visit(auth.uid()) $$, '42501', null, '... or read a visit through the server functions');
select throws_ok($$ select public.scoundrel_claim(auth.uid(), '123456', 0, true, 'hero') $$, '42501', null, '... or mark their own answer');
select throws_ok($$ select public.scoundrel_save(auth.uid(), 0, '{"v": 1}') $$, '42501', null, '... or save their stash');
select throws_ok($$ select public.scoundrel_finish(auth.uid(), 'x', '{}', 0, null) $$, '42501', null, '... or finish a level themselves');
select throws_ok($$ select public.teacher_set_scoundrel(true) $$, null, null, 'a pupil cannot switch the game on');

-- ---- The teacher's switch ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_scoundrel(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select pg_temp.reset();
select is((select scoundrel_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, '... and it stays off');
update public.app_settings set scoundrel_enabled = true;

-- ---- A visit: started once, each answer marked once, closed after its last answer ----
select pg_temp.act_as_server();
select is(public.scoundrel_load(pg_temp.id('0a')), null, 'a new pupil has no stash yet');
select ok(public.scoundrel_start(pg_temp.id('0a'), '123456', '[{"answer": 4}, {"answer": 6}]'), 'a visit starts');
select ok(not public.scoundrel_start(pg_temp.id('0a'), '123456', '[{"answer": 4}]'), 'a seed is used once per pupil');
select is(public.scoundrel_open_visit(pg_temp.id('0b')), null, 'another pupil has no open visit');
select is(public.scoundrel_open_visit(pg_temp.id('0a')) -> 'questions', '[{"answer": 4}, {"answer": 6}]'::jsonb, 'the questions are kept as the server made them');
select is(public.scoundrel_claim(pg_temp.id('0a'), '123456', 0, true, 'chest'), '{"finished": false, "right": 1}'::jsonb, 'an answer is marked');
select is(public.scoundrel_claim(pg_temp.id('0a'), '123456', 0, false, 'chest'), null, '... once');
select throws_ok($$ select public.scoundrel_claim('00000000-0000-0000-0000-00000000000a', '123456', 1, true, 'gem') $$, '22023', null, 'only the maths moments count');
select is(public.scoundrel_claim(pg_temp.id('0a'), '123456', 1, false, 'hero'), '{"finished": true, "right": 1}'::jsonb, 'the last answer finishes the visit');
select is(public.scoundrel_open_visit(pg_temp.id('0a')), null, '... and closes it');
select is(public.scoundrel_load(pg_temp.id('0a')) -> 'tallies', '{"lucky": 0, "chest": 1, "sharpen": 0, "revive": 0, "bonus": 0, "hero": 0, "upgrade": 0, "visits": 1, "days": 1, "finishes": 0, "finishDays": 0,
  "deep": 0, "daily": 0, "streak": 0, "bopped": 0, "floors": {}, "stars": 0, "charms": []}'::jsonb, 'right answers and the visit are tallied');
select ok(public.scoundrel_save(pg_temp.id('0a'), 1, '{"v": 1}'), 'the stash saves from its version');
select ok(not public.scoundrel_save(pg_temp.id('0a'), 1, '{"v": 1}'), '... but not from an old one');
select ok(public.scoundrel_save(pg_temp.id('0b'), 0, '{"v": 1}'), 'a first stash save lands');

-- ---- Trips: floors in order, the day's new ones, the gap, once each, and the bests ----
create function pg_temp.trip(stamp text, floor_no integer, gap integer, allowed integer, more jsonb default '{}') returns jsonb language sql as $$
  select public.scoundrel_finish('00000000-0000-0000-0000-00000000000a', stamp,
    '{"mode": "floor", "stars": 1, "rooms": 4, "score": 50, "streak": 2, "bopped": 6, "charms": [3]}'::jsonb || jsonb_build_object('floor', floor_no) || more, gap, allowed);
$$;
select is(pg_temp.trip('a', 2, 0, 2), '{"result": "order", "level": 0, "used": 0}'::jsonb, 'floor 2 is shut until floor 1 is cleared');
select is(pg_temp.trip('b', 1, 15000, 2), '{"result": "ok", "level": 1, "used": 1}'::jsonb, 'a first floor counts');
select is(pg_temp.trip('b', 1, 15000, 2), '{"result": "again", "level": 1, "used": 1}'::jsonb, '... once, however often it is sent');
select is(pg_temp.trip('c', 2, 15000, 2), '{"result": "soon", "level": 1, "used": 1}'::jsonb, '... and not another straight after');
select is(pg_temp.trip('c', 2, 0, 2, '{"stars": 5, "charms": [3, 9]}'), '{"result": "ok", "level": 2, "used": 2}'::jsonb, 'the second new floor of the day');
select is(pg_temp.trip('d', 3, 0, 2), '{"result": "today", "level": 2, "used": 2}'::jsonb, '... and no third');
select is(pg_temp.trip('e', 1, 0, 2, '{"stars": 3}'), '{"result": "ok", "level": 2, "used": 2}'::jsonb, 'replays are free');
select is(pg_temp.trip('f', 3, 0, null), '{"result": "ok", "level": 3, "used": 3}'::jsonb, 'an unlimited day has no cap');
select is(pg_temp.trip('g', 0, 0, 2, '{"mode": "deep", "stars": 0, "rooms": 27, "streak": 9, "bopped": 40, "charms": [1]}') ->> 'result', 'ok', 'a trip down the Deep counts');
select is(pg_temp.trip('h', 0, 0, 2, '{"mode": "daily", "stars": 0, "rooms": 13, "score": 320}') ->> 'result', 'ok', '... and the daily deck');
select is((select t - 'finishDays' from (select public.scoundrel_load(pg_temp.id('0a')) -> 'tallies' t) x) - '{lucky,chest,sharpen,revive,bonus,hero,upgrade,visits,days}'::text[],
  '{"finishes": 6, "deep": 27, "daily": 320, "streak": 9, "bopped": 70, "floors": {"1": 3, "2": 5, "3": 1}, "stars": 5, "charms": [1, 3, 9]}'::jsonb, 'the bests, stars and charms are kept');
select throws_ok($$ select pg_temp.trip('i', 25, 0, null) $$, '22023', null, 'there are 24 floors');
select pg_temp.reset();
update public.scoundrel_saves set level_day = level_day - 1 where player = pg_temp.id('0a');
select pg_temp.act_as_server();
select is(pg_temp.trip('j', 4, 0, 2), '{"result": "ok", "level": 4, "used": 1}'::jsonb, 'a new day starts again');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'scoundrel' and switch_column = 'scoundrel_enabled' and counts_fn is not null
  and season_fn is null and keep_achievements and turns_reset_fn is not null), 'Dungeon Scoundrel is registered with its hooks');
select is(public.scoundrel_counts(pg_temp.id('0a')) -> 'scoundrel_visits', '1'::jsonb, 'its counts give the visits');
select public.game_progress_changed(pg_temp.id('0a'), 'scoundrel');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'scoundrel-first')
  and not exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'scoundrel-chest5'), '... and First Loot with it, but not Lock Picker (5 needed)');
select is(public.scoundrel_counts(pg_temp.id('0a')) -> 'scoundrel_floors', '4'::jsonb, '... and the floors cleared');
select is(public.scoundrel_reset_turns(pg_temp.id('0a')), 'Dungeon Scoundrel', 'Reset my turns clears today''s new floors');
select is((select level_today from public.scoundrel_saves where player = pg_temp.id('0a')), 0, '... to 0');
select ok('scoundrel' = any (public.century_turns_games()), 'Bonus Turns Days can be for Dungeon Scoundrel');
select ok(pg_get_functiondef('public.teacher_set_unlimited_today(text, boolean, uuid)'::regprocedure) like '%''scoundrel''%', '... and so can Unlimited today');

-- ---- The crown trophy: all 24 floors ----
update public.scoundrel_saves set level = 23 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'scoundrel-trophy'), 0, 'no crown trophy at 23 floors');
update public.scoundrel_saves set level = 24 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'scoundrel-trophy'), 1, '... and the trophy at 24');

-- ---- Class quests: a counted finish counts ----
select is((select count(*)::int from public.achievement_types where game = 'scoundrel'), 10, 'Dungeon Scoundrel has its ten achievements');
select is((select count(*)::int from public.quest_kinds where id like 'scoundrel-%'), 2, 'Dungeon Scoundrel has its two class quests');
insert into public.class_quests (class_id, kind, starts_on, ends_on)
  values (current_setting('test.cls')::uuid, 'scoundrel-total', public.nz_day(now()), public.nz_day(now()) + 6);
select pg_temp.act_as_server();
select is(pg_temp.trip('k', 7, 0, null) ->> 'result', 'ok', 'a replay is finished');
select is(pg_temp.trip('l', 8, 15000, null) ->> 'result', 'soon', '... and one too soon after it');
select pg_temp.reset();
select is((select coalesce(sum(n), 0)::int from public.quest_tallies where player = pg_temp.id('0a') and measure = 'scoundrel_finishes'), 1, 'only the counted finish counts for the class quest');

-- ---- The teacher's read and the shared function ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_scoundrel_student('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read another pupil''s stash');
select pg_temp.reset();
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%scoundrel_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%klepto_saves%',
  'the Progress tab''s Other games column has a Dungeon Scoundrel block and still has the others');

-- ---- The Game boards tab ----
select pg_temp.reset();
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select is((select jsonb_agg(public.game_bests_board('scoundrel', m, 'school') #> '{rows,0,value}' order by o)
  from unnest(array['deep', 'daily', 'streak', 'stars']) with ordinality u(m, o)), '[27, 320, 9, 7]'::jsonb, 'its four boards read the server''s own bests');
select pg_temp.reset();

select * from finish();
rollback;
