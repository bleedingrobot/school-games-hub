-- Century Club (migration 20261203060131, id century): sets, days, the streak, points at the checkpoints and the switch.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh century, then scripts/scratch-test.sh century supabase/tests/database/century.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(34);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000f', 'fin@douglaspark.school.nz');
update public.profiles set role = 'teacher' where id = '00000000-0000-0000-0000-00000000000f';

create function pg_temp.act_as(id text, email text) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', id, 'email', email, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.act_as_server() returns void language sql as $$
  select set_config('role', 'service_role', true), set_config('request.jwt.claims', '{"role":"service_role"}', true);
$$;
create function pg_temp.id(who text) returns uuid language sql as $$ select ('00000000-0000-0000-0000-0000000000' || who)::uuid $$;
-- n answered slots of a 10-question set, all counting.
create function pg_temp.items(n int, from_slot int default 0) returns jsonb language sql as $$
  select jsonb_agg(jsonb_build_object('slot', s, 'value', 1, 'right', true, 'counts', true)) from generate_series(from_slot, from_slot + n - 1) s
$$;
create function pg_temp.ten() returns jsonb language sql as $$
  select jsonb_agg(jsonb_build_object('parts', jsonb_build_array('1', '+', '1', '=', '?'), 'answer', 2)) from generate_series(1, 10)
$$;

select is((select bool_and(century_enabled) from public.app_settings), true, 'Century Club is on for every class');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.century_days $$, '42501', null, 'a pupil cannot read the days');
select throws_ok($$ select * from public.century_sets $$, '42501', null, '... or the sets (with the answers)');
select throws_ok($$ select public.century_record(auth.uid(), 'aaaaaaaaaaaaaaaa', '[]', 0, '{}', 200) $$, '42501', null, '... or count answers');
select is(public.my_century() -> 'today', 'null'::jsonb, 'a new pupil has no day yet');

-- ---- A set: kept once, each slot counted once, checkpoints give points once ----
select pg_temp.act_as_server();
select ok(public.century_store_set(pg_temp.id('0a'), 'aaaaaaaaaaaaaaaa', 'speed', 'step', array['tables-7'], pg_temp.ten(), 60), 'a set is kept');
select ok(not public.century_store_set(pg_temp.id('0a'), 'aaaaaaaaaaaaaaaa', 'speed', 'step', array['tables-7'], pg_temp.ten(), 60), 'a seed is used once');
select is(public.century_load_set(pg_temp.id('0b'), 'aaaaaaaaaaaaaaaa'), null, 'another pupil has no such set');
select is(jsonb_array_length(public.century_record(pg_temp.id('0a'), 'aaaaaaaaaaaaaaaa', pg_temp.items(4), 5, '{"25":2,"50":2,"75":2,"100":4}', 200) -> 'claimed'), 4, 'four answers are claimed');
select is(jsonb_array_length(public.century_record(pg_temp.id('0a'), 'aaaaaaaaaaaaaaaa', pg_temp.items(4), 5, '{"25":2,"50":2,"75":2,"100":4}', 200) -> 'claimed'), 0, '... and sent again, counted once');
select is(public.century_record(pg_temp.id('0a'), 'aaaaaaaaaaaaaaaa',
  '[{"slot":4,"value":3,"right":false,"counts":false},{"slot":5,"value":2,"right":true,"counts":true}]', 0, '{"25":2,"50":2,"75":2,"100":4}', 200) -> 'day' -> 'answered',
  '5'::jsonb, 'a guess is claimed but not counted');

-- Take the day to 99, then the last question of a set gives the 25 to 100 checkpoints at once.
update public.century_days set answered = 96 where player = pg_temp.id('0a');
select is(public.century_record(pg_temp.id('0a'), 'aaaaaaaaaaaaaaaa', pg_temp.items(4, 6), 9, '{"25":2,"50":2,"75":2,"100":4}', 200) -> 'reached',
  '[100]'::jsonb, 'reaching 100 is a checkpoint');
select is((select count(*)::int from public.game_points p where p.player = pg_temp.id('0a') and p.game = 'century'), 1, 'it gives points once');
select is((select days_100 from public.century_stats where player = pg_temp.id('0a')), 1, 'a daily 100 is counted');
select ok((select done from public.century_sets where player = pg_temp.id('0a')), 'answering every slot finishes the set');
select is(public.century_counts(pg_temp.id('0a')) -> 'century_days', '1'::jsonb, 'the achievements see the day');

-- ---- Literacy fills the same day (20261227114659), and is counted apart as well ----
select pg_temp.act_as_server();
select public.century_store_set(pg_temp.id('0a'), 'bbbbbbbbbbbbbbbb', 'chill', 'new', array['lit-long-a'], pg_temp.ten(), 60);
select is(public.century_record(pg_temp.id('0a'), 'bbbbbbbbbbbbbbbb', pg_temp.items(3), 0, '{"25":2,"50":2,"75":2,"100":4}', 200) -> 'day' ->> 'literacy', '3', 'literacy answers are noted');
select is((select answered from public.century_days where player = pg_temp.id('0a')), 103, '... and count in the one daily 100');
reset role;

