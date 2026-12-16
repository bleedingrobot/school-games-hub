-- Diamond Drop Dig Pets (migration 20261217071447_diamond_pets.sql): the new counts (pet levels from XP, only real pets),
-- the Dig Pet trophy's three steps, and Treat Time kept as a level-1 row with no boosts.
-- Run with: npm run test:db  (needs the local Supabase copy running: npx supabase start)
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000a7', 'pat@douglaspark.school.nz');

create function pg_temp.count(measure text) returns jsonb language sql as $$
  select public.diamond_counts('00000000-0000-0000-0000-0000000000a7') -> measure
$$;
create function pg_temp.cup() returns integer language sql as $$
  select c.level from public.trophy_counts('00000000-0000-0000-0000-0000000000a7') c where c.trophy = 'diamond-pet'
$$;
create function pg_temp.pets(pets jsonb, treats integer default 0) returns jsonb language sql as $$
  select jsonb_build_object('petActive', 'kiwi', 'lifetime', jsonb_build_object('pets', pets, 'treatDays', treats))
$$;

select is((select count(*)::integer from public.achievement_types where game = 'diamond' and measure like 'diamond_pet%'), 5, 'five Dig Pet achievements');

insert into public.diamond_players (player, state)
values ('00000000-0000-0000-0000-0000000000a7', pg_temp.pets('{"kiwi": {"xp": 120, "hatched": "2026-12-17"}, "dragon": {"xp": 5000}, "weta": {"xp": "lots"}}', 3));
select is(pg_temp.count('diamond_pet_count') || pg_temp.count('diamond_pet_level') || pg_temp.count('diamond_pet_treats'), '[1, 2, 3]'::jsonb,
  'one real pet at level 2 (made-up kinds and odd XP count as nothing), three Treat Time days');
select is(pg_temp.cup(), null, 'a level 2 pet: no trophy yet');

update public.diamond_players set state = pg_temp.pets('{"kiwi": {"xp": 250}}') where player = '00000000-0000-0000-0000-0000000000a7';
select is(pg_temp.cup(), 1, 'a pet at level 3: bronze');
update public.diamond_players set state = pg_temp.pets('{"kiwi": {"xp": 900}, "penguin": {"xp": 499}}') where player = '00000000-0000-0000-0000-0000000000a7';
select is(pg_temp.cup(), 2, 'a pet at level 5: silver');
select is(pg_temp.count('diamond_pet_level') || pg_temp.count('diamond_pet_count'), '[5, 2]'::jsonb, '... best level 5, two pets');
update public.diamond_players set state = pg_temp.pets('{"kiwi": {"xp": 900}, "penguin": {"xp": 1200}}') where player = '00000000-0000-0000-0000-0000000000a7';
select is(pg_temp.cup(), 3, 'two pets at level 5: gold');

select ok(public.diamond_start('00000000-0000-0000-0000-0000000000a7', (select version from public.diamond_players where player = '00000000-0000-0000-0000-0000000000a7'),
  pg_temp.pets('{"kiwi": {"xp": 900}}'), 12345, 1, '{}', false, '[{}, {}, {}, {}, {}]'), 'Treat Time is kept like a level (level 1, no boosts, 5 questions)');

select * from finish();
rollback;
