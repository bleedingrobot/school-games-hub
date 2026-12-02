-- Iron Thunder, Stage 6: live races (docs/IRON-PLAN.md, section 8; id iron). 2 to 4 pupils in one Cloudflare room
-- (cloudflare/classlive-edge, `IronRace`), filled with computer cars up to 8. The race itself never touches the database:
-- only opening, joining, starting, the pit crew answers (the existing iron_store_race / iron_claim_answer, one row per
-- racer under the race's shared seed) and each racer's finish.
--
-- 1. iron_live: one row a live race: its 4-digit Lobby code (3 hours), seed, track and, once started, the grid.
-- 2. iron_live_racers: who is in it (slot 0 to 3, car, name) and each one's finish (steps from the server's replay).
-- 3. The server function's jobs (service role only): iron_live_open (the soft cap of live races at once), iron_live_join
--    (same school, at most 4, not started), iron_live_load, iron_live_start and record_iron_live (the place among the
--    racers from the replayed steps; coins and hub points for the day's first 8 live races).
-- 4. iron_progress: the day's live races, apart from the solo 8.
--
-- shared/iron/memoryServices.ts follows these for the preview and tests: change them together.

create table public.iron_live (
  id bigint generated always as identity primary key,
  code text not null check (code ~ '^[0-9]{4}$'),
  host uuid not null references public.profiles (id) on delete cascade,
  seed integer not null check (seed > 0),
  track text not null check (length(track) between 1 and 40),
  setup jsonb check (setup is null or jsonb_typeof(setup) = 'object'),
  created_at timestamptz not null default now(),
  started_at timestamptz
);
create index iron_live_code on public.iron_live (code, created_at);
create index iron_live_age on public.iron_live (created_at);

create table public.iron_live_racers (
  live_id bigint not null references public.iron_live (id) on delete cascade,
  racer integer not null check (racer between 0 and 3),
  player uuid not null references public.profiles (id) on delete cascade,
  car text not null check (length(car) between 1 and 40),
  name text not null default '' check (length(name) <= 60),
  steps integer check (steps > 0),
  place integer check (place between 1 and 4),
  finished_at timestamptz,
  primary key (live_id, racer),
  unique (live_id, player)
);

alter table public.iron_live enable row level security;
alter table public.iron_live_racers enable row level security;
revoke all on public.iron_live, public.iron_live_racers from anon, authenticated;

alter table public.iron_progress
  add column live_day date,
  add column live_day_races integer not null default 0 check (live_day_races >= 0);

-- Opens a live race for its host (racer 0): { id, code } or { full: true } when `cap` live races were opened in the last
-- 20 minutes. Rows over a day old go.
create function public.iron_live_open(player uuid, seed integer, track text, car text, cap integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  c text;
  tries integer := 0;
  row public.iron_live;
  nm text;
begin
  perform public.gem_keep_check_player(player);
  if seed is null or seed <= 0 or coalesce(length(track), 0) not between 1 and 40 or coalesce(length(car), 0) not between 1 and 40 then
    raise exception 'That race is not right.' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('iron-live', 0));
  delete from public.iron_live l where l.created_at < now() - interval '1 day';
  if (select count(*) from public.iron_live l where l.created_at > now() - interval '20 minutes') >= coalesce(cap, 40) then
    return jsonb_build_object('full', true);
  end if;
  loop
    c := lpad((1000 + floor(random() * 9000))::integer::text, 4, '0');
    exit when not exists (select 1 from public.iron_live l where l.code = c and l.created_at > now() - interval '3 hours');
    tries := tries + 1;
    if tries > 50 then
      return jsonb_build_object('full', true);
    end if;
  end loop;
  select coalesce(p.display_name, '') into nm from public.profiles p where p.id = player;
  insert into public.iron_live (code, host, seed, track) values (c, player, seed, track) returning * into row;
  insert into public.iron_live_racers (live_id, racer, player, car, name) values (row.id, 0, player, car, coalesce(nm, ''));
  return jsonb_build_object('id', row.id, 'code', row.code, 'racer', 0, 'name', coalesce(nm, ''));
end;
$$;

-- Joins a live race by its Lobby code: { id, seed, track, racer, name } or { error: 'none' | 'started' | 'full' | 'school' }.
-- Joining again (a reconnect) keeps the same slot and changes the car while the race hasn't started.
create function public.iron_live_join(player uuid, code text, car text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  row public.iron_live;
  mine public.iron_live_racers;
  slot integer;
  nm text;
begin
  perform public.gem_keep_check_player(player);
  if coalesce(length(car), 0) not between 1 and 40 then
    raise exception 'That car is not right.' using errcode = '22023';
  end if;
  select * into row from public.iron_live l
  where l.code = iron_live_join.code and l.created_at > now() - interval '3 hours'
  order by l.created_at desc limit 1 for update;
  if row.id is null then
    return jsonb_build_object('error', 'none');
  end if;
  if (select p.school_id from public.profiles p where p.id = player) is distinct from (select p.school_id from public.profiles p where p.id = row.host) then
    return jsonb_build_object('error', 'school');
  end if;
  select * into mine from public.iron_live_racers r where r.live_id = row.id and r.player = iron_live_join.player;
  if mine.live_id is not null then
    if row.started_at is null then
      update public.iron_live_racers r set car = iron_live_join.car where r.live_id = row.id and r.racer = mine.racer;
    end if;
    return jsonb_build_object('id', row.id, 'seed', row.seed, 'track', row.track, 'racer', mine.racer, 'name', mine.name,
                              'started', row.started_at is not null);
  end if;
  if row.started_at is not null then
    return jsonb_build_object('error', 'started');
  end if;
  select min(s) into slot from generate_series(0, 3) s
  where not exists (select 1 from public.iron_live_racers r where r.live_id = row.id and r.racer = s);
  if slot is null then
    return jsonb_build_object('error', 'full');
  end if;
  select coalesce(p.display_name, '') into nm from public.profiles p where p.id = player;
  insert into public.iron_live_racers (live_id, racer, player, car, name) values (row.id, slot, player, car, coalesce(nm, ''));
  return jsonb_build_object('id', row.id, 'seed', row.seed, 'track', row.track, 'racer', slot, 'name', coalesce(nm, ''), 'started', false);
end;
$$;

-- A live race: { id, seed, track, setup, started, racers: [{ racer, player, car, name, steps }] }, or null.
create function public.iron_live_load(live_id bigint)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('id', l.id, 'seed', l.seed, 'track', l.track, 'setup', l.setup, 'started', l.started_at is not null,
    'racers', coalesce((select jsonb_agg(jsonb_build_object('racer', r.racer, 'player', r.player, 'car', r.car, 'name', r.name, 'steps', r.steps)
                                         order by r.racer)
                        from public.iron_live_racers r where r.live_id = l.id), '[]'::jsonb))
  from public.iron_live l
  where l.id = iron_live_load.live_id
$$;

-- Starts a live race with its grid (any racer may: the room only takes the start from its host). Started already: the
-- grid it started with. Null if the player isn't in it.
create function public.iron_live_start(player uuid, live_id bigint, setup jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  row public.iron_live;
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(setup) <> 'object' then
    raise exception 'That race is not right.' using errcode = '22023';
  end if;
  select * into row from public.iron_live l where l.id = iron_live_start.live_id for update;
  if row.id is null or not exists (select 1 from public.iron_live_racers r where r.live_id = row.id and r.player = iron_live_start.player) then
    return null;
  end if;
  if row.started_at is not null then
    return row.setup;
  end if;
  update public.iron_live l set setup = iron_live_start.setup, started_at = now() where l.id = row.id;
  return setup;
end;
$$;

-- Saves one racer's replayed live finish: { status, place, racers, coins, total }. The place is among the racers, from the
-- server's replayed steps (1 + those already in with fewer). Coins (10, plus 8 / 5 / 3 for 1st to 3rd) and hub points (2,
-- or 4 for 1st to 3rd) for the day's first 8 live races only (shared/iron/live.ts LIVE_COIN_RACES and game.ts coinsFor /
-- pointsFor: change together); after those, 'extra' (saved, nothing earned). 'duplicate' = already saved.
create function public.record_iron_live(player uuid, live_id bigint, steps integer, best_lap integer, inputs text)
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
  coins integer := 0;
  points integer := 0;
  status text := 'saved';
begin
  perform public.gem_keep_check_player(player);
  if steps is null or steps <= 0 then
    raise exception 'That finish is not right.' using errcode = '22023';
  end if;
  select * into row from public.iron_live l where l.id = record_iron_live.live_id for update;
  select * into mine from public.iron_live_racers r where r.live_id = row.id and r.player = record_iron_live.player;
  if row.id is null or mine.live_id is null or row.started_at is null then
    raise exception 'That race is not right.' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('iron:' || player::text, 0));
  select * into had from public.iron_progress p where p.player = record_iron_live.player;
  select count(*) into people from public.iron_live_racers r where r.live_id = row.id;
  if mine.finished_at is not null then
    return jsonb_build_object('status', 'duplicate', 'place', mine.place, 'racers', people, 'coins', 0, 'total', coalesce(had.coins, 0));
  end if;
  pl := 1 + (select count(*) from public.iron_live_racers r where r.live_id = row.id and r.steps is not null and r.steps < record_iron_live.steps);
  done := case when had.live_day = today then had.live_day_races else 0 end;
  if done < 8 then
    coins := 10 + case pl when 1 then 8 when 2 then 5 when 3 then 3 else 0 end;
    points := case when pl <= 3 then 4 else 2 end;
  else
    status := 'extra';
  end if;
  update public.iron_live_racers r set steps = record_iron_live.steps, place = pl, finished_at = now()
  where r.live_id = row.id and r.racer = mine.racer;
  -- The pit crew's race row (from iron_store_race): finished, so it counts as a race on Site Pulse and takes no more answers.
  update public.iron_races r
  set finished_at = now(), place = least(8, pl), steps = record_iron_live.steps, best_lap = greatest(0, coalesce(record_iron_live.best_lap, 0)),
      coins = record_iron_live.coins, inputs = coalesce(record_iron_live.inputs, ''), extra = status = 'extra', day = today
  where r.player = record_iron_live.player and r.seed = row.seed and r.finished_at is null;
  insert into public.iron_progress as p (player, coins, races, wins, podiums, live_day, live_day_races)
  values (player, coins, 1, case when pl = 1 then 1 else 0 end, case when pl <= 3 then 1 else 0 end, today, 1)
  on conflict on constraint iron_progress_pkey do update
  set coins = p.coins + excluded.coins,
      races = p.races + 1,
      wins = p.wins + excluded.wins,
      podiums = p.podiums + excluded.podiums,
      live_day_races = case when p.live_day = today then p.live_day_races + 1 else 1 end,
      live_day = today,
      updated_at = now();
  begin
    if points > 0 then
      perform public.add_game_points(player, 'iron', points, 'iron-live:' || row.id::text);
    else
      perform public.game_progress_changed(player, 'iron');
    end if;
  exception when others then
    raise warning 'Iron Thunder points failed (%)', sqlstate;
  end;
  return jsonb_build_object('status', status, 'place', pl, 'racers', people, 'coins', coins, 'total', coalesce(had.coins, 0) + coins);
end;
$$;

revoke all on function public.iron_live_open(uuid, integer, text, text, integer) from public, anon, authenticated;
revoke all on function public.iron_live_join(uuid, text, text) from public, anon, authenticated;
revoke all on function public.iron_live_load(bigint) from public, anon, authenticated;
revoke all on function public.iron_live_start(uuid, bigint, jsonb) from public, anon, authenticated;
revoke all on function public.record_iron_live(uuid, bigint, integer, integer, text) from public, anon, authenticated;
grant execute on function public.iron_live_open(uuid, integer, text, text, integer) to service_role;
grant execute on function public.iron_live_join(uuid, text, text) to service_role;
grant execute on function public.iron_live_load(bigint) to service_role;
grant execute on function public.iron_live_start(uuid, bigint, jsonb) to service_role;
grant execute on function public.record_iron_live(uuid, bigint, integer, integer, text) to service_role;
