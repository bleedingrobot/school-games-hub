-- The avatar maker's locked pieces (migration 20261224064500, docs/AVATAR-PLAN.md): a pupil can only wear what they have
-- unlocked, pieces are given for achievements and trophies and kept for ever, and pupils can't write any of it.
begin;
create extension if not exists pgtap with schema extensions;
select plan(17);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000f', 'fin@douglaspark.school.nz');
update public.profiles set role = 'teacher' where id = '00000000-0000-0000-0000-00000000000f';

create function pg_temp.act_as(id text, email text) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', id, 'email', email, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.ana() returns void language sql as $$ select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz') $$;
create function pg_temp.worn() returns jsonb language sql as $$ select avatar from public.profiles where id = '00000000-0000-0000-0000-00000000000a' $$;

-- ---- Nothing directly ----
select pg_temp.ana();
select throws_ok($$ insert into public.avatar_unlocks (player, part, item) values (auth.uid(), 'hat', 'wizard') $$, '42501', null, 'a pupil cannot unlock a piece themselves');
select throws_ok($$ select public.avatar_sync(auth.uid()) $$, '42501', null, '... or call the server''s part');

-- ---- A new pupil ----
select is(public.my_avatar_items() -> 'owned', '[]'::jsonb, 'a new pupil has no locked pieces');
select throws_ok($$ select public.save_my_avatar('{"kind":"kid","hat":"wizard"}') $$, '22023', 'You haven''t unlocked that piece yet.', 'a locked hat is refused');
select throws_ok($$ select public.save_my_avatar('{"kind":"shark"}') $$, '22023', 'You haven''t unlocked that piece yet.', '... and a locked character');
select lives_ok($$ select public.save_my_avatar('{"kind":"tiger","hat":"party","theme":"menu"}') $$, 'free pieces are fine');
reset role;
select is(pg_temp.worn(), '{"kind":"tiger","hat":"party","theme":"menu"}'::jsonb, 'and saved');
select ok(exists (select 1 from public.achievements where player = '00000000-0000-0000-0000-00000000000a' and achievement = 'avatar-first'), 'the first look earns Fresh Face');

-- ---- Achievements and trophies unlock ----
insert into public.achievements (player, achievement, earned_at)
select '00000000-0000-0000-0000-00000000000a', t.id, now() from public.achievement_types t where t.game = 'chess' order by t.sort limit 11
on conflict do nothing;
select public.award_trophy('00000000-0000-0000-0000-00000000000a', 'archery-feather');
select pg_temp.ana();
select lives_ok($$ select public.save_my_avatar('{"kind":"shark","hat":"wizard"}') $$, 'twelve achievements unlock the wizard hat, straight away');
select ok(public.my_avatar_items() -> 'owned' @> '["hat:laurel","hat:wizard","neck:medal","buddy:slime"]', 'a trophy unlocks its own piece');
select ok(not (public.my_avatar_items() -> 'owned' ? 'kind:phoenix'), 'the big ones are still locked');
select ok(jsonb_array_length(public.my_avatar_items() -> 'fresh') > 5, 'they are new');
select public.mark_my_avatar_items_seen();
select is(public.my_avatar_items() -> 'fresh', '[]'::jsonb, '... once');
reset role;
select ok(exists (select 1 from public.trophies where player = '00000000-0000-0000-0000-00000000000a' and trophy = 'style-star'), 'ten pieces win the Style Star');

-- ---- Kept when a New Season clears the achievements ----
delete from public.achievements where player = '00000000-0000-0000-0000-00000000000a';
select pg_temp.ana();
select lives_ok($$ select public.save_my_avatar('{"kind":"owl","hat":"wizard"}') $$, 'a piece is kept for ever');
select throws_ok($$ select public.save_my_avatar('{"kind":"owl","hat":"gold-crown"}') $$, '22023', null, 'and a locked one still refused');

-- ---- Teachers can wear anything ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000f', 'fin@douglaspark.school.nz');
select lives_ok($$ select public.save_my_avatar('{"kind":"gold-dragon","hat":"gold-crown"}') $$, 'a teacher can wear every piece');

select * from finish();
rollback;
