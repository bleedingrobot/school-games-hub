-- Iron Thunder (migrations 20261202051952_iron.sql and 20261202055131_iron_modes.sql, 20261203070802_iron_live.sql, 20261203083045_iron_arena.sql, 20261203083727_iron_rewards.sql, 20261203085729_iron_garage_salvage.sql, id iron): progress, races, kept questions, marked answers, the switch, the
-- hub row, the 8 races a day and Reset my turns. Pupils can't read or change any of it directly except my_iron(); the server
-- function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh iron, then scripts/scratch-test.sh iron supabase/tests/database/iron.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(86);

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
-- Starts a race (seed) and saves it through record_iron_race with the given extras: the reply.
create function pg_temp.mode_race(who text, seed integer, extras jsonb, steps integer default 5000, lap integer default 900)
returns jsonb language sql as $$
  select case when public.iron_store_race(pg_temp.id(who), seed, '{"track":"testyard"}'::jsonb, '[]'::jsonb)
    then public.record_iron_race(pg_temp.id(who), seed, 2, steps, lap, 10, 2, '0.0.4', false, extras) end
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
select throws_ok($$ select * from public.iron_trials $$, '42501', null, '... or the Time Trial ghosts');
select throws_ok($$ select public.iron_trial_ghost(auth.uid(), 'testyard') $$, '42501', null, '... or load a ghost');
select throws_ok($$ select public.iron_guide_done(auth.uid()) $$, '42501', null, '... or mark Chief''s guided go');
select throws_ok($$ select public.record_iron_race(auth.uid(), 5, 1, 100, 30, 18, 4, '', true, '{"mode":"cup"}') $$, '42501', null,
  '... or save a race in any mode');
select throws_ok($$ select * from public.iron_live $$, '42501', null, '... or the live races');
select throws_ok($$ select * from public.iron_live_racers $$, '42501', null, '... or who is in them');
select throws_ok($$ select public.iron_live_open(auth.uid(), 5, 'scrapyard', 'bigstomp', 40) $$, '42501', null, '... or open a live race');
select throws_ok($$ select public.iron_live_join(auth.uid(), '1234', 'bigstomp') $$, '42501', null, '... or join one');
select throws_ok($$ select public.iron_live_load(1) $$, '42501', null, '... or load one');
select throws_ok($$ select public.iron_live_start(auth.uid(), 1, '{}') $$, '42501', null, '... or start one');
select throws_ok($$ select public.record_iron_live(auth.uid(), 1, 4000, 900, '') $$, '42501', null, '... or save a live finish');
select throws_ok($$ select public.record_iron_live_arena(auth.uid(), 1, 1, 4000, '') $$, '42501', null, '... or a live arena game''s');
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
select is(public.iron_load(pg_temp.id('0a')) - array['best', 'cups', 'run', 'guide', 'laps', 'garage'], '{"coins": 111, "races": 9, "wins": 2, "podiums": 3, "today": 9}'::jsonb,
  'coins, races, wins, podiums and today add up');
select is((select sum(points_raw)::integer from public.game_points where player = pg_temp.id('0a') and game = 'iron'), 4 + 2 + 4 + 2 * 5 + 0,
  'points for the day''s 8 (4 a podium, 2 a race), none for the extra one');
select is(public.iron_reset_turns(pg_temp.id('0a')), 'Iron Thunder', 'Reset my turns names the game');
select is(public.iron_load(pg_temp.id('0a')) ->> 'today', '0', '... and today''s races go back to 0');

-- ---- Stage 4: Chief, Grand Prix, Time Trial and Eliminator ----
select is(public.iron_load(pg_temp.id('0b')) - array['coins', 'races', 'wins', 'podiums', 'best', 'today', 'garage'],
  '{"cups": {}, "run": null, "guide": false, "laps": {}}'::jsonb, 'a new pupil has no cups, no cup run, no guide and no laps');
select is(public.iron_guide_done(pg_temp.id('0b')), true, 'Chief''s guided go can be marked done');
select is(pg_temp.mode_race('0b', 201, '{"mode":"cup","expect":{"cup":"scrap","tier":0,"race":0},"run":{"cup":"scrap","tier":0,"race":1}}') ->> 'status',
  'best', 'race 1 of a cup is saved');
select is(public.iron_load(pg_temp.id('0b')) -> 'run', '{"cup":"scrap","tier":0,"race":1}'::jsonb, '... and the cup run is kept');
select is(pg_temp.mode_race('0b', 202, '{"mode":"cup","expect":{"cup":"scrap","tier":0,"race":3},"run":null}') ->> 'status',
  'stale', 'a cup race that is not the next one is stale');
