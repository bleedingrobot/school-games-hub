-- Iron Thunder, Stage 7: the arena games (docs/IRON-PLAN.md, section 6; shared/iron/arena.ts): Demolition Derby ('derby'),
-- Free-for-all ('ffa') and Flag Raid ('flag'), 3 minutes on a race track against 7 computer cars. The server function
-- replays each game and places it like a race (coins 10 + 8/5/3, points 2 or 4, one of the day's 8). record_iron_race
-- now takes these modes; like the Eliminator they don't change the best race time. And record_iron_live_arena (below)
-- saves an arena game played live.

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

-- Stage 7b: an arena game live with friends saves like a live race, but its place comes from the race room's signed final
-- order (the score is made by every device through the room, so one car's replay can't settle it; shared/iron/arena.ts).
-- The server function checks the signature and passes the racer's place among the racers.
create function public.record_iron_live_arena(player uuid, live_id bigint, place integer, steps integer, inputs text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Pacific/Auckland')::date;
  row public.iron_live;
  mine public.iron_live_racers;
  had public.iron_progress;
  done integer;
  pl integer;
  people integer;
  won integer := 0;
  pts integer := 0;
  status text := 'saved';
begin
  perform public.gem_keep_check_player(player);
  if steps is null or steps <= 0 or place is null or place not between 1 and 4 then
    raise exception 'That finish is not right.' using errcode = '22023';
  end if;
  select * into row from public.iron_live l where l.id = record_iron_live_arena.live_id for update;
  select * into mine from public.iron_live_racers r where r.live_id = row.id and r.player = record_iron_live_arena.player;
  if row.id is null or mine.live_id is null or row.started_at is null then
    raise exception 'That race is not right.' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('iron:' || player::text, 0));
  select * into had from public.iron_progress p where p.player = record_iron_live_arena.player;
  select count(*) into people from public.iron_live_racers r where r.live_id = row.id;
  if mine.finished_at is not null then
    return jsonb_build_object('status', 'duplicate', 'place', mine.place, 'racers', people, 'coins', 0, 'total', coalesce(had.coins, 0));
  end if;
  pl := least(4, greatest(1, coalesce(record_iron_live_arena.place, 4)));
  done := case when had.live_day = today then had.live_day_races else 0 end;
  if done < 8 then
    won := 10 + case pl when 1 then 8 when 2 then 5 when 3 then 3 else 0 end;
    pts := case when pl <= 3 then 4 else 2 end;
  else
    status := 'extra';
  end if;
  update public.iron_live_racers r set steps = record_iron_live_arena.steps, place = pl, finished_at = now()
  where r.live_id = row.id and r.racer = mine.racer;
  -- The pit crew's race row (from iron_store_race): finished, so it counts as a race on Site Pulse and takes no more answers.
  update public.iron_races r
  set finished_at = now(), place = least(8, pl), steps = record_iron_live_arena.steps, best_lap = 0,
      coins = won, inputs = coalesce(record_iron_live_arena.inputs, ''), extra = status = 'extra', day = today
  where r.player = record_iron_live_arena.player and r.seed = row.seed and r.finished_at is null;
  insert into public.iron_progress as p (player, coins, races, wins, podiums, live_day, live_day_races)
  values (player, won, 1, case when pl = 1 then 1 else 0 end, case when pl <= 3 then 1 else 0 end, today, 1)
  on conflict on constraint iron_progress_pkey do update
  set coins = p.coins + excluded.coins,
      races = p.races + 1,
      wins = p.wins + excluded.wins,
      podiums = p.podiums + excluded.podiums,
      live_day_races = case when p.live_day = today then p.live_day_races + 1 else 1 end,
      live_day = today,
      updated_at = now();
  begin
    if pts > 0 then
      perform public.add_game_points(player, 'iron', pts, 'iron-live:' || row.id::text);
    else
      perform public.game_progress_changed(player, 'iron');
    end if;
  exception when others then
    raise warning 'Iron Thunder points failed (%)', sqlstate;
  end;
  return jsonb_build_object('status', status, 'place', pl, 'racers', people, 'coins', won, 'total', coalesce(had.coins, 0) + won);
end;
$$;

revoke all on function public.record_iron_live_arena(uuid, bigint, integer, integer, text) from public, anon, authenticated;
grant execute on function public.record_iron_live_arena(uuid, bigint, integer, integer, text) to service_role;