-- ---- The first 100 gives the Hundred Hero title and a Century Chest (20261203062940, 20261203063340) ----
select ok(exists (select 1 from public.owned_titles where player = pg_temp.id('0a') and title = 'century-hero'), 'the first 100 gives Hundred Hero');
select is((select count(*)::int from public.quest_rewards where player = pg_temp.id('0a') and reward = 'chest' and source = 'century'), 1, '... and a chest');
create temp table t_chest as select id from public.quest_rewards where player = pg_temp.id('0a') and reward = 'chest';
grant select on t_chest to authenticated;
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select public.use_quest_reward((select id from t_chest), '{"game":"chess","pick":"turns"}') $$, '22023', null, 'a chest gives turns only in a game with daily turns');
select lives_ok($$ select public.use_quest_reward((select id from t_chest), '{"game":"diamond","pick":"coins"}') $$, 'a chest can become a Diamond Drop pouch');
reset role;
select is((select detail ->> 'amount' from public.quest_rewards where id = (select id from t_chest)), '75', '... of 75 coins, waiting for the game to open it');
-- Each game's own migration adds itself (shared/century/choices.test.ts checks the list against the site's), so nobody types it here.
select ok(public.century_turns_games() @> array['dragon-maths', 'clan-quest', 'monsters', 'diamond', 'trader', 'isles'], 'the chest turns games are listed');
select is_empty($$ select g from unnest(public.century_turns_games()) g group by g having count(*) > 1
                   union all select g from unnest(public.century_turns_games()) g where g not in (select id from public.hub_games) and g not in ('dragon-maths', 'clan-quest', 'monsters')
                   union all select g from unnest(public.century_turns_games()) g
                     where position(quote_literal(g) in pg_get_functiondef('public.teacher_set_unlimited_today(text, boolean, uuid)'::regprocedure)) = 0 $$,
  '... each once, each a real game, and each with a teacher''s Unlimited today switch');

-- ---- Double turns (20261203104810): a chest's turns pick doubles the day's allowance, never unlimited ----
select public.century_give_chest(pg_temp.id('0a'));
create temp table t_chest2 as select id from public.quest_rewards where player = pg_temp.id('0a') and reward = 'chest' and used_at is null;
grant select on t_chest2 to authenticated;
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select lives_ok($$ select public.use_quest_reward((select id from t_chest2), '{"game":"dragon-maths","pick":"turns"}') $$, 'a chest can give Dragon Maths turns');
reset role;
select is(public.unlimited_today(pg_temp.id('0a'), 'dragon-maths'), false, '... which are not unlimited');
select is(public.double_today(pg_temp.id('0a'), 'dragon-maths'), true, '... but a Double Turns Day');
select is(public.turns_today(pg_temp.id('0a'), 'dragon-maths', 5), 10, '... twice the normal allowance');

-- ---- L5/L6 (20261203084914): the days for the games' looks, and a Rename Scroll with every 10th chest ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select is(public.my_century_days(), 1, 'a pupil sees their daily 100s for the games'' ladder looks');
reset role;
do $$ begin
  for i in 1..9 loop
    perform public.century_give_chest('00000000-0000-0000-0000-00000000000a');
    update public.quest_rewards set used_at = now() where player = '00000000-0000-0000-0000-00000000000a' and reward = 'chest' and used_at is null;
  end loop;
end $$;
select is((select count(*)::int from public.quest_rewards q join public.name_scrolls s on s.id = (q.detail ->> 'scroll')::uuid
           where q.player = pg_temp.id('0a') and q.source = 'century' and q.reward = 'scroll'), 1, 'the 10th chest also gives a Rename Scroll');

-- ---- The teacher's week (20261203092021): Monday to Friday for each pupil of a class the teacher teaches ----
reset role;
select set_config('test.class', (select class_id::text from public.class_members where student_id = pg_temp.id('0b')), true);
delete from public.class_teachers where teacher_id = pg_temp.id('0f');
insert into public.class_teachers (class_id, teacher_id) values (current_setting('test.class')::uuid, pg_temp.id('0f'));
insert into public.century_days (player, day, answered)
values (pg_temp.id('0b'), public.century_today() - (extract(isodow from public.century_today())::int - 1), 40);
select pg_temp.act_as('00000000-0000-0000-0000-00000000000f', 'fin@douglaspark.school.nz');
select is(public.teacher_century_week(current_setting('test.class')::uuid) -> '00000000-0000-0000-0000-00000000000b' -> 'days',
  '[40, 0, 0, 0, 0]'::jsonb, 'a teacher sees the answers each day of this week, Monday first');
select is(public.teacher_century_week(current_setting('test.class')::uuid) -> '00000000-0000-0000-0000-00000000000b' -> 'literacy',
  '[0, 0, 0, 0, 0]'::jsonb, '... and how many were literacy');
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_century_week(current_setting('test.class')::uuid) $$, '42501', null, 'a pupil cannot read the teacher''s week');

select * from finish();
rollback;
