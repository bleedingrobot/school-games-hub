-- Century Chest Double Turns Day for Circuit Racer (James, 3 Dec 2026; see 20261203104810_century_double_turns.sql).
-- record_circuit_finish is 20261123000200_circuit_worlds.sql with ONE change: the day's finishes allowed are
-- turns_today(player, 'circuit', 5) (10 on a pupil's Double Turns Day, 5 otherwise) instead of a flat 5. Finishes past the
-- normal 5 are still "extra" (no hub points), as on an Unlimited day; the unlimited flag still lifts the limit altogether.
-- Goblin Storm, Toon Flap and Marble Rush count their daily turns in their server functions, so they need no SQL change.

create or replace function public.record_circuit_finish(player uuid, road text, needs text[], need integer, seed text, steps integer, medal text,
  clean boolean, charged boolean, inputs text, unlimited boolean, hard boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Pacific/Auckland')::date;
  done integer;
  had public.circuit_progress;
  rank_new integer := case medal when 'gold' then 3 when 'silver' then 2 else 1 end;
  extra_turn boolean;
  points integer;
  is_hard boolean;
begin
  perform public.gem_keep_check_player(player);
  if road is null or seed is null or steps is null or steps <= 0 or medal is null or medal not in ('bronze', 'silver', 'gold') then
    raise exception 'That finish is not right.' using errcode = '22023';
  end if;
  -- One pupil's finishes are saved one at a time.
  perform pg_advisory_xact_lock(hashtextextended('circuit:' || player::text, 0));
  done := coalesce((select sum(p.day_finishes)::integer from public.circuit_progress p
                    where p.player = record_circuit_finish.player and p.day = today), 0);
  if exists (select 1 from public.circuit_runs r where r.player = record_circuit_finish.player and r.seed = record_circuit_finish.seed) then
    return jsonb_build_object('status', 'duplicate', 'today', done);
  end if;
  if needs is not null and coalesce(need, 0) > 0 and (
    select count(*) from public.circuit_progress p
    where p.player = record_circuit_finish.player and p.road = any (needs) and p.finishes > 0) < need then
    return jsonb_build_object('status', 'locked', 'today', done);
  end if;
  if done >= public.turns_today(player, 'circuit', 5) and not coalesce(unlimited, false) then
    return jsonb_build_object('status', 'done-today', 'today', done);
  end if;
  extra_turn := done >= 5;

  select * into had from public.circuit_progress p where p.player = record_circuit_finish.player and p.road = record_circuit_finish.road;
  -- Hard mode is for a road already finished.
  is_hard := coalesce(hard, false) and coalesce(had.finishes, 0) > 0;

  delete from public.circuit_runs r where r.created_at < now() - interval '30 days';
  insert into public.circuit_runs (player, road, seed, steps, medal, clean, charged, inputs, extra, day, hard)
  values (player, road, seed, steps, medal, coalesce(clean, false), coalesce(charged, false), coalesce(inputs, ''), extra_turn, today, is_hard);

  insert into public.circuit_progress as p (player, road, best_steps, medal, clean, charged, finishes, day, day_finishes, hard_finishes, hard_best)
  values (player, road, steps, medal, coalesce(clean, false), coalesce(charged, false), 1, today, 1, 0, null)
  on conflict on constraint circuit_progress_pkey do update
  set best_steps = least(p.best_steps, excluded.best_steps),
      medal = case when rank_new > case p.medal when 'gold' then 3 when 'silver' then 2 else 1 end then excluded.medal else p.medal end,
      clean = p.clean or excluded.clean,
      charged = p.charged or excluded.charged,
      finishes = p.finishes + 1,
      day_finishes = case when p.day = today then p.day_finishes + 1 else 1 end,
      day = today,
      hard_finishes = p.hard_finishes + case when is_hard then 1 else 0 end,
      hard_best = case when is_hard then least(coalesce(p.hard_best, excluded.best_steps), excluded.best_steps) else p.hard_best end,
      updated_at = now();

  points := case when extra_turn then 0 else 3 + case when medal = 'gold' and coalesce(had.medal, '') <> 'gold' then 2 else 0 end end;
  begin
    if points > 0 then
      perform public.add_game_points(player, 'circuit', points, seed);
    else
      perform public.game_progress_changed(player, 'circuit');
    end if;
  exception when others then
    raise warning 'Circuit Racer points failed (%)', sqlstate;
  end;
  return jsonb_build_object('status', case when had.player is null or steps < had.best_steps then 'best' else 'saved' end, 'today', done + 1);
end;
$$;
