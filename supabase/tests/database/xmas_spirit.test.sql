-- Christmas Spirit (migration 20261204071553_xmas_spirit.sql): who is in it, wins, rewards and the school meter.
-- Run on a throw-away copy: scripts/scratch-db.sh xmas, then scripts/scratch-test.sh xmas supabase/tests/database/xmas_spirit.test.sql
-- Tallies are written straight onto December days, so the test passes in any month; the parts that read today are skipped
-- outside December 2026.
begin;
create extension if not exists pgtap with schema extensions;
select plan(16);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
insert into public.pupil_years (student_id, year_level, school_year, set_by) values
  ('00000000-0000-0000-0000-00000000000a', 5, public.nz_school_year(), 'pupil'),
  ('00000000-0000-0000-0000-00000000000b', 3, public.nz_school_year(), 'pupil');

create function pg_temp.ana() returns uuid language sql as $$ select '00000000-0000-0000-0000-00000000000a'::uuid $$;
create function pg_temp.win(c text, n integer) returns void language plpgsql as $$
declare m text;
begin
  select measure into m from public.xmas_challenges where id = c;
  insert into public.quest_tallies (player, measure, day, n) values (pg_temp.ana(), m, date '2026-12-05', n)
  on conflict (player, measure, day) do update set n = public.quest_tallies.n + excluded.n;
  perform public.xmas_check(pg_temp.ana(), m);
end;
$$;

select is((select count(*)::integer from public.xmas_challenges), 10, '10 challenges');
select ok(public.xmas_player(pg_temp.ana()) and not public.xmas_player('00000000-0000-0000-0000-00000000000b'),
  'a Year 5 pupil is in it, a Year 3 pupil is not');

select pg_temp.win('toonflap', 4);
select is((select count(*)::integer from public.xmas_wins), 0, 'not enough runs yet');
select pg_temp.win('toonflap', 1);
select is((select count(*)::integer from public.xmas_wins where player = pg_temp.ana()), 1, 'the fifth run finishes it');
select ok(exists (select 1 from public.owned_titles where player = pg_temp.ana() and title = 'xmas-elf'), 'first challenge: Santa''s Little Helper');

-- A November tally doesn't count.
insert into public.quest_tallies (player, measure, day, n) values (pg_temp.ana(), 'goblinstorm_runs', date '2026-11-30', 9);
select public.xmas_check(pg_temp.ana(), 'goblinstorm_runs');
select is((select count(*)::integer from public.xmas_wins where player = pg_temp.ana()), 1, 'goes before December don''t count');

select pg_temp.win(c.id, c.amount) from public.xmas_challenges c where c.id in ('goblinstorm', 'archery');
select ok(exists (select 1 from public.owned_frames where player = pg_temp.ana() and frame = 'xmas-candy'), '3 challenges: the Candy Cane frame');
select ok(exists (select 1 from public.trophies where player = pg_temp.ana() and trophy = 'xmas-spirit' and season = 1), '... and the bronze trophy');

select pg_temp.win(c.id, c.amount) from public.xmas_challenges c where c.id not in ('toonflap', 'goblinstorm', 'archery');
select is((select count(*)::integer from public.xmas_wins where player = pg_temp.ana()), 10, 'all 10 done');
select is((select count(*)::integer from public.owned_titles where player = pg_temp.ana() and title like 'xmas-%'), 4, 'every Christmas title');
select ok(exists (select 1 from public.owned_frames where player = pg_temp.ana() and frame = 'xmas-star')
          and exists (select 1 from public.trophies where player = pg_temp.ana() and trophy = 'xmas-spirit' and season = 3),
  'the Christmas Legend: Golden Star frame and gold trophy');

-- Only a school admin starts it; until then nobody sees it.
select ok(not public.xmas_running(1, date '2026-12-10'), 'off until an admin starts it');
insert into public.xmas_runs (school_id, started_on) values (1, date '2026-12-04');
select ok(public.xmas_running(1, date '2026-12-10') and not public.xmas_running(1, date '2027-01-02'), 'on once started, until the end of December');

-- What the home page and a classmate see.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-00000000000b", "email": "ben@douglaspark.school.nz"}', true);
select is(public.my_xmas(), null, 'a Year 3 pupil gets no Christmas card');
select throws_ok('select public.admin_start_xmas()', '42501', null, 'a pupil can''t start it');
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-00000000000a", "email": "ana@douglaspark.school.nz"}', true);
select case when (now() at time zone 'Pacific/Auckland')::date between date '2026-12-01' and date '2026-12-31'
  then is((public.my_xmas() ->> 'school')::integer >= 10 and (public.my_xmas() ->> 'legends')::integer >= 1, true, 'the meter counts her 10')
  else skip('only in December 2026', 1) end;

select * from finish();
rollback;
