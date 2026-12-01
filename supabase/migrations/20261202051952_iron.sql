-- Iron Thunder, Stage 3: the server side (docs/IRON-PLAN.md, sections 6 and 8; id iron). Built the same way as Circuit Racer
-- (20261122001300_circuit.sql) and Neon Jump (20261129144003_neonjump.sql).
--
-- Iron Thunder is its own thing: four tables and its own functions, so no other game reads or changes them. The game stays
-- hidden behind its code switch (src/games/iron/switch.ts) until Stage 5.
--
-- 1. iron_progress: one row a pupil. Coins, races, wins, podiums, best Quick Race time (physics steps, 30 a second) and the
--    races finished on the last NZ day played (for the 8 a day).
-- 2. iron_races: one row a race started. Its seed (once per pupil) and setup; once finished, the place, time, coins, the
--    inputs the server replayed, and whether it was past the day's 8. Rows over 30 days old go.
-- 3. iron_questions: the questions the server made for a race (way A: pupils never see the answers). Server only.
-- 4. iron_answers: each crate's answer as the server marked it, once per slot.
-- 5. The server function's jobs (service role only): iron_store_race, iron_load_race, iron_claim_answer, iron_load and
--    record_iron_finish (refuses a 9th finish unless the class has "Unlimited today", in one locked step).
-- 6. The switch: app_settings.iron_enabled, on for every class to start (the code switch holds the game back);
--    teacher_set_iron(). my_iron() lets a pupil read their own Iron Thunder.
-- 7. The hub_games row: the switch, counts, points rules, last played and Reset my turns (iron_reset_turns).
-- 8. "Unlimited today" takes iron: teacher_set_unlimited_today gets one more game by exact edit of its newest body.
--
-- shared/iron/memoryServices.ts follows these for the preview and tests: change them together.

create table public.iron_progress (
  player uuid primary key references public.profiles (id) on delete cascade,
  coins integer not null default 0 check (coins >= 0),
  races integer not null default 0 check (races >= 0),
  wins integer not null default 0 check (wins >= 0),
  podiums integer not null default 0 check (podiums >= 0),
  -- Best Quick Race time in steps (0 = none yet).
  best_steps integer not null default 0 check (best_steps >= 0),
  day date not null default (now() at time zone 'Pacific/Auckland')::date,
  day_races integer not null default 0 check (day_races >= 0),
  updated_at timestamptz not null default now()
);

create table public.iron_races (
  id bigint generated always as identity primary key,
  player uuid not null references public.profiles (id) on delete cascade,
  seed integer not null check (seed > 0),
  setup jsonb not null check (jsonb_typeof(setup) = 'object'),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  place integer check (place between 1 and 8),
  steps integer check (steps > 0),
  best_lap integer check (best_lap >= 0),
  coins integer check (coins >= 0),
  inputs text check (length(inputs) <= 60000),
  -- A race past the day's 8 on an Unlimited day: coins, no hub points.
  extra boolean not null default false,
  day date
);
create unique index iron_races_seed on public.iron_races (player, seed);
create index iron_races_by_age on public.iron_races (started_at);

create table public.iron_questions (
  player uuid not null references public.profiles (id) on delete cascade,
  seed integer not null,
  questions jsonb not null check (jsonb_typeof(questions) = 'array'),
  created_at timestamptz not null default now(),
  primary key (player, seed)
);

create table public.iron_answers (
  player uuid not null references public.profiles (id) on delete cascade,
  seed integer not null,
  slot integer not null check (slot between 0 and 99),
  value numeric not null,
  right_answer boolean not null,
  quick boolean not null,
  created_at timestamptz not null default now(),
  primary key (player, seed, slot)
);

alter table public.iron_progress enable row level security;
alter table public.iron_races enable row level security;
alter table public.iron_questions enable row level security;
alter table public.iron_answers enable row level security;
revoke all on public.iron_progress, public.iron_races, public.iron_questions, public.iron_answers from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- Keeps a new race and its questions. A seed already used by this pupil keeps what it had (true either way).
create function public.iron_store_race(player uuid, seed integer, setup jsonb, questions jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if seed is null or seed <= 0 or jsonb_typeof(setup) <> 'object' or jsonb_typeof(questions) <> 'array' then
    raise exception 'That race is not right.' using errcode = '22023';
  end if;
  delete from public.iron_races r where r.started_at < now() - interval '30 days';
  delete from public.iron_questions q where q.created_at < now() - interval '30 days';
  delete from public.iron_answers a where a.created_at < now() - interval '30 days';
  insert into public.iron_races (player, seed, setup) values (player, seed, setup) on conflict do nothing;
  insert into public.iron_questions (player, seed, questions) values (player, seed, questions) on conflict do nothing;
  return true;
end;
$$;

-- { setup, questions, answered: { <slot>: { value, right, quick } } } for this pupil's race, or null.
create function public.iron_load_race(player uuid, seed integer)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'setup', r.setup,
    'questions', coalesce((select q.questions from public.iron_questions q where q.player = r.player and q.seed = r.seed), '[]'::jsonb),
    'answered', coalesce((select jsonb_object_agg(a.slot::text, jsonb_build_object('value', a.value, 'right', a.right_answer, 'quick', a.quick))
                          from public.iron_answers a where a.player = r.player and a.seed = r.seed), '{}'::jsonb))
  from public.iron_races r
  where r.player = iron_load_race.player and r.seed = iron_load_race.seed
$$;

