-- Diamond Drop Burrow Boss (migration 20261217073130_diamond_boss.sql): the new counts, the Boss trophy's three steps,
-- boss fights (ids 101 to 104) kept with up to 12 Strike! questions, and the asteroid best kept for good.
-- Run with: npm run test:db  (needs the local Supabase copy running: npx supabase start)
begin;
create extension if not exists pgtap with schema extensions;
select plan(11);

insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000b0', 'bb@douglaspark.school.nz');

create function pg_temp.cup() returns integer language sql as $$
  select c.level from public.trophy_counts('00000000-0000-0000-0000-0000000000b0') c where c.trophy = 'diamond-boss'
$$;
create function pg_temp.count(measure text) returns jsonb language sql as $$
  select public.diamond_counts('00000000-0000-0000-0000-0000000000b0') -> measure
$$;
create function pg_temp.hall(bosses jsonb) returns jsonb language sql as $$
  select jsonb_build_object('lifetime', jsonb_build_object('bosses', bosses))
$$;

select is((select count(*)::integer from public.achievement_types where game = 'diamond' and measure like 'diamond_boss%'), 7, 'seven Burrow Boss achievements');
select is((select count(*)::integer from public.achievement_types where game = 'diamond' and measure like 'diamond_boss%' and how is not null and tier is not null), 7, '... each with how and tier');

insert into public.diamond_players (player, state)
values ('00000000-0000-0000-0000-0000000000b0', pg_temp.hall('{"grumble": {"wins": 2, "best": 58, "last": "2026-12-17"}, "nope": {"wins": 9}, "wriggla": {"wins": 0}, "bonejaw": {"wins": "x"}}'));
select is(pg_temp.count('diamond_boss_kinds') || pg_temp.count('diamond_boss_mole') || pg_temp.count('diamond_boss_worm') || pg_temp.count('diamond_boss_dragon') || pg_temp.count('diamond_boss_speed'),
  '[1, 1, 0, 0, 1]'::jsonb, 'one boss beaten (made-up, unbeaten and broken pages count as nothing), fast enough for Speed Strike');
select is(pg_temp.cup(), 1, 'one boss: bronze');

update public.diamond_players set state = pg_temp.hall('{"grumble": {"wins": 2, "best": 61}, "wriggla": {"wins": 1, "best": 80}, "bonejaw": {"wins": 1, "best": 70}}')
where player = '00000000-0000-0000-0000-0000000000b0';
select is(pg_temp.cup(), 2, 'three bosses: silver');
select is(pg_temp.count('diamond_boss_speed'), '0'::jsonb, '... none in 60 seconds or less');

update public.diamond_players set state = pg_temp.hall('{"grumble": {"wins": 2}, "wriggla": {"wins": 1}, "bonejaw": {"wins": 1}, "moleKing": {"wins": 3, "best": 60}}')
where player = '00000000-0000-0000-0000-0000000000b0';
select is(pg_temp.cup(), 3, 'all four: gold');
select is(pg_temp.count('diamond_boss_king') || pg_temp.count('diamond_boss_kinds') || pg_temp.count('diamond_boss_speed'), '[1, 4, 1]'::jsonb, 'the Mole King counted once, all four, and 60 seconds is a Speed Strike');

select lives_ok($$ insert into public.diamond_levels (player, seed, level, boosts, questions, marks)
  values ('00000000-0000-0000-0000-0000000000b0', 1, 104, '{}', '[{}]', '[null]') $$, 'a boss fight can be kept');
select throws_ok($$ insert into public.diamond_levels (player, seed, level, boosts, questions, marks)
  values ('00000000-0000-0000-0000-0000000000b0', 2, 100, '{}', '[{}]', '[null]') $$, '23514', null, '... but not a level between the digging levels and the bosses');
select ok(public.diamond_start('00000000-0000-0000-0000-0000000000b0', 1, '{}', 3, 101, '{}', false,
  (select jsonb_agg('{}'::jsonb) from generate_series(1, 12))), 'a fight starts with 12 Strike! questions');

select * from finish();
rollback;
