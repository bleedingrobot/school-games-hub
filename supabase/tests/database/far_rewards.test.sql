-- Far-point rewards for the new games (20261218112603_new_games_far_rewards.sql): a far trophy also gives a gold picture
-- and a special title; a lower step or another trophy gives nothing; pupils can't call the helpers.
begin;
create extension if not exists pgtap with schema extensions;
select plan(10);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');

select is((select count(*)::integer from public.far_rewards()), 9, 'nine games have a far-point reward');
select is((select count(*)::integer from public.far_rewards() f join public.trophy_types t on t.id = f.picture and t.kind = 'picture'), 9,
  '... each a picture trophy');
select is((select count(*)::integer from public.far_rewards() f where f.title = any (public.special_title_ids())), 9, '... and a special title');

-- Reel Bay: Master Angler gives the gold picture and the title.
select public.award_trophy('00000000-0000-0000-0000-00000000000a', 'reel-master');
select is((select season from public.trophies where player = '00000000-0000-0000-0000-00000000000a' and trophy = 'reel-legend-pic'), 3,
  'Master Angler gives Legend of the Bay at step 3 (gold ring)');
select ok(exists (select 1 from public.owned_titles where player = '00000000-0000-0000-0000-00000000000a' and title = 'reel-legend'),
  '... and the Legend of the Bay title');
select is((public.award_trophy('00000000-0000-0000-0000-00000000000a', 'reel-master') ->> 'won')::boolean, false, 'winning it again changes nothing');

-- Harvest Hollow: only the gold step counts.
select public.award_trophy('00000000-0000-0000-0000-00000000000b', 'hollow-farm', '{"step": 2}');
select ok(not exists (select 1 from public.owned_titles where player = '00000000-0000-0000-0000-00000000000b'), 'silver farm gives no title');
select public.award_trophy('00000000-0000-0000-0000-00000000000b', 'hollow-farm', '{"step": 3}');
select ok(exists (select 1 from public.owned_titles where player = '00000000-0000-0000-0000-00000000000b' and title = 'hollow-legend'),
  'gold farm (level 20) gives Harvest Legend');
select ok(exists (select 1 from public.trophies where player = '00000000-0000-0000-0000-00000000000b' and trophy = 'hollow-legend-pic'),
  '... and its picture');

select set_config('role', 'authenticated', true),
       set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-00000000000a', 'role', 'authenticated')::text, true);
select throws_ok($$ select public.far_rewards_give(auth.uid(), 'reel-master', 0) $$, '42501', null, 'a pupil cannot give themselves a reward');

select * from finish();
rollback;