-- Marks one crate's answer, once: true if this is the first answer for the slot of a race not yet finished.
create function public.iron_claim_answer(player uuid, seed integer, slot integer, value numeric, right_answer boolean, quick boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.iron_races r
                 where r.player = iron_claim_answer.player and r.seed = iron_claim_answer.seed and r.finished_at is null) then
    return false;
  end if;
  insert into public.iron_answers (player, seed, slot, value, right_answer, quick)
  values (player, seed, slot, value, coalesce(right_answer, false), coalesce(quick, false))
  on conflict do nothing;
  return found;
end;
$$;

-- { coins, races, wins, podiums, best, today }: the pupil's Iron Thunder and races finished today (NZ day).
create function public.iron_load(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'coins', coalesce(p.coins, 0), 'races', coalesce(p.races, 0), 'wins', coalesce(p.wins, 0), 'podiums', coalesce(p.podiums, 0),
    'best', coalesce(p.best_steps, 0),
    'today', case when p.day = (now() at time zone 'Pacific/Auckland')::date then p.day_races else 0 end)
  from (select iron_load.player as who) me
  left join public.iron_progress p on p.player = me.who
$$;

-- Saves one finish the server function has replayed itself: { status, today, coins }. In order:
--   'duplicate'   this race was finished already, or was never started (nothing changes);
--   'done-today'  8 races today already and no "Unlimited today" (unlimited is read by the function from settings_of);
--   'best' or 'saved'  kept.
-- Hub points on the day's first 8 races only (shared/iron/game.ts pointsFor; change together): 2 a race, 4 for a podium.
-- add_game_points keeps them inside the shared daily cap and counts the seed once; an error there can't lose the save.
-- The pupil's lock makes two tabs count one at a time.
create function public.record_iron_finish(player uuid, seed integer, place integer, steps integer, best_lap integer, coins integer,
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
  if done >= 8 and not coalesce(unlimited, false) then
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

-- ---------------------------------------------------------------------------
-- The switch, and the pupil's own view
-- ---------------------------------------------------------------------------

-- A new game's switch starts on for every class (James, 11 Nov 2026); the code switch holds it back until Stage 5.
alter table public.app_settings add column iron_enabled boolean not null default true;

create function public.teacher_set_iron(enabled boolean default null, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Iron Thunder setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set iron_enabled = teacher_set_iron.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- The signed-in pupil's Iron Thunder: coins, races, wins, podiums, best time and races today.
create function public.my_iron()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select public.iron_load(auth.uid()) || jsonb_build_object('unlimited', public.unlimited_today(auth.uid(), 'iron'))
  where auth.uid() is not null
$$;

-- ---------------------------------------------------------------------------
-- The hooks: counts, points rules, last played and Reset my turns
-- ---------------------------------------------------------------------------

create function public.iron_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'iron_races', coalesce((select p.races from public.iron_progress p where p.player = who), 0),
    'iron_wins', coalesce((select p.wins from public.iron_progress p where p.player = who), 0),
    'iron_podiums', coalesce((select p.podiums from public.iron_progress p where p.player = who), 0))
$$;

create function public.iron_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a race: 2 points.',
    'Finish on the podium (1st, 2nd or 3rd): 4 points.',
    'Your 8 races a day earn points. Extra races on an Unlimited day earn coins only.'))
$$;

create function public.iron_last_played(player uuid)
returns timestamptz
language sql
stable
security definer
set search_path = ''
as $$
  select max(p.updated_at) from public.iron_progress p where p.player = iron_last_played.player
$$;

-- Reset my turns (teachers): today's races go back to 0.
create function public.iron_reset_turns(who uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.iron_progress p set day_races = 0, updated_at = now() where p.player = who;
  return case when found then 'Iron Thunder' end;
end;
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements, turns_reset_fn)
values ('iron', 'iron_enabled', 'public.iron_counts(uuid)', 'public.iron_point_rules()', null, null, 'public.iron_last_played(uuid)', true,
  'public.iron_reset_turns(uuid)'::regprocedure);

-- ---------------------------------------------------------------------------
-- Unlimited today: Iron Thunder joins the games the teacher can lift, by exact edit of the newest body (so nothing another
-- game added is undone; if the text is not found exactly once, nothing changes).
-- ---------------------------------------------------------------------------

create or replace function pg_temp.edit_function(sig text, edits text[][])
returns void
language plpgsql
as $$
declare
  def text := pg_get_functiondef(sig::regprocedure);
  i integer;
begin
  for i in 1 .. array_length(edits, 1) loop
    if (length(def) - length(replace(def, edits[i][1], ''))) / length(edits[i][1]) <> 1 then
      raise exception '% edit % did not match exactly once; nothing was changed', sig, i;
    end if;
    def := replace(def, edits[i][1], edits[i][2]);
  end loop;
  execute def;
end;
$$;

select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'''neonjump''',
  E'''neonjump'', ''iron'''
]]);

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.iron_store_race(uuid, integer, jsonb, jsonb), public.iron_load_race(uuid, integer),
  public.iron_claim_answer(uuid, integer, integer, numeric, boolean, boolean), public.iron_load(uuid),
  public.record_iron_finish(uuid, integer, integer, integer, integer, integer, integer, text, boolean),
  public.teacher_set_iron(boolean, uuid), public.my_iron(), public.iron_counts(uuid), public.iron_point_rules(),
  public.iron_last_played(uuid), public.iron_reset_turns(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_iron(boolean, uuid), public.my_iron() to authenticated;
grant execute on function
  public.iron_store_race(uuid, integer, jsonb, jsonb), public.iron_load_race(uuid, integer),
  public.iron_claim_answer(uuid, integer, integer, numeric, boolean, boolean), public.iron_load(uuid),
  public.record_iron_finish(uuid, integer, integer, integer, integer, integer, integer, text, boolean)
to service_role;
