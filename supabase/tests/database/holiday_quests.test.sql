-- Holiday quests (migrations 20261206102927_holiday_quests.sql, 20261206151630_quest_pictures.sql): who is in it, wins in a window, rewards, admin switch.
-- Tallies are written straight onto window days, so the test passes on any day.
begin;
create extension if not exists pgtap with schema extensions;
select plan(15);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
insert into public.pupil_years (student_id, year_level, school_year, set_by) values
  ('00000000-0000-0000-0000-00000000000a', 5, public.nz_school_year(), 'pupil'),
  ('00000000-0000-0000-0000-00000000000b', 3, public.nz_school_year(), 'pupil');

create function pg_temp.ana() returns uuid language sql as $$ select '00000000-0000-0000-0000-00000000000a'::uuid $$;
-- Adds n to a Matariki challenge on a day in the 2027 window (or `d`) and checks for a win.
create function pg_temp.go(c text, n integer, d date default date '2027-06-20') returns void language plpgsql as $$
declare m text;
begin
  select measure into m from public.holiday_challenges where quest = 'matariki' and id = c;
  insert into public.quest_tallies (player, measure, day, n) values (pg_temp.ana(), m, d, n)
  on conflict (player, measure, day) do update set n = public.quest_tallies.n + excluded.n;
  perform public.holiday_check(pg_temp.ana(), m, date '2027-06-20');
end;
$$;

select is((select count(*)::integer from public.holiday_quests), 7, 'seven holiday quests');
select is((select count(*)::integer from public.holiday_challenges where quest = 'matariki'), 9, 'Matariki has nine stars');

select pg_temp.go('toonflap', 4);
select is((select count(*)::integer from public.holiday_wins), 0, 'not enough runs yet');
select pg_temp.go('toonflap', 1);
select ok(exists (select 1 from public.holiday_wins where player = pg_temp.ana() and quest = 'matariki' and year = 2027 and challenge = 'toonflap'),
  'the fifth run lights a star');
select ok(exists (select 1 from public.owned_titles where player = pg_temp.ana() and title = 'matariki-gazer'), 'first star: Star Gazer');

-- A tally before the window doesn't count.
select pg_temp.go('marble', 9, date '2027-06-01');
select is((select count(*)::integer from public.holiday_wins where player = pg_temp.ana()), 1, 'goes before the window don''t count');

select pg_temp.go(c.id, c.amount) from public.holiday_challenges c where c.quest = 'matariki' and c.id in ('potion', 'diamond');
select ok(exists (select 1 from public.owned_frames where player = pg_temp.ana() and frame = 'matariki-stars')
          and exists (select 1 from public.trophies where player = pg_temp.ana() and trophy = 'holiday-matariki' and season = 1),
  '3 stars: the frame and the bronze trophy');
select ok(exists (select 1 from public.trophies where player = pg_temp.ana() and trophy = 'holiday-matariki-pic' and season = 1),
  'the bronze trophy brings the Matariki profile picture');

select pg_temp.go(c.id, c.amount) from public.holiday_challenges c where c.quest = 'matariki' and c.id not in ('toonflap', 'potion', 'diamond');
select is((select count(*)::integer from public.holiday_wins where player = pg_temp.ana()), 9, 'all nine stars');
select ok(exists (select 1 from public.owned_titles where player = pg_temp.ana() and title = 'matariki-legend')
          and exists (select 1 from public.trophies where player = pg_temp.ana() and trophy = 'holiday-matariki' and season = 3),
  'Matariki Star: legend title and the gold trophy');
select is((select max(season) from public.trophies where player = pg_temp.ana() and trophy = 'holiday-matariki-pic'), 3,
  'the gold trophy gives the picture its gold ring');

-- Only switched on by an admin, and only in its window.
select ok(not public.holiday_running(1, 'matariki', 2027, date '2027-06-20'), 'off until an admin switches it on');
insert into public.holiday_runs (school_id, quest, year) values (1, 'matariki', 2027);
select ok(public.holiday_running(1, 'matariki', 2027, date '2027-06-20') and not public.holiday_running(1, 'matariki', 2027, date '2027-07-03'),
  'on once switched on, only in its window');

set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-00000000000b", "email": "ben@douglaspark.school.nz"}', true);
select is(public.my_holiday(), null, 'a Year 3 pupil gets no holiday card');
select throws_ok($$select public.admin_set_holiday('matariki', 2027, true)$$, '42501', null, 'a pupil can''t switch it on');

select * from finish();
rollback;
