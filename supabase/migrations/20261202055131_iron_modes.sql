-- Iron Thunder, Stage 4: Grand Prix, Time Trial, Eliminator and Chief's guided go (docs/IRON-PLAN.md, sections 6, 10 and 11).
-- Builds on 20261202051952_iron.sql. The game stays hidden behind its code switch (src/games/iron/switch.ts) until Stage 5.
--
-- 1. iron_progress gains: cups (the highest tier won per cup: 1 Bronze, 2 Silver, 3 Gold), cup_run (the cup in progress:
--    its grid, races done and points, shared/iron/cups.ts CupRun), cups_won (tiers won, for counts) and guide_done.
-- 2. iron_trials: each pupil's best Time Trial lap per track, with the race it came from (setup and keys) so the game can
--    draw it as a see-through ghost. Server only.
-- 3. iron_load also gives cups, run, guide and laps (best Time Trial lap per track).
-- 4. record_iron_race: saves a replayed race in any mode in one locked step. It refuses a cup race that is no longer the
--    next race of the cup in progress ('stale'), then saves through record_iron_finish (8 a day, coins, hub points) and
--    keeps the cup run, cups won or Time Trial best lap. Eliminator and Time Trial races don't change the best race time.
-- 5. iron_trial_ghost and iron_guide_done; iron_counts adds iron_cups_won.
--
-- shared/iron/memoryServices.ts follows these for the preview and tests: change them together.

alter table public.iron_progress
  add column cups jsonb not null default '{}'::jsonb check (jsonb_typeof(cups) = 'object'),
  add column cup_run jsonb check (cup_run is null or jsonb_typeof(cup_run) = 'object'),
  add column cups_won integer not null default 0 check (cups_won between 0 and 12),
  add column guide_done boolean not null default false;

create table public.iron_trials (
  player uuid not null references public.profiles (id) on delete cascade,
  track text not null check (length(track) between 1 and 40),
  best_lap integer not null check (best_lap > 0),
  seed integer not null,
  setup jsonb not null check (jsonb_typeof(setup) = 'object'),
  inputs text not null check (length(inputs) <= 60000),
  updated_at timestamptz not null default now(),
  primary key (player, track)
);
alter table public.iron_trials enable row level security;
revoke all on public.iron_trials from anon, authenticated;

-- { coins, races, wins, podiums, best, today, cups, run, guide, laps }: the pupil's Iron Thunder.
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
    'laps', coalesce((select jsonb_object_agg(t.track, t.best_lap) from public.iron_trials t where t.player = me.who), '{}'::jsonb))
  from (select iron_load.player as who) me
  left join public.iron_progress p on p.player = me.who
$$;

-- The ghost of the pupil's best Time Trial lap on a track: { lap, setup, inputs }, or null.
create function public.iron_trial_ghost(player uuid, track text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('lap', t.best_lap, 'setup', t.setup, 'inputs', t.inputs)
  from public.iron_trials t
  where t.player = iron_trial_ghost.player and t.track = iron_trial_ghost.track
$$;

-- Chief's guided first go: seen (or skipped).
create function public.iron_guide_done(player uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  insert into public.iron_progress as p (player, guide_done) values (player, true)
  on conflict on constraint iron_progress_pkey do update set guide_done = true, updated_at = now();
  return true;
end;
$$;

-- Saves one replayed race in any mode: { status, today, coins }. extras (from the server function):
--   mode    'quick', 'cup', 'trial' or 'elim';
--   expect  a cup race: { cup, tier, race } it was started as (race 0 = a new cup, which replaces any other);
--   run     the cup run to keep after it (null once the cup is over); cups: the tiers won, when this race won a cup;
--   trial   a Time Trial: { track, lap, setup, inputs } (kept as the ghost if the lap beats the last best).
-- 'stale' = the cup in progress has moved on since this race started (nothing saved).
create function public.record_iron_race(player uuid, seed integer, place integer, steps integer, best_lap integer, coins integer,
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
  if mode not in ('quick', 'cup', 'trial', 'elim') then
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
  if mode in ('trial', 'elim') then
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

create or replace function public.iron_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'iron_races', coalesce((select p.races from public.iron_progress p where p.player = who), 0),
    'iron_wins', coalesce((select p.wins from public.iron_progress p where p.player = who), 0),
    'iron_podiums', coalesce((select p.podiums from public.iron_progress p where p.player = who), 0),
    'iron_cups_won', coalesce((select p.cups_won from public.iron_progress p where p.player = who), 0))
$$;

revoke execute on function
  public.iron_trial_ghost(uuid, text), public.iron_guide_done(uuid),
  public.record_iron_race(uuid, integer, integer, integer, integer, integer, integer, text, boolean, jsonb)
from public, anon, authenticated;
grant execute on function
  public.iron_trial_ghost(uuid, text), public.iron_guide_done(uuid),
  public.record_iron_race(uuid, integer, integer, integer, integer, integer, integer, text, boolean, jsonb)
to service_role;
