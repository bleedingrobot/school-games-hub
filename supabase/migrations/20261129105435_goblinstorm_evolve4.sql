-- Goblin Storm: four evolutions in one run (James, 29 Nov 2026 NZ).
--   1. A new measure, goblinstorm_best_evolutions: the most weapons evolved in one finished run (4 = every weapon slot).
--   2. The Full Power achievement (goal 4) on it.
--   3. The Four Storms Star trophy: given by a watcher on goblinstorm_runs when a finished run has 4 or more evolutions
--      (record_goblinstorm_run sets runs.evolutions when the run ends). Never for maths.
--   4. Back-award: the achievement and the trophy for everyone who already has a run with 4 evolutions.
-- record_goblinstorm_run needs no change: it already saves each run's evolutions and checks achievements after.

insert into public.achievement_measures (measure) values ('goblinstorm_best_evolutions');

-- Same as 20261122000400 with goblinstorm_best_evolutions.
create or replace function public.goblinstorm_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'goblinstorm_runs', (select count(*) from public.goblinstorm_runs r
                         where r.player = who and r.outcome in ('won', 'survived', 'lost')),
    'goblinstorm_evolutions', coalesce((select cardinality(s.codex) from public.goblinstorm_saves s where s.player = who), 0),
    'goblinstorm_bosses', coalesce((select cardinality(s.bosses) from public.goblinstorm_saves s where s.player = who), 0),
    'goblinstorm_heroes', 2 + coalesce((select cardinality(s.heroes) from public.goblinstorm_saves s where s.player = who), 0),
    'goblinstorm_gate', coalesce((select case when public.goblinstorm_shop_full(s.shop) and 4 = any (s.bosses) then 1 else 0 end
                                  from public.goblinstorm_saves s where s.player = who), 0),
    'goblinstorm_best_evolutions', coalesce((select max(cardinality(r.evolutions)) from public.goblinstorm_runs r
                                             where r.player = who and not r.open), 0))
$$;

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('goblinstorm-evolve4', 'goblinstorm', 'Full Power', '🌟', 'goblinstorm_best_evolutions', 4, 8,
   'Evolve all 4 weapons in one Goblin Storm run.', 3);

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('goblinstorm-evolve4', 'goblinstorm', 'Four Storms Star', 'Evolve 4 weapons in one Goblin Storm run.', 'trophy', 'once', null, 353);

create function public.goblinstorm_run_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not new.open and coalesce(cardinality(new.evolutions), 0) >= 4
     and (tg_op = 'INSERT' or old.open or coalesce(cardinality(old.evolutions), 0) < 4) then
    perform public.award_trophy(new.player, 'goblinstorm-evolve4', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Goblin Storm trophy failed (%)', sqlstate;
  return null;
end;
$$;
revoke execute on function public.goblinstorm_run_trophies() from public, anon, authenticated;

create trigger trophies_when_run_saved
after insert or update of open, evolutions on public.goblinstorm_runs
for each row
execute function public.goblinstorm_run_trophies();

-- Back-award, earned now (the first such run's time isn't kept as a feat).
do $$
declare
  p uuid;
begin
  for p in select distinct r.player from public.goblinstorm_runs r
           where not r.open and coalesce(cardinality(r.evolutions), 0) >= 4 loop
    perform public.award_trophy(p, 'goblinstorm-evolve4', '{}'::jsonb);
    perform public.award_achievements(p, 'goblinstorm', now());
  end loop;
end;
$$;