select is(public.iron_load(pg_temp.id('0b')) ->> 'races', '1', '... and nothing is saved');
select is(pg_temp.mode_race('0b', 203, '{"mode":"cup","expect":{"cup":"scrap","tier":0,"race":1},"run":null,"cups":{"scrap":1}}') ->> 'status',
  'saved', 'the next cup race is saved');
select is(public.iron_load(pg_temp.id('0b')) -> 'cups', '{"scrap":1}'::jsonb, '... the cup won is kept and the run ends');
select is(public.iron_counts(pg_temp.id('0b')) ->> 'iron_cups_won', '1', 'cups won reach the hub counts');
select is(pg_temp.mode_race('0b', 204, '{"mode":"trial","trial":{"track":"testyard","lap":800,"setup":{"track":"testyard"},"inputs":"abc"}}', 2000, 800) ->> 'status',
  'best', 'a first Time Trial lap is the best');
select is(pg_temp.mode_race('0b', 205, '{"mode":"trial","trial":{"track":"testyard","lap":850,"setup":{"track":"testyard"},"inputs":"xyz"}}', 2000, 850) ->> 'status',
  'saved', 'a slower lap is only saved');
select is(public.iron_trial_ghost(pg_temp.id('0b'), 'testyard'), '{"lap":800,"setup":{"track":"testyard"},"inputs":"abc"}'::jsonb,
  '... and the ghost stays the best lap');
select is(pg_temp.mode_race('0b', 206, '{"mode":"elim"}', 1000) ->> 'status', 'saved', 'an Eliminator race is saved');
select is((select string_agg(pg_temp.mode_race('0e', (300 + i)::integer, jsonb_build_object('mode', m), 1000) ->> 'status', ',')
           from unnest(array['derby', 'ffa', 'flag']) with ordinality x(m, i)), 'saved,saved,saved', 'the arena games are saved (20261203083045_iron_arena.sql)');
select is(public.iron_load(pg_temp.id('0e')) ->> 'best', '0', '... and don''t change the best race time');
select is(jsonb_build_object('laps', public.iron_load(pg_temp.id('0b')) -> 'laps', 'guide', public.iron_load(pg_temp.id('0b')) -> 'guide'),
  '{"laps": {"testyard": 800}, "guide": true}'::jsonb, 'the best lap per track loads, and Chief''s go stays done');
select is(public.iron_load(pg_temp.id('0b')) ->> 'best', '5000', 'Time Trial and Eliminator races don''t change the best race time');
select throws_ok($$ select pg_temp.mode_race('0b', 207, '{"mode":"drag"}') $$, '22023', null, 'an unknown mode is refused');


-- ---- Live races (20261203070802_iron_live.sql): open, join, start, finish places and coins ----
select set_config('test.live', (public.iron_live_open(pg_temp.id('0a'), 9001, 'scrapyard', 'bigstomp', 40) ->> 'id'), true);
select is((public.iron_live_join(pg_temp.id('0b'), (select code from public.iron_live where id = current_setting('test.live')::bigint), 'mudlark') ->> 'racer'),
  '1', 'a classmate joins by the code as racer 1');
select is(public.iron_live_start(pg_temp.id('0a'), current_setting('test.live')::bigint, '{"seed":9001}') ->> 'seed', '9001', 'the host starts it with its grid');
select is((public.iron_live_join(pg_temp.id('0e'), (select code from public.iron_live where id = current_setting('test.live')::bigint), 'mudlark') ->> 'error'),
  'started', 'nobody new joins once it has started');
select is((public.iron_live_join(pg_temp.id('0b'), (select code from public.iron_live where id = current_setting('test.live')::bigint), 'mudlark') ->> 'started'),
  'true', '... but a racer already in can come back');
select is((select jsonb_build_object('s', r ->> 'status', 'p', r ->> 'place', 'c', r ->> 'coins')
           from (select public.record_iron_live(pg_temp.id('0b'), current_setting('test.live')::bigint, 4500, 900, '') r) x),
  '{"s":"saved","p":"1","c":"18"}'::jsonb, 'the first finish saved: 1st so far, 10 + 8 coins');
select is((select jsonb_build_object('s', r ->> 'status', 'p', r ->> 'place', 'c', r ->> 'coins')
           from (select public.record_iron_live(pg_temp.id('0a'), current_setting('test.live')::bigint, 4000, 900, '') r) x),
  '{"s":"saved","p":"1","c":"18"}'::jsonb, 'a quicker replayed finish also places 1st (places come from steps)');
