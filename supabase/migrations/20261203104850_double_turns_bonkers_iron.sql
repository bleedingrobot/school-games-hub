-- Century Chest Double Turns Day for Iron Thunder (James, 3 Dec 2026; see 20261203104810_century_double_turns.sql).
-- Smash Quest (bonkers) needs no SQL: its limit is counted in the function, which reads settings_of().double_days.
--
-- As 20261202051952_iron.sql, but the day's races are twice 8 on a Double Turns Day (turns_today). Races past the normal 8
-- are extra turns as ever: full rewards in the game, no hub points.
create or replace function public.record_iron_finish(player uuid, seed integer, place integer, steps integer, best_lap integer, coins integer,
  points integer, inputs text, unlimited boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Pacific/Auckland')::date;
  done integer;
  had public.iron_progress;
  extra_turn boolean;
begin
  perform public.gem_keep_check_player(player);
  if seed is null or place is null or place not between 1 and 8 or steps is null or steps <= 0
     or coins is null or coins < 0 or coins > 100 or points is null or points < 0 or points > 10 then
    raise exception 'That finish is not right.' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('iron:' || player::text, 0));
  select * into had from public.iron_progress p where p.player = record_iron_finish.player;
  done := case when had.day = today then had.day_races else 0 end;
  if not exists (select 1 from public.iron_races r
                 where r.player = record_iron_finish.player and r.seed = record_iron_finish.seed and r.finished_at is null) then
    return jsonb_build_object('status', 'duplicate', 'today', done, 'coins', coalesce(had.coins, 0));
  end if;
  if done >= public.turns_today(player, 'iron', 8) and not coalesce(unlimited, false) then
    return jsonb_build_object('status', 'done-today', 'today', done, 'coins', coalesce(had.coins, 0));
  end if;
  extra_turn := done >= 8;

  update public.iron_races r
  set finished_at = now(), place = record_iron_finish.place, steps = record_iron_finish.steps,
      best_lap = greatest(0, coalesce(record_iron_finish.best_lap, 0)), coins = record_iron_finish.coins,
      inputs = coalesce(record_iron_finish.inputs, ''), extra = extra_turn, day = today
  where r.player = record_iron_finish.player and r.seed = record_iron_finish.seed;

  insert into public.iron_progress as p (player, coins, races, wins, podiums, best_steps, day, day_races)
  values (player, coins, 1, case when place = 1 then 1 else 0 end, case when place <= 3 then 1 else 0 end, steps, today, 1)
  on conflict on constraint iron_progress_pkey do update
  set coins = p.coins + excluded.coins,
      races = p.races + 1,
      wins = p.wins + excluded.wins,
      podiums = p.podiums + excluded.podiums,
      best_steps = case when p.best_steps = 0 then excluded.best_steps else least(p.best_steps, excluded.best_steps) end,
      day_races = case when p.day = today then p.day_races + 1 else 1 end,
      day = today,
      updated_at = now();

  begin
    if not extra_turn and points > 0 then
      perform public.add_game_points(player, 'iron', points, 'iron:' || seed::text);
    else
      perform public.game_progress_changed(player, 'iron');
    end if;
  exception when others then
    raise warning 'Iron Thunder points failed (%)', sqlstate;
  end;
  return jsonb_build_object(
    'status', case when coalesce(had.best_steps, 0) = 0 or steps < had.best_steps then 'best' else 'saved' end,
    'today', done + 1, 'coins', coalesce(had.coins, 0) + coins);
end;
$$;
