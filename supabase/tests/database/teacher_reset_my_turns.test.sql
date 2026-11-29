-- Teacher's "Reset my turns in every game" (20261123000300, every game from 20261129142003_reset_my_turns_every_game.sql):
-- a Bonus Turns Day in every hub game, the hook games' own reset (Potion Shop), Mine Runner's limit lifted, pupils refused.
begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000f', 'fox@douglaspark.school.nz');
update public.profiles set role = 'teacher' where id = '00000000-0000-0000-0000-00000000000f';

create function pg_temp.act_as(id text, email text) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', id, 'email', email, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.reset() returns void language sql as $$
  select set_config('role', 'postgres', true), set_config('request.jwt.claims', '', true);
$$;
create function pg_temp.id(who text) returns uuid language sql as $$ select ('00000000-0000-0000-0000-00000000000' || who)::uuid $$;

insert into public.potion_shops (player, data) values (pg_temp.id('f'), '{"shop": {}, "rightToday": 100, "day": "2026-11-29"}');
-- 20 mine runs in the last day: the 21st is normally refused.
insert into public.mine_runs (player, level, mode, maths, seed, steps, grants, wrong)
select pg_temp.id('f'), 'l1', 'steady', false, 'seed-reset-' || n, 100, 0, 0 from generate_series(1, 20) n;
select throws_ok($$ select public.record_mine_run(pg_temp.id('f'), 'seed-reset-21', 'l1', 'steady', false, 100, 0, 0, null, 20) $$,
                 '54000', null, 'Mine Runner stops after its daily runs');

-- ---- Pupils can't ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select public.teacher_reset_my_turns() $$, '42501', null, 'a pupil can''t reset their turns');

-- ---- The teacher's reset ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000f', 'fox@douglaspark.school.nz');
select ok('Potion Shop' = any(public.teacher_reset_my_turns()), 'the reset names Potion Shop');
select pg_temp.reset();

select is((select (data ->> 'rightToday')::integer from public.potion_shops where player = pg_temp.id('f')), 0,
          'Potion Shop''s right answers today go back to 0');
select is((select version from public.potion_shops where player = pg_temp.id('f')), 2, '... and its version goes up');
select is((select count(*)::integer from public.hub_games h
           where not public.unlimited_today(pg_temp.id('f'), h.id)), 0, 'every hub game is unlimited for the teacher today');
select ok(public.unlimited_today(pg_temp.id('f'), 'monsters') and public.unlimited_today(pg_temp.id('f'), 'dragon-maths'),
          '... and the older games too');
select is(public.record_mine_run(pg_temp.id('f'), 'seed-reset-21', 'l1', 'steady', false, 100, 0, 0, 'abc', 20), 'first',
          'Mine Runner lets a run past the daily limit through on an Unlimited day');
select is(public.unlimited_today(pg_temp.id('a'), 'potion'), false, 'pupils are untouched');

select * from finish();
rollback;
