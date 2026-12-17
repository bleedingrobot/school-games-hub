-- Reel Bay (the fishing game; id reel): the server side and the hub (docs/REEL-PLAN.md section 5; docs/plans/reel/CONTRACT.md
-- "Database"). Built the same way as Falcon Flight (20261217151112_falcon.sql).
--
-- Reel Bay is its own thing: two tables and its own functions, so no other game reads or changes them.
--
-- 1. reel_saves: one row a pupil. Their progress as shared/reel/collection.ts keeps it (coins, fish caught, the fish log with
--    each species' count, best weight and medal, the gear, night catches, gumboots, big fish, giants, gold medals). Saved only by
--    the `reel` server function, and only if its version still matches.
-- 2. reel_trips: one row a fishing trip started. Its seed, spot and time, Gentle mode and maths, the fight stats and the bites
--    (fish, sizes, fight seeds) fixed for the trip, the questions as the server made
--    them (way A: pupils never see the answers; no pupil can read this table), the answers marked so far (each once); once
--    finished, what the server's replay of every fight worked out. A seed is used once per pupil and a trip finishes once. Trips
--    over 60 days old go.
-- 3. The switches (per class): app_settings.reel_enabled (on to start), reel_maths ('off', 'choose' or 'on'), reel_gentle
--    ("gentle for all"), and teacher_set_reel().
-- 4. The hub: hub_games hooks, achievements and points from the function (add_game_points). Not a season game: New Season keeps
--    the fish log and the gear. No daily turns (so no unlimited-today or Bonus Turns Day hooks).
-- 5. Site Pulse counts every finished trip from reel_trips (the day's first 8 trips also write a scored_games row, which Pulse
--    leaves out). The Progress tab's "Other games" column gets one more block. Both are exact edits of the newest body of the
--    shared function (so nothing another game added is undone; if the text is not found exactly once, nothing changes).
--
-- Pupils can't read or change any of it directly; the server function does everything. Maths records come from
-- space_maths_context and answers are saved with record_fact_answers (recordMathsAnswers).
-- Depends on 20261017001100_gem_keep.sql (gem_keep_check_player), 20261020000100_game_hooks.sql and
-- 20261018002400_classes_and_warp.sql (settings).

create table public.reel_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  progress jsonb not null check (jsonb_typeof(progress) = 'object'),
  version integer not null default 1 check (version >= 1),
  updated_at timestamptz not null default now()
);

create table public.reel_trips (
  id bigint generated always as identity primary key,
  player uuid not null references public.profiles (id) on delete cascade,
  seed text not null check (length(seed) between 4 and 64),
  spot text not null check (spot in ('wharf', 'beach', 'rocks', 'harbour', 'deep')),
  time text not null check (time in ('morning', 'day', 'evening', 'night')),
  gentle boolean not null default false,
  maths boolean not null default true,
  first_trip boolean not null default false,
  stats jsonb not null default '{}'::jsonb check (jsonb_typeof(stats) = 'object'),   -- the fight stats from the gear, fixed for the trip
  bites jsonb not null default '[]'::jsonb check (jsonb_typeof(bites) = 'array'),    -- the fish, sizes and fight seeds of every cast
  questions jsonb not null default '[]'::jsonb check (jsonb_typeof(questions) = 'array'),
  answers jsonb not null default '{}'::jsonb check (jsonb_typeof(answers) = 'object'),
  open boolean not null default true,
  started_at timestamptz not null default now(),
  started_day date not null default (now() at time zone 'Pacific/Auckland')::date,
  finished_at timestamptz,
  finished_day date,
  fights jsonb check (fights is null or jsonb_typeof(fights) = 'array'),             -- the encoded inputs of each cast's fight
  results jsonb check (results is null or jsonb_typeof(results) = 'array'),
  coins integer check (coins is null or coins >= 0),
  fish integer check (fish is null or fish >= 0)
);
create unique index reel_trips_seed on public.reel_trips (player, seed);
create index reel_trips_by_player on public.reel_trips (player, started_at);

