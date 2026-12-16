-- Diamond Drop Asteroid Mine (migration 20261217071618_diamond_asteroid.sql): the new counts, the Star Chart trophy's
-- three steps, the Full Star Chart picture once, asteroid levels with the asteroid boosts, and the bed best kept for good.
-- Run with: npm run test:db  (needs the local Supabase copy running: npx supabase start)
begin;
create extension if not exists pgtap with schema extensions;
select plan(10);

insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000a5', 'as@douglaspark.school.nz');

create function pg_temp.cup() returns integer language sql as $$
  select c.level from public.trophy_counts('00000000-0000-0000-0000-0000000000a5') c where c.trophy = 'diamond-star-chart'
$$;
create function pg_temp.has(trophy text) returns integer language sql as $$
  select count(*)::integer from public.trophies w where w.player = '00000000-0000-0000-0000-0000000000a5' and w.trophy = has.trophy
$$;
-- A Star Chart with the first n finds (in config order), plus extra pages and lifetime numbers.
create function pg_temp.chart(n integer, extra jsonb default '{}', more jsonb default '{}') returns jsonb language sql as $$
  select jsonb_build_object('lifetime', jsonb_build_object('space',
    coalesce((select jsonb_object_agg(f.id, jsonb_build_object('count', 1, 'first', '2026-12-17'))
      from unnest(array['ironMeteorite', 'moonGlass', 'stardust', 'cometIce', 'marsRock', 'pallasite', 'ringShard', 'spaceCrystal',
                        'nebulaOpal', 'blackHolePearl', 'sunFragment', 'starHeart']) with ordinality f(id, i) where f.i <= n), '{}') || extra) || more)
$$;
create function pg_temp.count(measure text) returns jsonb language sql as $$
  select public.diamond_counts('00000000-0000-0000-0000-0000000000a5') -> measure
$$;

select is((select count(*)::integer from public.achievement_types where game = 'diamond' and measure like 'diamond_space%'), 7, 'seven Asteroid Mine achievements');

insert into public.diamond_players (player, state)
values ('00000000-0000-0000-0000-0000000000a5', pg_temp.chart(3, '{"nope": {"count": 4}, "starHeart": {"count": 0}, "moonGlass": {"count": 2, "first": "2026-12-17"}}',
  '{"shootingStars": 2, "dodges": "x", "rockStars": 99}'));
select is(pg_temp.count('diamond_space_kinds'), '3'::jsonb, 'three real finds (made-up and empty pages count as nothing)');
select is(pg_temp.count('diamond_space_shooting') || pg_temp.count('diamond_space_dodger') || pg_temp.count('diamond_space_stars') || pg_temp.count('diamond_space_heart'),
  '[2, 0, 30, 0]'::jsonb, '... two Shooting Stars, a broken dodge count is 0, stars stop at 30, no Star Heart');
select is(pg_temp.cup(), null, 'three kinds: no trophy yet');

update public.diamond_players set state = pg_temp.chart(8) where player = '00000000-0000-0000-0000-0000000000a5';
select is(pg_temp.cup(), 2, 'eight kinds: silver');

update public.diamond_players set state = pg_temp.chart(12) where player = '00000000-0000-0000-0000-0000000000a5';
select is(pg_temp.cup(), 3, 'all 12: gold');
update public.diamond_players set version = version + 1, state = state where player = '00000000-0000-0000-0000-0000000000a5';
select is(pg_temp.has('diamond-star-chart-full'), 1, 'the Full Star Chart picture, once, even after saving again');
select is(pg_temp.count('diamond_space_heart'), '1'::jsonb, 'the Star Heart counted');

select lives_ok($$ insert into public.diamond_levels (player, seed, level, boosts, questions, marks)
  values ('00000000-0000-0000-0000-0000000000a5', 1, 40, array['tractorBeam', 'starScanner'], '[{}]', '[null]') $$,
  'an asteroid level can be kept, with the Tractor Beam and Star Scanner');
select throws_ok($$ insert into public.diamond_levels (player, seed, level, boosts, questions, marks)
  values ('00000000-0000-0000-0000-0000000000a5', 2, 41, '{}', '[{}]', '[null]') $$, '23514', null, '... but not a level past the last asteroid');

select * from finish();
rollback;
