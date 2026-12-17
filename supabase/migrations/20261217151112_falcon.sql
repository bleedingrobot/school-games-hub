-- Falcon Flight (the plane shooter; id falcon): the server side and the hub (docs/FALCON-PLAN.md section 7;
-- docs/plans/falcon/CONTRACT.md "Database"). Built the same way as Neon Jump (20261129144003_neonjump.sql).
--
-- Falcon Flight is its own thing: two tables and its own functions, so no other game reads or changes them.
--
-- 1. falcon_saves: one row a pupil. Their progress as shared/falcon/collection.ts keeps it (wave records and medals, stars, the
--    Hangar gear, robots popped, crates opened, bombs used, flawless clears, first-clear days). Saved only by the `falcon`
--    server function, and only if its version still matches.
-- 2. falcon_runs: one row a flight started. Its seed, wave, Gentle mode and maths, the loadout fixed for the flight, and the
--    crate questions as the server made them (way A: pupils never see the answers); the crate answers marked so far (each
--    once); once finished, the inputs and what the server's replay worked out. A seed is used once per pupil and a flight
--    finishes once. Flights over 60 days old go.
-- 3. The switches (per class): app_settings.falcon_enabled (on to start), falcon_maths ('off', 'choose' or 'on'; 'on' to
--    start), falcon_gentle ("gentle for all"), and teacher_set_falcon().
-- 4. The hub: hub_games hooks, achievements and points from the function (add_game_points). Not a season game: New Season
--    keeps waves, medals and the Hangar.
-- 5. Two shared functions get one more line each, by exact edit of their newest body (so nothing another game added is
--    undone; if the text is not found exactly once, nothing changes): teacher_set_unlimited_today (one more game) and
--    teacher_progress_other_games (one more block). settings_of returns whole app_settings rows, so the new columns come
--    with it.
--
-- Pupils can't read or change any of it directly; the server function does everything. Maths records come from
-- space_maths_context and answers are saved with record_fact_answers (recordMathsAnswers).
-- Depends on 20261017001100_gem_keep.sql (gem_keep_check_player), 20261020000100_game_hooks.sql and
-- 20261018002400_classes_and_warp.sql (settings).

create table public.falcon_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  progress jsonb not null check (jsonb_typeof(progress) = 'object'),
  version integer not null default 1 check (version >= 1),
  updated_at timestamptz not null default now()
);

create table public.falcon_runs (
  id bigint generated always as identity primary key,
  player uuid not null references public.profiles (id) on delete cascade,
  seed text not null check (seed ~ '^[0-9]{6,18}$'),
  wave text not null check (wave ~ '^[0-9]{1,2}$'),
  gentle boolean not null default false,
  maths boolean not null default true,
  first_flight boolean not null default false,
  loadout jsonb not null default '{}'::jsonb check (jsonb_typeof(loadout) = 'object'),
  questions jsonb not null default '[]'::jsonb check (jsonb_typeof(questions) = 'array'),
  marks jsonb not null default '{}'::jsonb check (jsonb_typeof(marks) = 'object'),
  open boolean not null default true,
  started_at timestamptz not null default now(),
  started_day date not null default (now() at time zone 'Pacific/Auckland')::date,
  finished_at timestamptz,
  finished_day date,
  inputs text check (inputs is null or length(inputs) <= 450000),
  outcome text check (outcome is null or outcome in ('cleared', 'limped')),
  medal text check (medal is null or medal in ('gold', 'silver', 'bronze')),
  stars integer check (stars is null or stars >= 0),
  stars_banked integer check (stars_banked is null or stars_banked >= 0),
  popped integer check (popped is null or popped >= 0),
  poppable integer check (poppable is null or poppable >= 0),
  crates_right integer check (crates_right is null or crates_right >= 0),
  shield_left integer check (shield_left is null or shield_left >= 0),
  bombs_used integer check (bombs_used is null or bombs_used >= 0)
);
create unique index falcon_runs_seed on public.falcon_runs (player, seed);
create index falcon_runs_by_player on public.falcon_runs (player, started_at);

alter table public.falcon_saves enable row level security;
alter table public.falcon_runs enable row level security;
revoke all on public.falcon_saves, public.falcon_runs from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- The pupil's progress and version, or null if they've never played.
create function public.falcon_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('progress', t.progress, 'version', t.version)
          from public.falcon_saves t where t.player = falcon_load.player);
end;
$$;