alter table public.reel_saves enable row level security;
alter table public.reel_trips enable row level security;
revoke all on public.reel_saves, public.reel_trips from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- The pupil's progress and version, or null if they've never played.
create function public.reel_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('progress', t.progress, 'version', t.version)
          from public.reel_saves t where t.player = reel_load.player);
end;
$$;

-- Keeps a new trip and closes any other open one. False if the pupil has used this seed before.
create function public.reel_start(
  player uuid, seed text, spot text, trip_time text, gentle boolean, maths boolean, first_trip boolean, stats jsonb, bites jsonb, questions jsonb
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(questions) is distinct from 'array' or jsonb_typeof(bites) is distinct from 'array'
     or jsonb_typeof(stats) is distinct from 'object' or gentle is null or maths is null or first_trip is null
     or seed is null or length(seed) not between 4 and 64
     or spot is null or spot not in ('wharf', 'beach', 'rocks', 'harbour', 'deep')
     or trip_time is null or trip_time not in ('morning', 'day', 'evening', 'night') then
    raise exception 'That trip is not right.' using errcode = '22023';
  end if;
  if exists (select 1 from public.reel_trips r where r.player = reel_start.player and r.seed = reel_start.seed) then
    return false;
  end if;
  update public.reel_trips r set open = false where r.player = reel_start.player and r.open;
  delete from public.reel_trips r
  where r.player = reel_start.player and not r.open and r.started_at < now() - interval '60 days';
  insert into public.reel_trips (player, seed, spot, time, gentle, maths, first_trip, stats, bites, questions)
  values (player, seed, spot, trip_time, gentle, maths, first_trip, stats, bites, questions);
  return true;
end;
$$;

-- One of the pupil's trips by its seed (with the questions and answers: the server function only), or null if it isn't theirs.
create function public.reel_run(player uuid, seed text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('spot', r.spot, 'time', r.time, 'gentle', r.gentle, 'maths', r.maths, 'firstTrip', r.first_trip,
                            'stats', r.stats, 'bites', r.bites, 'questions', r.questions, 'marks', r.answers, 'open', r.open,
                            'startedAt', floor(extract(epoch from r.started_at) * 1000))
  from public.reel_trips r where r.player = reel_run.player and r.seed = reel_run.seed
$$;

-- Marks one bite's answer of an open trip, once. False if that cast slot was already marked or the trip has finished.
create function public.reel_claim(player uuid, seed text, slot integer, right_answer boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if slot is null or slot < 0 or slot > 30 or right_answer is null then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.reel_trips r
  set answers = r.answers || jsonb_build_object(slot::text, right_answer)
  where r.player = reel_claim.player and r.seed = reel_claim.seed and r.open and not (r.answers ? slot::text);
  return found;
end;
$$;

-- Finishes an open trip with the server's replay of it and saves the pupil's new progress, together. False if the trip had
-- already finished or the version moved on (a save sent twice counts once). Version 0 means the pupil has no save yet.
create function public.reel_finish(
  player uuid, seed text, version integer, progress jsonb, fights jsonb, results jsonb, coins integer, fish integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if jsonb_typeof(progress) is distinct from 'object' or jsonb_typeof(results) is distinct from 'array'
     or jsonb_typeof(fights) is distinct from 'array' or length(fights::text) > 400000
     or coins is null or coins < 0 or fish is null or fish < 0 or version is null or version < 0 then
    raise exception 'That trip is not right.' using errcode = '22023';
  end if;
  perform 1 from public.reel_trips r where r.player = reel_finish.player and r.seed = reel_finish.seed and r.open for update;
  if not found then
    return false;
  end if;
  if version = 0 then
    insert into public.reel_saves (player, progress) values (player, progress)
    on conflict on constraint reel_saves_pkey do nothing;
  else
    update public.reel_saves t
    set progress = reel_finish.progress, version = t.version + 1, updated_at = now()
    where t.player = reel_finish.player and t.version = reel_finish.version;
  end if;
  if not found then
    return false;
  end if;
  update public.reel_trips r
  set open = false, finished_at = now(), finished_day = (now() at time zone 'Pacific/Auckland')::date,
      fights = reel_finish.fights, results = reel_finish.results, coins = reel_finish.coins, fish = reel_finish.fish
  where r.player = reel_finish.player and r.seed = reel_finish.seed;
  return true;
end;
$$;

-- Saves the pupil's progress after a tackle shed buy, a shed question or the guide (the server function checks it). False if the
-- version moved on. Version 0 means the pupil has no save yet.
create function public.reel_save_progress(player uuid, version integer, progress jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(progress) is distinct from 'object' or version is null or version < 0 then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.reel_saves (player, progress) values (player, progress)
    on conflict on constraint reel_saves_pkey do nothing;
  else
    update public.reel_saves t
    set progress = reel_save_progress.progress, version = t.version + 1, updated_at = now()
    where t.player = reel_save_progress.player and t.version = reel_save_progress.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switches
-- ---------------------------------------------------------------------------

alter table public.app_settings add column reel_enabled boolean not null default true;
alter table public.app_settings add column reel_maths text not null default 'on' check (reel_maths in ('off', 'choose', 'on'));
alter table public.app_settings add column reel_gentle boolean not null default false;

-- Any setting (a null one is left as it is).
create function public.teacher_set_reel(
  enabled boolean default null, maths text default null, gentle boolean default null, target_class uuid default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if (enabled is null and maths is null and gentle is null) or (maths is not null and maths not in ('off', 'choose', 'on')) then
    raise exception 'Unknown Reel Bay setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s
  set reel_enabled = coalesce(teacher_set_reel.enabled, s.reel_enabled),
      reel_maths = coalesce(teacher_set_reel.maths, s.reel_maths),
      reel_gentle = coalesce(teacher_set_reel.gentle, s.reel_gentle)
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- All read from reel_saves.progress (shared/reel/collection.ts): fish caught all-time (fish), kinds in the fish log (log keys
-- with n > 0), night catches (night), gumboots (gumboot), fish of 10 kg or more (big), the launch (gear.boat 2) and gold
-- size medals (golds).
create function public.reel_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'reel_fish', coalesce((select (t.progress ->> 'fish')::int from public.reel_saves t where t.player = who), 0),
    'reel_species', coalesce((select count(*) from public.reel_saves t,
                              jsonb_each(case when jsonb_typeof(t.progress -> 'log') = 'object' then t.progress -> 'log' else '{}'::jsonb end) l(id, v)
                              where t.player = who and jsonb_typeof(l.v) = 'object' and coalesce((l.v ->> 'n')::int, 0) > 0), 0),
    'reel_night', coalesce((select (t.progress ->> 'night')::int from public.reel_saves t where t.player = who), 0),
    'reel_gumboot', coalesce((select (t.progress ->> 'gumboot')::int from public.reel_saves t where t.player = who), 0),
    'reel_big', coalesce((select (t.progress ->> 'big')::int from public.reel_saves t where t.player = who), 0),
    'reel_launch', coalesce((select case when coalesce((t.progress -> 'gear' ->> 'boat')::int, 0) >= 2 then 1 else 0 end
                             from public.reel_saves t where t.player = who), 0),
    'reel_golds', coalesce((select (t.progress ->> 'golds')::int from public.reel_saves t where t.player = who), 0))
$$;

-- The lines on How points work (shared/reel/config.ts POINTS and POINT_TRIPS_A_DAY).
create function public.reel_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a fishing trip: 2 points.',
    'Catch a kind of fish for the first time: 1 more.',
    'Only your first 8 trips each day earn points. Right answers earn no points.'))
$$;

create function public.reel_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.reel_saves t
$$;

create function public.reel_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(r.started_at) from public.reel_trips r where r.player = reel_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('reel', 'reel_enabled', 'public.reel_counts(uuid)', 'public.reel_point_rules()',
  'public.reel_players_list()', null, 'public.reel_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('reel_fish'), ('reel_species'), ('reel_night'), ('reel_gumboot'), ('reel_big'), ('reel_launch'), ('reel_golds');

-- how: one plain sentence a pupil can follow. tier: 1 easy, 2 medium, 3 hard.
insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('reel-first', 'reel', 'First Catch', '🎣', 'reel_fish', 1, 1, 'Catch your first fish.', 1),
  ('reel-bucket', 'reel', 'Bucket Full', '🪣', 'reel_fish', 25, 2, 'Catch 25 fish.', 1),
  ('reel-old-salt', 'reel', 'Old Salt', '⚓', 'reel_fish', 150, 3, 'Catch 150 fish.', 2),
  ('reel-spotter', 'reel', 'Fish Spotter', '🐟', 'reel_species', 6, 4, 'Get 6 kinds of fish in your fish log.', 1),
  ('reel-expert', 'reel', 'Fish Expert', '🐠', 'reel_species', 14, 5, 'Get 14 kinds of fish in your fish log.', 2),
  ('reel-night-owl', 'reel', 'Night Owl', '🦉', 'reel_night', 1, 6, 'Catch a fish at night.', 2),
  ('reel-gumboot', 'reel', 'Gumboot!', '🥾', 'reel_gumboot', 1, 7, 'Reel in the old gumboot.', 1),
  ('reel-big-one', 'reel', 'Big One', '🐋', 'reel_big', 1, 8, 'Land a fish of 10 kg or more.', 2),
  ('reel-captain', 'reel', 'Deep Sea Captain', '🚤', 'reel_launch', 1, 9, 'Buy the launch.', 2),
  ('reel-gold-medals', 'reel', 'Gold Medal Fisher', '🏅', 'reel_golds', 5, 10, 'Get 5 gold size medals.', 3);

-- ---------------------------------------------------------------------------
-- Shared functions: one more line each, by exact edit of the newest body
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

-- The Progress tab's "Other games" column: kinds of fish in the log. The newest body ends with the falcon block
-- (20261217151112_falcon.sql).
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.falcon_saves f join students s on s.id = f.player\n',
  E'        from public.falcon_saves f join students s on s.id = f.player\n'
  || E'      union all\n'
  || E'      select f.player, ''reel'',\n'
  || E'             (select count(*) from jsonb_each(case when jsonb_typeof(f.progress -> ''log'') = ''object'' then f.progress -> ''log'' else ''{}''::jsonb end) l(id, rec)\n'
  || E'              where jsonb_typeof(l.rec) = ''object'' and coalesce((l.rec ->> ''n'')::int, 0) > 0)::integer,\n'
  || E'             coalesce((select max(r.started_at) from public.reel_trips r where r.player = f.player), f.updated_at)\n'
  || E'        from public.reel_saves f join students s on s.id = f.player\n'
]]);

-- Site Pulse: every finished trip counts (from reel_trips); Reel Bay's scored_games rows (only the day's first point trips write
-- one) are left out. The newest body is 20261217161020_falcon_pulse.sql.
select pg_temp.edit_function('public.pulse_plays(integer)', array[
  array[
    E'''neonjump'', ''falcon'')',
    E'''neonjump'', ''falcon'', ''reel'')'
  ],
  array[
    E'    union all select ''falcon'', r.player, r.finished_at from public.falcon_runs r where r.finished_at is not null\n',
    E'    union all select ''falcon'', r.player, r.finished_at from public.falcon_runs r where r.finished_at is not null\n'
    || E'    union all select ''reel'', r.player, r.finished_at from public.reel_trips r where r.finished_at is not null\n'
  ]
]);

