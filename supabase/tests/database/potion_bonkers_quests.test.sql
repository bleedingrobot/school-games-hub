-- Potion Shop's and Smash Quest's class quests (migrations 20261129114517, 20261201145250): what the watchers count.
-- Run on a throw-away copy: scripts/scratch-db.sh quests, then scripts/scratch-test.sh quests supabase/tests/database/potion_bonkers_quests.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

insert into auth.users (id, email) values ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select set_config('test.cls', (select default_class::text from public.schools where id = 1), true);
-- A daily Potion Shop quest and a weekly Smash Quest quest are running in Ana's class.
insert into public.class_quests (class_id, kind, starts_on, ends_on) values
  (current_setting('test.cls')::uuid, 'potion-daily', public.nz_day(now()), public.nz_day(now()) + 6),
  (current_setting('test.cls')::uuid, 'bonkers-total', public.nz_day(now()), public.nz_day(now()) + 6);

create function pg_temp.ana() returns uuid language sql as $$ select '00000000-0000-0000-0000-00000000000a'::uuid $$;
create function pg_temp.tally(what text) returns integer language sql as $$
  select coalesce(sum(n), 0)::integer from public.quest_tallies q where q.player = pg_temp.ana() and q.measure = what
$$;
create function pg_temp.shop(day text, right_today integer) returns jsonb language sql as $$
  select jsonb_build_object('shop', jsonb_build_object('coins', 1), 'day', day, 'rightToday', right_today,
    'batch', jsonb_build_object('seed', 'aaa'), 'slot', right_today)
$$;

select is((select count(*)::integer from public.quest_kinds where id like 'potion-%' or id like 'bonkers-%'), 4, 'two quests each');

-- ---- Potion Shop: right answers (the game's own rightToday going up) ----
insert into public.potion_shops (player, data) values (pg_temp.ana(), pg_temp.shop('2026-12-01', 0));
select is(pg_temp.tally('potion_answers'), 0, 'opening a shop is not an answer');
update public.potion_shops set data = pg_temp.shop('2026-12-01', 1);
update public.potion_shops set data = pg_temp.shop('2026-12-01', 2);
select is(pg_temp.tally('potion_answers'), 2, 'each right answer counts');
update public.potion_shops set data = pg_temp.shop('2026-12-01', 2) || '{"slot": 3}';
select is(pg_temp.tally('potion_answers'), 2, 'a wrong answer (the slot moves on, rightToday doesn''t) doesn''t');
update public.potion_shops set data = pg_temp.shop('2026-12-02', 1);
select is(pg_temp.tally('potion_answers'), 3, 'the first right answer of a new day counts');
update public.potion_shops set data = pg_temp.shop('2026-12-02', 0);
select is(pg_temp.tally('potion_answers'), 3, 'a teacher''s reset back to 0 doesn''t');

-- ---- Smash Quest: finished adventures (won or lost) ----
insert into public.bonkers_adventures (player, seed, quest, adventure, questions)
values (pg_temp.ana(), '111111', 'laundry:wins:4:0', '{}', '[]');
update public.bonkers_adventures set open = false, finished_at = now(), result = '{"won": false}' where seed = '111111';
insert into public.bonkers_adventures (player, seed, quest, adventure, questions)
values (pg_temp.ana(), '222222', 'laundry:wins:4:0', '{}', '[]');
select is(pg_temp.tally('bonkers_adventures'), 1, 'a finished adventure counts, even a lost one; starting one doesn''t');
-- The New Season tidy-up closes an open adventure without a result.
update public.bonkers_adventures set open = false, finished_at = now() where seed = '222222';
select is(pg_temp.tally('bonkers_adventures'), 1, 'an adventure closed without a result doesn''t count');

select * from finish();
rollback;
