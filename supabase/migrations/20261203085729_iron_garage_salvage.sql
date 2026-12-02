-- Iron Thunder, Stages 8b and 8c: the Garage, and Salvage Hunt.
-- Salvage Hunt (shared/iron/salvage.ts): record_iron_race (copy of 20261203083727_iron_rewards.sql) takes mode 'salvage',
-- which doesn't change the best race time. The rest is the Garage (docs/IRON-PLAN.md, section 12; shared/iron/garage.ts). Looks bought with coins: paint
-- jobs, decals, wheels, exhaust flames and horns. All 9 cars stay free. What a pupil owns and what each car wears is one
-- jsonb on iron_progress, checked and made by the server function (garage.ts buyItem / wearItem); iron_garage_save keeps
-- it only if it hasn't changed since it was read and the coins are there, so two taps at once can't spend twice.

alter table public.iron_progress
  add column garage jsonb not null default '{}'::jsonb check (jsonb_typeof(garage) = 'object' and length(garage::text) <= 8000);

create or replace function public.iron_load(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'coins', coalesce(p.coins, 0), 'races', coalesce(p.races, 0), 'wins', coalesce(p.wins, 0), 'podiums', coalesce(p.podiums, 0),
    'best', coalesce(p.best_steps, 0),
    'today', case when p.day = (now() at time zone 'Pacific/Auckland')::date then p.day_races else 0 end,
    'cups', coalesce(p.cups, '{}'::jsonb),
    'run', p.cup_run,
    'guide', coalesce(p.guide_done, false),
    'laps', coalesce((select jsonb_object_agg(t.track, t.best_lap) from public.iron_trials t where t.player = me.who), '{}'::jsonb),
    'garage', coalesce(p.garage, '{}'::jsonb))
  from (select iron_load.player as who) me
  left join public.iron_progress p on p.player = me.who
$$;

-- Saves the garage the server function made: only if it still holds `expect` and there are `cost` coins. The coins left,
-- or null (it changed, or not enough coins: the function says so and the pupil tries again).
create function public.iron_garage_save(player uuid, expect jsonb, garage jsonb, cost integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  left_over integer;
begin
  perform public.gem_keep_check_player(player);
  if garage is null or jsonb_typeof(garage) <> 'object' or cost is null or cost < 0 then
    raise exception 'That garage is not right.' using errcode = '22023';
  end if;
  insert into public.iron_progress (player) values (player) on conflict do nothing;
  update public.iron_progress p
  set garage = iron_garage_save.garage, coins = p.coins - cost, updated_at = now()
  where p.player = iron_garage_save.player and p.garage = coalesce(expect, '{}'::jsonb) and p.coins >= cost
  returning p.coins into left_over;
  return left_over;
end;
$$;

revoke execute on function public.iron_garage_save(uuid, jsonb, jsonb, integer) from public, anon, authenticated;
grant execute on function public.iron_garage_save(uuid, jsonb, jsonb, integer) to service_role;

-- ---------------------------------------------------------------------------
-- Salvage Hunt
-- ---------------------------------------------------------------------------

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
  feats jsonb := case when jsonb_typeof(extras -> 'feats') = 'object' then extras -> 'feats' end;
begin
  perform public.gem_keep_check_player(player);
  if mode not in ('quick', 'cup', 'trial', 'elim', 'derby', 'ffa', 'flag', 'salvage') then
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

  -- The best race time counts 3-lap races against the pack only (Quick Race and Grand Prix), not Salvage Hunt.
  if mode in ('trial', 'elim', 'derby', 'ffa', 'flag', 'salvage') then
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

  -- Stage 8a: what the replay found (orange boosts, crates right, a Derby won with every life), for the achievements.
  if feats is not null then
    update public.iron_progress p
    set orange_boosts = p.orange_boosts + least(60, greatest(0, coalesce((feats ->> 'orange')::integer, 0))),
        best_crates = greatest(p.best_crates, least(40, greatest(0, coalesce((feats ->> 'crates')::integer, 0)))),
        derby_flawless = p.derby_flawless + case when mode = 'derby' and feats ->> 'flawless' = 'true' then 1 else 0 end
    where p.player = record_iron_race.player;
  end if;
  if feats is not null or mode = 'cup' then
    begin
      perform public.game_progress_changed(player, 'iron');
    exception when others then
      raise warning 'Iron Thunder achievements failed (%)', sqlstate;
    end;
  end if;

  return saved || jsonb_build_object('status', status);
end;
$$;