-- Flights the pupil started, finished and cleared on an NZ day.
create function public.falcon_runs_today(player uuid, day date)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'started', (select count(*) from public.falcon_runs r where r.player = falcon_runs_today.player and r.started_day = day),
    'finished', (select count(*) from public.falcon_runs r where r.player = falcon_runs_today.player and r.finished_day = day),
    'wins', (select count(*) from public.falcon_runs r where r.player = falcon_runs_today.player and r.finished_day = day and r.outcome = 'cleared'))
$$;

-- Keeps a new flight and closes any other open one. False if the pupil has used this seed before.
create function public.falcon_start(
  player uuid, seed text, wave text, gentle boolean, maths boolean, first_flight boolean, loadout jsonb, questions jsonb
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(questions) is distinct from 'array' or jsonb_typeof(loadout) is distinct from 'object'
     or gentle is null or maths is null or first_flight is null then
    raise exception 'That flight is not right.' using errcode = '22023';
  end if;
  if exists (select 1 from public.falcon_runs r where r.player = falcon_start.player and r.seed = falcon_start.seed) then
    return false;
  end if;
  update public.falcon_runs r set open = false where r.player = falcon_start.player and r.open;
  delete from public.falcon_runs r
  where r.player = falcon_start.player and not r.open and r.started_at < now() - interval '60 days';
  insert into public.falcon_runs (player, seed, wave, gentle, maths, first_flight, loadout, questions)
  values (player, seed, wave, gentle, maths, first_flight, loadout, questions);
  return true;
end;
$$;

-- One of the pupil's flights by its seed (with the questions and answers: the server function only), or null if it isn't theirs.
create function public.falcon_run(player uuid, seed text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('wave', r.wave, 'gentle', r.gentle, 'maths', r.maths, 'firstFlight', r.first_flight,
                            'loadout', r.loadout, 'questions', r.questions, 'marks', r.marks, 'open', r.open,
                            'startedAt', floor(extract(epoch from r.started_at) * 1000))
  from public.falcon_runs r where r.player = falcon_run.player and r.seed = falcon_run.seed
$$;

-- Marks one crate answer of an open flight, once. False if that slot was already marked or the flight has finished.
create function public.falcon_claim(player uuid, seed text, slot integer, right_answer boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if slot is null or slot < 0 or slot > 60 or right_answer is null then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.falcon_runs r
  set marks = r.marks || jsonb_build_object(slot::text, right_answer)
  where r.player = falcon_claim.player and r.seed = falcon_claim.seed and r.open and not (r.marks ? slot::text);
  return found;
end;
$$;

-- Finishes an open flight with the server's replay of it and saves the pupil's new progress, together. False if the flight had
-- already finished or the version moved on (a save sent twice counts once). Version 0 means the pupil has no save yet.
create function public.falcon_finish(
  player uuid, seed text, version integer, progress jsonb, inputs text, outcome text, medal text, stars integer,
  stars_banked integer, popped integer, poppable integer, crates_right integer, shield_left integer, bombs_used integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if jsonb_typeof(progress) is distinct from 'object' or inputs is null or outcome is null or outcome not in ('cleared', 'limped')
     or (medal is not null and medal not in ('gold', 'silver', 'bronze'))
     or stars is null or stars < 0 or stars_banked is null or stars_banked < 0 or popped is null or popped < 0
     or poppable is null or poppable < 0 or crates_right is null or crates_right < 0 or shield_left is null or shield_left < 0
     or bombs_used is null or bombs_used < 0 or version is null or version < 0 then
    raise exception 'That flight is not right.' using errcode = '22023';
  end if;
  perform 1 from public.falcon_runs r where r.player = falcon_finish.player and r.seed = falcon_finish.seed and r.open for update;
  if not found then
    return false;
  end if;
  if version = 0 then
    insert into public.falcon_saves (player, progress) values (player, progress)
    on conflict on constraint falcon_saves_pkey do nothing;
  else
    update public.falcon_saves t
    set progress = falcon_finish.progress, version = t.version + 1, updated_at = now()
    where t.player = falcon_finish.player and t.version = falcon_finish.version;
  end if;
  if not found then
    return false;
  end if;
  update public.falcon_runs r
  set open = false, finished_at = now(), finished_day = (now() at time zone 'Pacific/Auckland')::date,
      inputs = falcon_finish.inputs, outcome = falcon_finish.outcome, medal = falcon_finish.medal, stars = falcon_finish.stars,
      stars_banked = falcon_finish.stars_banked, popped = falcon_finish.popped, poppable = falcon_finish.poppable,
      crates_right = falcon_finish.crates_right, shield_left = falcon_finish.shield_left, bombs_used = falcon_finish.bombs_used
  where r.player = falcon_finish.player and r.seed = falcon_finish.seed;
  return true;
end;
$$;

-- Saves the pupil's progress after a Hangar buy, sell, fit, Hangar question or the guide (the server function checks it). False
-- if the version moved on. Version 0 means the pupil has no save yet.
create function public.falcon_save_progress(player uuid, version integer, progress jsonb)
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
    insert into public.falcon_saves (player, progress) values (player, progress)
    on conflict on constraint falcon_saves_pkey do nothing;
  else
    update public.falcon_saves t
    set progress = falcon_save_progress.progress, version = t.version + 1, updated_at = now()
    where t.player = falcon_save_progress.player and t.version = falcon_save_progress.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switches
-- ---------------------------------------------------------------------------

alter table public.app_settings add column falcon_enabled boolean not null default true;
alter table public.app_settings add column falcon_maths text not null default 'on' check (falcon_maths in ('off', 'choose', 'on'));
alter table public.app_settings add column falcon_gentle boolean not null default false;

-- Any setting (a null one is left as it is).
create function public.teacher_set_falcon(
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
    raise exception 'Unknown Falcon Flight setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s
  set falcon_enabled = coalesce(teacher_set_falcon.enabled, s.falcon_enabled),
      falcon_maths = coalesce(teacher_set_falcon.maths, s.falcon_maths),
      falcon_gentle = coalesce(teacher_set_falcon.gentle, s.falcon_gentle)
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- All read from falcon_saves.progress: waves cleared, Swarm robots popped, sector bosses beaten (waves 4, 8 and 12 cleared),
-- crates opened, stars collected all-time (starsTotal), weapons owned (each special owned at level 1 or more, plus one for
-- twin guns at level 4: 4 is every weapon), flawless clears, golds, wingmates (gear.wingmates) and bombs used.
create function public.falcon_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'falcon_waves', coalesce((select count(*) from public.falcon_saves t,
                              jsonb_each(case when jsonb_typeof(t.progress -> 'waves') = 'object' then t.progress -> 'waves' else '{}'::jsonb end) w(id, v)
                              where t.player = who and coalesce((w.v ->> 'clears')::int, 0) > 0), 0),
    'falcon_popped', coalesce((select (t.progress ->> 'popped')::int from public.falcon_saves t where t.player = who), 0),
    'falcon_bosses', coalesce((select count(*) from public.falcon_saves t,
                               jsonb_each(case when jsonb_typeof(t.progress -> 'waves') = 'object' then t.progress -> 'waves' else '{}'::jsonb end) w(id, v)
                               where t.player = who and w.id in ('4', '8', '12') and coalesce((w.v ->> 'clears')::int, 0) > 0), 0),
    'falcon_crates', coalesce((select (t.progress ->> 'crates')::int from public.falcon_saves t where t.player = who), 0),
    'falcon_stars_total', coalesce((select (t.progress ->> 'starsTotal')::int from public.falcon_saves t where t.player = who), 0),
    'falcon_weapons', coalesce((select
                                  (select count(*) from jsonb_each(case when jsonb_typeof(t.progress -> 'gear' -> 'owned') = 'object'
                                                                         then t.progress -> 'gear' -> 'owned' else '{}'::jsonb end) o(k, v)
                                   where o.k in ('spread', 'homing', 'laser') and jsonb_typeof(o.v) = 'number' and (o.v #>> '{}')::numeric >= 1)
                                  + case when coalesce((t.progress -> 'gear' ->> 'guns')::int, 1) >= 4 then 1 else 0 end
                                from public.falcon_saves t where t.player = who), 0),
    'falcon_flawless', coalesce((select (t.progress ->> 'flawless')::int from public.falcon_saves t where t.player = who), 0),
    'falcon_golds', coalesce((select count(*) from public.falcon_saves t,
                              jsonb_each(case when jsonb_typeof(t.progress -> 'waves') = 'object' then t.progress -> 'waves' else '{}'::jsonb end) w(id, v)
                              where t.player = who and w.v ->> 'medal' = 'gold'), 0),
    'falcon_wingmates', coalesce((select (t.progress -> 'gear' ->> 'wingmates')::int from public.falcon_saves t where t.player = who), 0),
    'falcon_bombs', coalesce((select (t.progress ->> 'bombsUsed')::int from public.falcon_saves t where t.player = who), 0))
$$;

-- The lines on How points work (shared/falcon/config.ts POINTS and POINT_RUNS_A_DAY).
create function public.falcon_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Clear a wave: 2 points.',
    'Clear a wave for the first time: 5 more.',
    'A new gold medal: 3 more.',
    'Only your first 10 flights each day earn points. Right answers earn no points.'))
$$;

create function public.falcon_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.falcon_saves t
$$;

create function public.falcon_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(r.started_at) from public.falcon_runs r where r.player = falcon_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('falcon', 'falcon_enabled', 'public.falcon_counts(uuid)', 'public.falcon_point_rules()',
  'public.falcon_players_list()', null, 'public.falcon_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('falcon_waves'), ('falcon_popped'), ('falcon_bosses'), ('falcon_crates'), ('falcon_stars_total'), ('falcon_weapons'),
       ('falcon_flawless'), ('falcon_golds'), ('falcon_wingmates'), ('falcon_bombs');

-- how: one plain sentence a pupil can follow. tier: 1 easy, 2 medium, 3 hard.
insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('falcon-wheels-up', 'falcon', 'Wheels Up', '🛫', 'falcon_waves', 1, 1, 'Clear wave 1.', 1),
  ('falcon-popper', 'falcon', 'Swarm Popper', '💥', 'falcon_popped', 100, 2, 'Pop 100 Swarm robots.', 1),
  ('falcon-crab', 'falcon', 'Bay Defender', '🦀', 'falcon_bosses', 1, 3, 'Beat the Crab-Tank.', 2),
  ('falcon-moa', 'falcon', 'Bush Guardian', '🌿', 'falcon_bosses', 2, 4, 'Beat the Junk Moa.', 2),
  ('falcon-king', 'falcon', 'Sky Champion', '👑', 'falcon_bosses', 3, 5, 'Beat the Scrap King.', 3),
  ('falcon-crates', 'falcon', 'Crate Catcher', '📦', 'falcon_crates', 25, 6, 'Open 25 supply crates.', 1),
  ('falcon-stars', 'falcon', 'Star Saver', '⭐', 'falcon_stars_total', 5000, 7, 'Collect 5,000 stars.', 2),
  ('falcon-loaded', 'falcon', 'Fully Loaded', '🔫', 'falcon_weapons', 4, 8, 'Own every weapon.', 3),
  ('falcon-scratch', 'falcon', 'Not a Scratch', '🛡️', 'falcon_flawless', 1, 9, 'Clear a wave without losing any shield.', 2),
  ('falcon-gold', 'falcon', 'Gold Wings', '🏅', 'falcon_golds', 12, 10, 'Win a gold medal on all 12 waves.', 3),
  ('falcon-leader', 'falcon', 'Wing Leader', '🛩️', 'falcon_wingmates', 2, 11, 'Fly with two wingmates.', 2),
  ('falcon-bombs', 'falcon', 'Bomb Squad', '💣', 'falcon_bombs', 20, 12, 'Use 20 bombs.', 1);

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

-- Unlimited today: Falcon Flight joins the games the teacher can lift (on that day the next wave opens straight away). The
-- newest list ends 'neonjump', 'iron' (20261202051952_iron.sql).
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'''neonjump'', ''iron''',
  E'''neonjump'', ''iron'', ''falcon'''
]]);

-- The Progress tab's "Other games" column: waves cleared. The newest body ends with the iron block (20261203083727_iron_rewards.sql).
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.iron_progress ip join students s on s.id = ip.player\n',
  E'        from public.iron_progress ip join students s on s.id = ip.player\n'
  || E'      union all\n'
  || E'      select f.player, ''falcon'',\n'
  || E'             (select count(*) from jsonb_each(case when jsonb_typeof(f.progress -> ''waves'') = ''object'' then f.progress -> ''waves'' else ''{}''::jsonb end) w(id, rec)\n'
  || E'              where coalesce((w.rec ->> ''clears'')::int, 0) > 0)::integer,\n'
  || E'             coalesce((select max(r.started_at) from public.falcon_runs r where r.player = f.player), f.updated_at)\n'
  || E'        from public.falcon_saves f join students s on s.id = f.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil (copy of teacher_neonjump_student): their progress, when they last played and how many flights
-- they have finished; or null if they haven't played. Refused (42501) unless the caller is a teacher of the pupil.
-- ---------------------------------------------------------------------------

create function public.teacher_falcon_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('progress', t.progress, 'lastPlayed', t.updated_at,
                                    'runs', (select count(*) from public.falcon_runs r where r.player = student and r.finished_at is not null))
          from public.falcon_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Trophies (Neon Jump's pattern, 20261129144003; Goblin Storm's 20261129105435): a small watcher on falcon_saves, so the server
-- function's save doesn't change. It acts only when the feat comes true in that save (not already true before it). A trophy that
-- fails never stops a save. Never for maths.
--   falcon-flight  Falcon Flight Trophy: beat the Scrap King (wave 12 cleared)
--   golden-falcon  Golden Falcon: a gold medal on all 12 waves
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('falcon-flight', 'falcon', 'Falcon Flight Trophy', 'Beat the Scrap King on wave 12 of Falcon Flight.', 'trophy', 'once', null, 382),
  ('golden-falcon', 'falcon', 'Golden Falcon', 'Win a gold medal on all 12 waves of Falcon Flight.', 'trophy', 'once', null, 383);

create function public.falcon_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  now_golds integer;
  was_golds integer := 0;
begin
  if coalesce((new.progress -> 'waves' -> '12' ->> 'clears')::int, 0) > 0
     and (tg_op = 'INSERT' or coalesce((old.progress -> 'waves' -> '12' ->> 'clears')::int, 0) = 0) then
    perform public.award_trophy(new.player, 'falcon-flight', '{}'::jsonb);
  end if;
  select count(*) into now_golds from jsonb_each(case when jsonb_typeof(new.progress -> 'waves') = 'object' then new.progress -> 'waves' else '{}'::jsonb end) w(id, v)
  where w.v ->> 'medal' = 'gold';
  if now_golds >= 12 then
    if tg_op = 'UPDATE' then
      select count(*) into was_golds from jsonb_each(case when jsonb_typeof(old.progress -> 'waves') = 'object' then old.progress -> 'waves' else '{}'::jsonb end) w(id, v)
      where w.v ->> 'medal' = 'gold';
    end if;
    if was_golds < 12 then
      perform public.award_trophy(new.player, 'golden-falcon', '{}'::jsonb);
    end if;
  end if;
  return null;
exception when others then
  raise warning 'a Falcon Flight trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of progress on public.falcon_saves
for each row
execute function public.falcon_save_trophies();

-- ---------------------------------------------------------------------------
-- Century Chests can give a Bonus Turns Day in Falcon Flight too (mirrors UNLIMITED_GAMES; shared/century/choices.test.ts checks)
-- ---------------------------------------------------------------------------

create or replace function public.century_turns_games()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array[
    'dragon-maths',
    'clan-quest',
    'monsters',
    'diamond',
    'trader',
    'isles',
    'goblinstorm',
    'toonflap',
    'marble',
    'circuit',
    'bonkers',
    'neonjump',
    'iron',
    'falcon'
  ]::text[]
$$;
revoke execute on function public.century_turns_games() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.falcon_load(uuid), public.falcon_runs_today(uuid, date),
  public.falcon_start(uuid, text, text, boolean, boolean, boolean, jsonb, jsonb), public.falcon_run(uuid, text),
  public.falcon_claim(uuid, text, integer, boolean),
  public.falcon_finish(uuid, text, integer, jsonb, text, text, text, integer, integer, integer, integer, integer, integer, integer),
  public.falcon_save_progress(uuid, integer, jsonb), public.teacher_set_falcon(boolean, text, boolean, uuid),
  public.teacher_falcon_student(uuid), public.falcon_save_trophies(),
  public.falcon_counts(uuid), public.falcon_point_rules(), public.falcon_players_list(), public.falcon_last_played(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_falcon(boolean, text, boolean, uuid), public.teacher_falcon_student(uuid) to authenticated;
grant execute on function
  public.falcon_load(uuid), public.falcon_runs_today(uuid, date),
  public.falcon_start(uuid, text, text, boolean, boolean, boolean, jsonb, jsonb), public.falcon_run(uuid, text),
  public.falcon_claim(uuid, text, integer, boolean),
  public.falcon_finish(uuid, text, integer, jsonb, text, text, text, integer, integer, integer, integer, integer, integer, integer),
  public.falcon_save_progress(uuid, integer, jsonb)
to service_role;