select is(public.record_iron_live(pg_temp.id('0a'), current_setting('test.live')::bigint, 4000, 900, '') ->> 'status', 'duplicate', 'a finish sent twice counts once');
-- An arena game live (20261203083045_iron_arena.sql): the place comes from the room's order, not the steps.
select set_config('test.arena', (public.iron_live_open(pg_temp.id('0a'), 9002, 'docks', 'bigstomp', 40) ->> 'id'), true);
select is((select jsonb_build_object('j', public.iron_live_join(pg_temp.id('0b'), (select code from public.iron_live where id = current_setting('test.arena')::bigint), 'mudlark') ->> 'racer',
    's', public.iron_live_start(pg_temp.id('0b'), current_setting('test.arena')::bigint, '{"mode":"ffa"}') ->> 'mode',
    'r', public.record_iron_live_arena(pg_temp.id('0b'), current_setting('test.arena')::bigint, 2, 5400, '') - 'total')),
  '{"j":"1","s":"ffa","r":{"status":"saved","place":2,"racers":2,"coins":15}}'::jsonb, 'a live arena game saves the place it is given: 2nd, 10 + 5 coins');

-- ---- Stage 8a (20261203083727_iron_rewards.sql): feats, achievements, trophies, the best-lap board ----
select is((select string_agg(pg_temp.mode_race('0e', s, x) ->> 'status', ',') from (values
    (310, '{"mode":"derby","feats":{"orange":4,"crates":3,"flawless":true}}'::jsonb),
    (311, '{"mode":"ffa","feats":{"orange":7,"crates":5,"flawless":true}}'::jsonb)) v(s, x)),
  'saved,saved', 'races with feats save');
select is(public.iron_counts(pg_temp.id('0e')) - 'iron_races' - 'iron_wins' - 'iron_podiums' - 'iron_cups_won' - 'iron_gold_cups',
  '{"iron_orange": 11, "iron_derby_flawless": 1, "iron_crates_maths_right": 5}'::jsonb,
  'orange boosts add up, crates keep the best race, and only a Derby counts as flawless');
select is((select array_agg(a.achievement order by a.achievement) from public.achievements a where a.player = pg_temp.id('0e') and a.achievement like 'iron-%'),
  array['iron-crate-brain', 'iron-green-light', 'iron-last-standing', 'iron-orange-fury'], 'the achievements are given straight away');
update public.iron_progress set cups = '{"scrap":3,"steel":3,"desert":3,"night":3}' where player = pg_temp.id('0b');
select is((select count(*)::integer from public.trophies t where t.player = pg_temp.id('0b') and t.trophy = 'iron-crown'), 1, 'gold in all 4 cups wins the Iron Crown');
select is((public.iron_counts(pg_temp.id('0b')) ->> 'iron_gold_cups'), '4', '... and counts 4 gold cups');
select ok(exists (select 1 from public.hub_games where id = 'iron' and players_fn = 'public.iron_players()'::regprocedure), 'a rebuild re-awards from iron_players');
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select is((select jsonb_agg(r - 'avatar') from jsonb_array_elements(public.iron_board('school', 'testyard')) r),
  jsonb_build_array(jsonb_build_object('lap', 800, 'name', (select display_name from public.profiles where id = pg_temp.id('0b')), 'place', 1, 'is_me', false)),
  'the best-lap board shows the fastest Time Trial lap on the track');
select pg_temp.reset();

-- ---- Stages 8b and 8c (20261203085729_iron_garage_salvage.sql): the Garage, and Salvage Hunt ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select public.iron_garage_save(auth.uid(), '{}', '{"owned":["paint-gold"]}', 0) $$, '42501', null, 'a pupil cannot fill their own Garage');
select pg_temp.reset();
update public.iron_progress set coins = 100 where player = pg_temp.id('0a');
select is(public.iron_garage_save(pg_temp.id('0a'), '{}', '{"owned":["paint-gold"],"wear":{}}', 200), null, 'a look costing more than the coins is refused');
select is(public.iron_garage_save(pg_temp.id('0a'), '{}', '{"owned":["paint-lava"],"wear":{}}', 60), 40, 'buying takes the coins and keeps the look');
select is(public.iron_garage_save(pg_temp.id('0a'), '{}', '{"owned":["paint-ice"],"wear":{}}', 60), null, '... and a save from an out-of-date garage is refused (no spending twice)');
select is((select jsonb_build_object('s', pg_temp.mode_race('0e', 320, '{"mode":"salvage"}', 2800) ->> 'status', 'g', public.iron_load(pg_temp.id('0a')) -> 'garage')),
  '{"s":"saved","g":{"owned":["paint-lava"],"wear":{}}}'::jsonb, 'a Salvage Hunt saves, and the garage loads');
select * from finish();
rollback;