-- ---------------------------------------------------------------------------
-- Trophies (Falcon Flight's pattern): a small watcher on reel_saves, so the server function's save doesn't change. It acts only
-- when the feat comes true in that save (not already true before it). A trophy that fails never stops a save. Never for maths.
--   reel-master  Master Angler: every fish in the fish log (all 22 kinds)
--   reel-giant   Giant Catch: a hāpuku or kingfish at 85% of its top weight (progress.giant >= 1)
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('reel-master', 'reel', 'Master Angler', 'Catch all 22 kinds of fish in Reel Bay.', 'trophy', 'once', null, 387),
  ('reel-giant', 'reel', 'Giant Catch', 'Land a giant hāpuku or kingfish in Reel Bay.', 'trophy', 'once', null, 388);

create function public.reel_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  now_kinds integer;
  was_kinds integer := 0;
begin
  select count(*) into now_kinds
  from jsonb_each(case when jsonb_typeof(new.progress -> 'log') = 'object' then new.progress -> 'log' else '{}'::jsonb end) l(id, v)
  where jsonb_typeof(l.v) = 'object' and coalesce((l.v ->> 'n')::int, 0) > 0;
  if now_kinds >= 22 then
    if tg_op = 'UPDATE' then
      select count(*) into was_kinds
      from jsonb_each(case when jsonb_typeof(old.progress -> 'log') = 'object' then old.progress -> 'log' else '{}'::jsonb end) l(id, v)
      where jsonb_typeof(l.v) = 'object' and coalesce((l.v ->> 'n')::int, 0) > 0;
    end if;
    if was_kinds < 22 then
      perform public.award_trophy(new.player, 'reel-master', '{}'::jsonb);
    end if;
  end if;
  if coalesce((new.progress ->> 'giant')::int, 0) >= 1
     and (tg_op = 'INSERT' or coalesce((old.progress ->> 'giant')::int, 0) < 1) then
    perform public.award_trophy(new.player, 'reel-giant', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Reel Bay trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of progress on public.reel_saves
for each row
execute function public.reel_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.reel_load(uuid), public.reel_start(uuid, text, text, text, boolean, boolean, boolean, jsonb, jsonb, jsonb), public.reel_run(uuid, text),
  public.reel_claim(uuid, text, integer, boolean), public.reel_finish(uuid, text, integer, jsonb, jsonb, jsonb, integer, integer),
  public.reel_save_progress(uuid, integer, jsonb), public.teacher_set_reel(boolean, text, boolean, uuid),
  public.reel_save_trophies(),
  public.reel_counts(uuid), public.reel_point_rules(), public.reel_players_list(), public.reel_last_played(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_reel(boolean, text, boolean, uuid) to authenticated;
grant execute on function
  public.reel_load(uuid), public.reel_start(uuid, text, text, text, boolean, boolean, boolean, jsonb, jsonb, jsonb), public.reel_run(uuid, text),
  public.reel_claim(uuid, text, integer, boolean), public.reel_finish(uuid, text, integer, jsonb, jsonb, jsonb, integer, integer),
  public.reel_save_progress(uuid, integer, jsonb)
to service_role;

-- Class quests (James, 17 Dec 2026 NZ: every new game gets them). Same pattern as 20261129114517_potion_bonkers_quests.sql:
-- rows in quest_kinds (shared/quests/kinds.ts has the same list) and a small watcher on reel_trips. A watcher error never
-- loses a save. Quests reward playing, never right answers.
--   reel-daily  finish 1 fishing trip on 5 of 7 days        reel-total  finish 8 fishing trips in the week
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('reel-daily', 'reel_enabled', 270, 'days', 'reel_trips', 1),
  ('reel-total', 'reel_enabled', 271, 'total', 'reel_trips', 8);

create function public.reel_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.finished_at is null and new.finished_at is not null then
    perform public.quest_add(new.player, 'reel_trips', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Reel Bay quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of finished_at on public.reel_trips
for each row execute function public.reel_quest_tally();

revoke execute on function public.reel_quest_tally() from public, anon, authenticated;
