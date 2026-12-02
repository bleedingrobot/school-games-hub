-- Iron Thunder, Stage 7: the arena games (docs/IRON-PLAN.md, section 6; shared/iron/arena.ts): Demolition Derby ('derby'),
-- Free-for-all ('ffa') and Flag Raid ('flag'), 3 minutes on a race track against 7 computer cars. The server function
-- replays each game and places it like a race (coins 10 + 8/5/3, points 2 or 4, one of the day's 8). record_iron_race
-- now takes these modes; like the Eliminator they don't change the best race time. Nothing else changes.

create or replace function public.record_iron_race(player uuid, seed integer, place integer, steps integer, best_lap integer, coins integer,
  points integer, inputs text, unlimited boolean, extras jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  mode text := coalesce(extras ->> 'mode', 'quick');
  had public.iron_progress;
  saved jsonb;
  status text;
  won jsonb;
  old_lap integer;
  lap integer;
begin
  perform public.gem_keep_check_player(player);
  if mode not in ('quick', 'cup', 'trial', 'elim', 'derby', 'ffa', 'flag') then
    raise exception 'That race is not right.' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('iron:' || player::text, 0));
  select * into had from public.iron_progress p where p.player = record_iron_race.player;

  -- A later cup race must still be the next race of the cup in progress (an already finished race is a duplicate).
  if mode = 'cup' and coalesce((extras #>> '{expect,race}')::integer, 0) > 0
     and exists (select 1 from public.iron_races r
                 where r.player = record_iron_race.player and r.seed = record_iron_race.seed and r.finished_at is null)
     and (had.cup_run is null
          or had.cup_run ->> 'cup' is distinct from extras #>> '{expect,cup}'
          or (had.cup_run ->> 'tier')::integer is distinct from (extras #>> '{expect,tier}')::integer
          or (had.cup_run ->> 'race')::integer is distinct from (extras #>> '{expect,race}')::integer) then
    return jsonb_build_object('status', 'stale', 'today',
      case when had.day = (now() at time zone 'Pacific/Auckland')::date then had.day_races else 0 end, 'coins', coalesce(had.coins, 0));
  end if;

  saved := public.record_iron_finish(player, seed, place, steps, best_lap, coins, points, inputs, unlimited);
  status := saved ->> 'status';
  if status not in ('best', 'saved') then
    return saved;
  end if;

  -- The best race time counts 3-lap races against the pack only (Quick Race and Grand Prix).
  if mode in ('trial', 'elim', 'derby', 'ffa', 'flag') then
    update public.iron_progress p set best_steps = coalesce(had.best_steps, 0) where p.player = record_iron_race.player;
    status := 'saved';
  end if;

  if mode = 'cup' then
    won := case when jsonb_typeof(extras -> 'cups') = 'object' then extras -> 'cups' end;
    update public.iron_progress p
    set cup_run = case when jsonb_typeof(extras -> 'run') = 'object' then extras -> 'run' end,
        cups = coalesce(won, p.cups),
        cups_won = case when won is null then p.cups_won
                        else (select coalesce(sum(least(3, greatest(0, (v.value)::integer))), 0)::integer
                              from jsonb_each_text(won) v where v.value ~ '^[0-9]+$') end
    where p.player = record_iron_race.player;
  end if;

  if mode = 'trial' and jsonb_typeof(extras -> 'trial') = 'object' then
    lap := coalesce((extras #>> '{trial,lap}')::integer, 0);
    select t.best_lap into old_lap from public.iron_trials t
    where t.player = record_iron_race.player and t.track = extras #>> '{trial,track}';
    if lap > 0 and (old_lap is null or lap < old_lap) then
      insert into public.iron_trials as t (player, track, best_lap, seed, setup, inputs)
      values (player, extras #>> '{trial,track}', lap, seed, extras #> '{trial,setup}', coalesce(extras #>> '{trial,inputs}', ''))
      on conflict on constraint iron_trials_pkey do update
      set best_lap = excluded.best_lap, seed = excluded.seed, setup = excluded.setup, inputs = excluded.inputs, updated_at = now();
      status := 'best';
    end if;
  end if;

  return saved || jsonb_build_object('status', status);
end;
$$;
