-- Diamond Drop Fossil Dig (migration 20261204055608_diamond_fossils.sql): the new counts, the Fossil Museum trophy's
-- three steps, the Full Museum picture once, bed levels with the bed boosts, and the cavern best kept for good.
-- Run with: npm run test:db  (needs the local Supabase copy running: npx supabase start)
begin;
create extension if not exists pgtap with schema extensions;
select plan(16);

insert into auth.users (id, email) values ('00000000-0000-0000-0000-00000000000f', 'fi@douglaspark.school.nz');

create function pg_temp.cup() returns integer language sql as $$
  select c.level from public.trophy_counts('00000000-0000-0000-0000-00000000000f') c where c.trophy = 'diamond-fossil-museum'
$$;
create function pg_temp.has(trophy text) returns integer language sql as $$
  select count(*)::integer from public.trophies w where w.player = '00000000-0000-0000-0000-00000000000f' and w.trophy = has.trophy
$$;
-- A Museum with every bone of the first n skeletons (in config order), plus extra pages.
create function pg_temp.museum(n integer, extra jsonb default '{}') returns jsonb language sql as $$
  select jsonb_build_object('lifetime', jsonb_build_object('ammonites', 2, 'fossils',
    coalesce((select jsonb_object_agg(s.id || '-' || b, jsonb_build_object('count', 1, 'first', '2026-12-04'))
      from (values (1, 'moa', 2), (2, 'haast', 3), (3, 'kumimanu', 4), (4, 'triceratops', 4), (5, 'stegosaurus', 5), (6, 'sabretooth', 5),
                   (7, 'mosasaur', 6), (8, 'plesiosaur', 6), (9, 'mammoth', 8), (10, 'trex', 8), (11, 'brachiosaurus', 10), (12, 'megalodon', 12)) s(i, id, bones)
      cross join lateral generate_series(1, s.bones) b where s.i <= n), '{}') || extra))
$$;
create function pg_temp.count(measure text) returns jsonb language sql as $$
  select public.diamond_counts('00000000-0000-0000-0000-00000000000f') -> measure
$$;

select is((select count(*)::integer from public.achievement_types where game = 'diamond' and measure like 'diamond_fossil%'), 7, 'seven Fossil Dig achievements');

insert into public.diamond_players (player, state)
values ('00000000-0000-0000-0000-00000000000f', pg_temp.museum(1, '{"trex-1": {"count": 3, "first": "2026-12-04"}, "trex-99": {"count": 1}, "trex-2": {"count": 0}, "nope-1": {"count": 1}}'));
select is(pg_temp.count('diamond_fossil_bones'), '3'::jsonb, 'three real bones (made-up, empty and out-of-range ones count as nothing)');
select is(pg_temp.count('diamond_fossil_skeletons') || pg_temp.count('diamond_fossil_half'), '[1, 1]'::jsonb, '... the Moa is whole, so half a dino too');
select is(pg_temp.count('diamond_fossil_ammonite') || pg_temp.count('diamond_fossil_megalodon'), '[2, 0]'::jsonb, '... two Golden Ammonites, no Megalodon');
select is(pg_temp.cup(), null, 'one skeleton: no trophy yet');

update public.diamond_players set state = pg_temp.museum(8) where player = '00000000-0000-0000-0000-00000000000f';
select is(pg_temp.cup(), 2, 'eight skeletons: silver');

update public.diamond_players set state = pg_temp.museum(12) where player = '00000000-0000-0000-0000-00000000000f';
select is(pg_temp.cup(), 3, 'all 12: gold');
update public.diamond_players set version = version + 1, state = state where player = '00000000-0000-0000-0000-00000000000f';
select is(pg_temp.has('diamond-fossil-full'), 1, 'the Full Fossil Museum picture, once, even after saving again');
select is(pg_temp.count('diamond_fossil_megalodon'), '12'::jsonb, 'Megalodon bones counted');

-- The Rare Bone Book (migration 20261204062824): kinds of real finds, the trophy's steps and the Lily White Bone picture.
update public.diamond_players set state = jsonb_build_object('lifetime', jsonb_build_object('finds',
  '{"moaEgg": {"count": 2, "first": "2026-12-04"}, "trilobite": {"count": 1}, "lilyWhite": {"count": 1}, "nope": {"count": 5}, "footprint": {"count": 0}}'::jsonb))
where player = '00000000-0000-0000-0000-00000000000f';
select is(pg_temp.count('diamond_find_kinds') || pg_temp.count('diamond_find_lily'), '[3, 1]'::jsonb, 'three real rare finds (made-up and empty ones count as nothing), one Lily White Bone');
select is((select c.level from public.trophy_counts('00000000-0000-0000-0000-00000000000f') c where c.trophy = 'diamond-find-book'), 1, '... the Rare Bone Book trophy in bronze');
select is(pg_temp.has('diamond-find-lily'), 1, '... and the Lily White Bone picture');

-- The Jeweller's Bench (migration 20261217073317): real pieces only, sparkles, the crown, and the Jewel Case trophy's steps.
update public.diamond_players set state = jsonb_build_object('lifetime', jsonb_build_object('jewels',
  '{"quartz-ring": {"sparkles": 3, "date": "2026-12-17"}, "jade-bangle": {"sparkles": 1}, "ruby-ring": {"sparkles": "lots"}, "heart-diamond-crown": {"sparkles": 0}, "nope": {"sparkles": 3}, "topaz-brooch": 5}'::jsonb))
where player = '00000000-0000-0000-0000-00000000000f';
select is(pg_temp.count('diamond_jewel_kinds') || pg_temp.count('diamond_jewel_sparkle') || pg_temp.count('diamond_jewel_crown'), '[4, 1, 1]'::jsonb,
  'four real pieces (made-up ones and odd entries count as nothing), one with 3 sparkles, and the crown');
select is((select c.level from public.trophy_counts('00000000-0000-0000-0000-00000000000f') c where c.trophy = 'diamond-jewel-case'), 1, '... the Jewel Case trophy in bronze');

select lives_ok($$ insert into public.diamond_levels (player, seed, level, boosts, questions, marks)
  values ('00000000-0000-0000-0000-00000000000f', 1, 30, array['fossilBrush', 'digMap'], '[{}]', '[null]') $$,
  'a bed can be kept, with the Fossil Brush and Dig Map');
select throws_ok($$ insert into public.diamond_levels (player, seed, level, boosts, questions, marks)
  values ('00000000-0000-0000-0000-00000000000f', 2, 41, '{}', '[{}]', '[null]') $$, '23514', null, '... but not a level past the last asteroid');

select * from finish();
rollback;
