-- Class quests of Falcon Flight, Iron Thunder, Star Web, Circuit Racer, Glyph Gates and Order Up (migration 20261217234604): what the watchers count.
-- Run on a throw-away copy: scripts/scratch-db.sh quests, then scripts/scratch-test.sh quests supabase/tests/database/new_games_quests.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(6);

insert into auth.users (id, email) values ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select set_config('test.cls', (select default_class::text from public.schools where id = 1), true);
-- A weekly Falcon Flight quest and a weekly Iron Thunder quest are running in Ana's class.
insert into public.class_quests (class_id, kind, starts_on, ends_on) values
  (current_setting('test.cls')::uuid, 'falcon-total', public.nz_day(now()), public.nz_day(now()) + 6),
  (current_setting('test.cls')::uuid, 'iron-total', public.nz_day(now()), public.nz_day(now()) + 6);

create function pg_temp.ana() returns uuid language sql as $$ select '00000000-0000-0000-0000-00000000000a'::uuid $$;
create function pg_temp.tally(what text) returns integer language sql as $$
  select coalesce(sum(n), 0)::integer from public.quest_tallies q where q.player = pg_temp.ana() and q.measure = what
$$;

select is((select count(*)::integer from public.quest_kinds
           where id ~ '^(falcon|iron|starweb|circuit|glyph|orderup)-(daily|total)$'), 12, 'two quests for each of the six games');

-- ---- Falcon Flight: a finished flight counts (even a limped one); starting one doesn't ----
insert into public.falcon_runs (player, seed, wave) values (pg_temp.ana(), '111111', '1');
select is(pg_temp.tally('falcon_finishes'), 0, 'starting a flight doesn''t count');
update public.falcon_runs set open = false, finished_at = now(), outcome = 'limped' where seed = '111111';
select is(pg_temp.tally('falcon_finishes'), 1, 'a finished flight counts, even a limped one');
insert into public.falcon_runs (player, seed, wave) values (pg_temp.ana(), '222222', '1');
-- Closed with no finish time (a tidy-up) doesn't count.
update public.falcon_runs set open = false where seed = '222222';
select is(pg_temp.tally('falcon_finishes'), 1, 'a flight closed with no finish time doesn''t count');

-- ---- Iron Thunder: a race counts when it gets a finish time ----
insert into public.iron_races (player, seed, setup) values (pg_temp.ana(), 5, '{}');
select is(pg_temp.tally('iron_finishes'), 0, 'starting a race doesn''t count');
update public.iron_races set finished_at = now(), place = 5, steps = 100 where seed = 5;
select is(pg_temp.tally('iron_finishes'), 1, 'a finished race counts, whatever the place');

select * from finish();
rollback;
