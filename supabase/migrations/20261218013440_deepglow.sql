-- Deepglow (the isometric cave crawler; id deepglow): the server side and the hub (docs/DEEPGLOW-PLAN.md section 7;
-- docs/plans/deepglow/CONTRACT.md "Database"). Built the same way as Falcon Flight (20261217151112_falcon.sql, with the trophy
-- part of 20261217185514_falcon_rewards.sql), leaving out everything Falcon added later (modes, Far Islands, paints).
--
-- Deepglow is its own thing: two tables and its own functions, so no other game reads or changes them.
--
-- 1. deepglow_saves: one row a pupil. Their progress as shared/deepglow/collection.ts keeps it (floor records and medals, gems,
--    the camp upgrades and equipped gear, the loot bag, Gloomlings popped, chests opened, epics found, flawless clears, the
--    heroes that cleared a floor, first-clear days). Saved only by the `deepglow` server function, and only if its version
--    still matches.
-- 2. deepglow_runs: one row a floor started. Its seed, floor, Gentle mode and maths, the loadout fixed for the run, and the
--    questions (chests, doors and boss stuns) as the server made them (way A: pupils never see the answers); the answers
--    marked so far (each once); once finished, the inputs and what the server's replay worked out (including the loot).
--    A seed is used once per pupil and a run finishes once. Runs over 60 days old go.
-- 3. The switches (per class): app_settings.deepglow_enabled (on to start), deepglow_maths ('off', 'choose' or 'on'; 'on' to
--    start), deepglow_gentle ("gentle for all"), and teacher_set_deepglow().
-- 4. The hub: hub_games hooks, achievements and points from the function (add_game_points). Not a season game: New Season
--    keeps floors, medals and the camp.
-- 5. Shared functions get one more line each, by exact edit of their live body (so nothing another game added is undone; if the
--    text is not found exactly once, nothing changes): teacher_set_unlimited_today (one more game) and
--    teacher_progress_other_games (one more block). century_turns_games() is remade with 'deepglow' added to the newest list
--    (20261217151112_falcon.sql; shared/century/choices.test.ts checks it against UNLIMITED_GAMES). Site Pulse is in
--    20261218013441_deepglow_pulse.sql. settings_of returns whole app_settings rows, so the new columns come with it.
--
-- Pupils can't read or change any of it directly; the server function does everything. Maths records come from
-- space_maths_context and answers are saved with record_fact_answers (recordMathsAnswers).
-- Depends on 20261017001100_gem_keep.sql (gem_keep_check_player), 20261020000100_game_hooks.sql and
-- 20261018002400_classes_and_warp.sql (settings).

create table public.deepglow_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  progress jsonb not null check (jsonb_typeof(progress) = 'object'),
  version integer not null default 1 check (version >= 1),
  updated_at timestamptz not null default now()
);

create table public.deepglow_runs (
  id bigint generated always as identity primary key,
  player uuid not null references public.profiles (id) on delete cascade,
  seed text not null check (seed ~ '^[0-9]{6,18}$'),
  floor text not null check (floor ~ '^[0-9]{1,2}$'),
  gentle boolean not null default false,
  maths boolean not null default true,
  first_run boolean not null default false,
  loadout jsonb not null default '{}'::jsonb check (jsonb_typeof(loadout) = 'object'),
  questions jsonb not null default '[]'::jsonb check (jsonb_typeof(questions) = 'array'),
  marks jsonb not null default '{}'::jsonb check (jsonb_typeof(marks) = 'object'),
  open boolean not null default true,
  started_at timestamptz not null default now(),
  started_day date not null default (now() at time zone 'Pacific/Auckland')::date,
  finished_at timestamptz,
  finished_day date,
  inputs text check (inputs is null or length(inputs) <= 250000),
  outcome text check (outcome is null or outcome in ('cleared', 'fainted')),
  medal text check (medal is null or medal in ('gold', 'silver', 'bronze')),
  gems integer check (gems is null or gems >= 0),
  gems_banked integer check (gems_banked is null or gems_banked >= 0),
  popped integer check (popped is null or popped >= 0),
  poppable integer check (poppable is null or poppable >= 0),
  loot jsonb check (loot is null or jsonb_typeof(loot) = 'array'),
  hp_left integer check (hp_left is null or hp_left >= 0)
);
create unique index deepglow_runs_seed on public.deepglow_runs (player, seed);
create index deepglow_runs_by_player on public.deepglow_runs (player, started_at);

alter table public.deepglow_saves enable row level security;
alter table public.deepglow_runs enable row level security;
revoke all on public.deepglow_saves, public.deepglow_runs from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- The pupil's progress and version, or null if they've never played.
create function public.deepglow_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('progress', t.progress, 'version', t.version)
          from public.deepglow_saves t where t.player = deepglow_load.player);
end;
$$;

-- Runs the pupil started, finished and cleared on an NZ day.
create function public.deepglow_runs_today(player uuid, day date)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'started', (select count(*) from public.deepglow_runs r where r.player = deepglow_runs_today.player and r.started_day = day),
    'finished', (select count(*) from public.deepglow_runs r where r.player = deepglow_runs_today.player and r.finished_day = day),
    'wins', (select count(*) from public.deepglow_runs r where r.player = deepglow_runs_today.player and r.finished_day = day and r.outcome = 'cleared'))
$$;

-- Keeps a new run and closes any other open one. False if the pupil has used this seed before.
create function public.deepglow_start(
  player uuid, seed text, floor text, gentle boolean, maths boolean, first_run boolean, loadout jsonb, questions jsonb
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(questions) is distinct from 'array' or jsonb_typeof(loadout) is distinct from 'object'
     or gentle is null or maths is null or first_run is null then
    raise exception 'That run is not right.' using errcode = '22023';
  end if;
  if exists (select 1 from public.deepglow_runs r where r.player = deepglow_start.player and r.seed = deepglow_start.seed) then
    return false;
  end if;
  update public.deepglow_runs r set open = false where r.player = deepglow_start.player and r.open;
  delete from public.deepglow_runs r
  where r.player = deepglow_start.player and not r.open and r.started_at < now() - interval '60 days';
  insert into public.deepglow_runs (player, seed, floor, gentle, maths, first_run, loadout, questions)
  values (player, seed, floor, gentle, maths, first_run, loadout, questions);
  return true;
end;
$$;

-- One of the pupil's runs by its seed (with the questions and answers: the server function only), or null if it isn't theirs.
create function public.deepglow_run(player uuid, seed text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('floor', r.floor, 'gentle', r.gentle, 'maths', r.maths, 'firstRun', r.first_run,
                            'loadout', r.loadout, 'questions', r.questions, 'marks', r.marks, 'open', r.open,
                            'startedAt', floor(extract(epoch from r.started_at) * 1000))
  from public.deepglow_runs r where r.player = deepglow_run.player and r.seed = deepglow_run.seed
$$;

-- Marks one question answer of an open run, once (a slot is a chest, a door try or a boss stun). False if that slot was already
-- marked or the run has finished.
create function public.deepglow_claim(player uuid, seed text, slot integer, right_answer boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if slot is null or slot < 0 or slot > 60 or right_answer is null then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.deepglow_runs r
  set marks = r.marks || jsonb_build_object(slot::text, right_answer)
  where r.player = deepglow_claim.player and r.seed = deepglow_claim.seed and r.open and not (r.marks ? slot::text);
  return found;
end;
$$;

-- Finishes an open run with the server's replay of it and saves the pupil's new progress, together. False if the run had
-- already finished or the version moved on (a save sent twice counts once). Version 0 means the pupil has no save yet.
create function public.deepglow_finish(
  player uuid, seed text, version integer, progress jsonb, inputs text, outcome text, medal text, gems integer,
  gems_banked integer, popped integer, poppable integer, loot jsonb, hp_left integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if jsonb_typeof(progress) is distinct from 'object' or inputs is null or outcome is null or outcome not in ('cleared', 'fainted')
     or (medal is not null and medal not in ('gold', 'silver', 'bronze'))
     or gems is null or gems < 0 or gems_banked is null or gems_banked < 0 or popped is null or popped < 0
     or poppable is null or poppable < 0 or jsonb_typeof(loot) is distinct from 'array' or hp_left is null or hp_left < 0
     or version is null or version < 0 then
    raise exception 'That run is not right.' using errcode = '22023';
  end if;
  perform 1 from public.deepglow_runs r where r.player = deepglow_finish.player and r.seed = deepglow_finish.seed and r.open for update;
  if not found then
    return false;
  end if;
  if version = 0 then
    insert into public.deepglow_saves (player, progress) values (player, progress)
    on conflict on constraint deepglow_saves_pkey do nothing;
  else
    update public.deepglow_saves t
    set progress = deepglow_finish.progress, version = t.version + 1, updated_at = now()
    where t.player = deepglow_finish.player and t.version = deepglow_finish.version;
  end if;
  if not found then
    return false;
  end if;
  update public.deepglow_runs r
  set open = false, finished_at = now(), finished_day = (now() at time zone 'Pacific/Auckland')::date,
      inputs = deepglow_finish.inputs, outcome = deepglow_finish.outcome, medal = deepglow_finish.medal, gems = deepglow_finish.gems,
      gems_banked = deepglow_finish.gems_banked, popped = deepglow_finish.popped, poppable = deepglow_finish.poppable,
      loot = deepglow_finish.loot, hp_left = deepglow_finish.hp_left
  where r.player = deepglow_finish.player and r.seed = deepglow_finish.seed;
  return true;
end;
$$;

-- Saves the pupil's progress after a Smith buy, an equip, unequip, salvage, a hero swap, a Smith question or the guide (the
-- server function checks it). False if the version moved on. Version 0 means the pupil has no save yet.
create function public.deepglow_save_progress(player uuid, version integer, progress jsonb)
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
    insert into public.deepglow_saves (player, progress) values (player, progress)
    on conflict on constraint deepglow_saves_pkey do nothing;
  else
    update public.deepglow_saves t
    set progress = deepglow_save_progress.progress, version = t.version + 1, updated_at = now()
    where t.player = deepglow_save_progress.player and t.version = deepglow_save_progress.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switches
-- ---------------------------------------------------------------------------

alter table public.app_settings add column deepglow_enabled boolean not null default true;
alter table public.app_settings add column deepglow_maths text not null default 'on' check (deepglow_maths in ('off', 'choose', 'on'));
alter table public.app_settings add column deepglow_gentle boolean not null default false;

-- Any setting (a null one is left as it is).
create function public.teacher_set_deepglow(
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
    raise exception 'Unknown Deepglow setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s
  set deepglow_enabled = coalesce(teacher_set_deepglow.enabled, s.deepglow_enabled),
      deepglow_maths = coalesce(teacher_set_deepglow.maths, s.deepglow_maths),
      deepglow_gentle = coalesce(teacher_set_deepglow.gentle, s.deepglow_gentle)
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- All read from deepglow_saves.progress (shared/deepglow/collection.ts): floors cleared, Gloomlings popped (popped), bosses
-- beaten (floors 4, 8 and 12 cleared), chests opened (chests), gems collected all-time (gemsTotal), epic items found (epics),
-- flawless clears (flawless), golds (floors 1 to 12), heroes that cleared a floor (heroesCleared, a list) and Smith upgrades
-- bought (upgrades).
create function public.deepglow_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'deepglow_floors', coalesce((select count(*) from public.deepglow_saves t,
                                 jsonb_each(case when jsonb_typeof(t.progress -> 'floors') = 'object' then t.progress -> 'floors' else '{}'::jsonb end) w(id, v)
                                 where t.player = who and coalesce((w.v ->> 'clears')::int, 0) > 0), 0),
    'deepglow_popped', coalesce((select (t.progress ->> 'popped')::int from public.deepglow_saves t where t.player = who), 0),
    'deepglow_bosses', coalesce((select count(*) from public.deepglow_saves t,
                                 jsonb_each(case when jsonb_typeof(t.progress -> 'floors') = 'object' then t.progress -> 'floors' else '{}'::jsonb end) w(id, v)
                                 where t.player = who and w.id in ('4', '8', '12') and coalesce((w.v ->> 'clears')::int, 0) > 0), 0),
    'deepglow_chests', coalesce((select (t.progress ->> 'chests')::int from public.deepglow_saves t where t.player = who), 0),
    'deepglow_gems_total', coalesce((select (t.progress ->> 'gemsTotal')::int from public.deepglow_saves t where t.player = who), 0),
    'deepglow_epics', coalesce((select (t.progress ->> 'epics')::int from public.deepglow_saves t where t.player = who), 0),
    'deepglow_flawless', coalesce((select (t.progress ->> 'flawless')::int from public.deepglow_saves t where t.player = who), 0),
    'deepglow_golds', coalesce((select count(*) from public.deepglow_saves t,
                                jsonb_each(case when jsonb_typeof(t.progress -> 'floors') = 'object' then t.progress -> 'floors' else '{}'::jsonb end) w(id, v)
                                where t.player = who and w.id ~ '^([1-9]|1[0-2])$' and w.v ->> 'medal' = 'gold'), 0),
    'deepglow_heroes', coalesce((select jsonb_array_length(t.progress -> 'heroesCleared') from public.deepglow_saves t
                                 where t.player = who and jsonb_typeof(t.progress -> 'heroesCleared') = 'array'), 0),
    'deepglow_upgrades', coalesce((select (t.progress ->> 'upgrades')::int from public.deepglow_saves t where t.player = who), 0))
$$;

-- The lines on How points work (shared/deepglow/config.ts POINTS and POINT_RUNS_A_DAY).
create function public.deepglow_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Clear a floor: 2 points.',
    'Clear a floor for the first time: 5 more.',
    'A new gold medal: 3 more.',
    'Only your first 10 floors each day earn points. Right answers earn no points.'))
$$;

create function public.deepglow_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.deepglow_saves t
$$;

create function public.deepglow_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(r.started_at) from public.deepglow_runs r where r.player = deepglow_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('deepglow', 'deepglow_enabled', 'public.deepglow_counts(uuid)', 'public.deepglow_point_rules()',
  'public.deepglow_players_list()', null, 'public.deepglow_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('deepglow_floors'), ('deepglow_popped'), ('deepglow_bosses'), ('deepglow_chests'), ('deepglow_gems_total'),
       ('deepglow_epics'), ('deepglow_flawless'), ('deepglow_golds'), ('deepglow_heroes'), ('deepglow_upgrades');

-- how: one plain sentence a pupil can follow. tier: 1 easy, 2 medium, 3 hard.
insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('deepglow-first-glow', 'deepglow', 'First Glow', '🪔', 'deepglow_floors', 1, 1, 'Clear floor 1.', 1),
  ('deepglow-buster', 'deepglow', 'Gloom Buster', '💥', 'deepglow_popped', 100, 2, 'Pop 100 Gloomlings.', 1),
  ('deepglow-mushroom', 'deepglow', 'Mushroom Crusher', '🍄', 'deepglow_bosses', 1, 3, 'Beat the Mushroom King.', 2),
  ('deepglow-wyrm', 'deepglow', 'Wyrm Tamer', '🐉', 'deepglow_bosses', 2, 4, 'Beat the Crystal Wyrm.', 2),
  ('deepglow-ember', 'deepglow', 'Ember Hero', '🔥', 'deepglow_bosses', 3, 5, 'Beat the Ember Golem.', 3),
  ('deepglow-chests', 'deepglow', 'Treasure Hunter', '🧰', 'deepglow_chests', 25, 6, 'Open 25 chests.', 1),
  ('deepglow-gems', 'deepglow', 'Gem Hoarder', '💎', 'deepglow_gems_total', 5000, 7, 'Collect 5,000 gems.', 2),
  ('deepglow-shiny', 'deepglow', 'Shiny!', '✨', 'deepglow_epics', 1, 8, 'Find an epic item.', 2),
  ('deepglow-scratch', 'deepglow', 'Not a Scratch', '🛡️', 'deepglow_flawless', 1, 9, 'Clear a floor without losing any health.', 2),
  ('deepglow-lantern', 'deepglow', 'Golden Lantern', '🏮', 'deepglow_golds', 12, 10, 'Win a gold medal on all 12 floors.', 3),
  ('deepglow-three', 'deepglow', 'All Three', '🧙', 'deepglow_heroes', 3, 11, 'Clear a floor with every hero.', 1),
  ('deepglow-smith', 'deepglow', 'Smith''s Friend', '🔨', 'deepglow_upgrades', 10, 12, 'Buy 10 upgrades at the Smith.', 2);

-- ---------------------------------------------------------------------------
-- Shared functions: one more line each, by exact edit of the live body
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

-- Unlimited today: Deepglow joins the games the teacher can lift (on that day the next floor opens straight away). The newest
-- list ends 'neonjump', 'iron', 'falcon' (20261217151112_falcon.sql).
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'''iron'', ''falcon''',
  E'''iron'', ''falcon'', ''deepglow'''
]]);

-- The Progress tab's "Other games" column: floors cleared. The newest body ends with the falcon block (20261217151112_falcon.sql).
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.falcon_saves f join students s on s.id = f.player\n',
  E'        from public.falcon_saves f join students s on s.id = f.player\n'
  || E'      union all\n'
  || E'      select d.player, ''deepglow'',\n'
  || E'             (select count(*) from jsonb_each(case when jsonb_typeof(d.progress -> ''floors'') = ''object'' then d.progress -> ''floors'' else ''{}''::jsonb end) w(id, rec)\n'
  || E'              where coalesce((w.rec ->> ''clears'')::int, 0) > 0)::integer,\n'
  || E'             coalesce((select max(r.started_at) from public.deepglow_runs r where r.player = d.player), d.updated_at)\n'
  || E'        from public.deepglow_saves d join students s on s.id = d.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil (copy of teacher_falcon_student): their progress, when they last played and how many runs
-- they have finished; or null if they haven't played. Refused (42501) unless the caller is a teacher of the pupil.
-- ---------------------------------------------------------------------------

create function public.teacher_deepglow_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('progress', t.progress, 'lastPlayed', t.updated_at,
                                    'runs', (select count(*) from public.deepglow_runs r where r.player = student and r.finished_at is not null))
          from public.deepglow_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Trophies (Falcon Flight's pattern, 20261217151112 and 20261217185514): a small watcher on deepglow_saves, so the server
-- function's save doesn't change. It acts only when the feat comes true in that save (not already true before it). A trophy that
-- fails never stops a save. Never for maths.
--   deepglow-trophy  Deepglow Trophy: beat the Ember Golem (floor 12 cleared)
--   golden-lantern   Golden Lantern: a gold medal on all 12 floors
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('deepglow-trophy', 'deepglow', 'Deepglow Trophy', 'Beat the Ember Golem on floor 12 of Deepglow.', 'trophy', 'once', null, 387),
  ('golden-lantern', 'deepglow', 'Golden Lantern', 'Win a gold medal on all 12 floors of Deepglow.', 'trophy', 'once', null, 388);

create function public.deepglow_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  old_p jsonb := '{}'::jsonb;
  now_golds integer;
  was_golds integer := 0;
begin
  if tg_op = 'UPDATE' then
    old_p := old.progress;
  end if;
  -- Deepglow Trophy: floor 12 cleared.
  if coalesce((new.progress -> 'floors' -> '12' ->> 'clears')::int, 0) > 0
     and coalesce((old_p -> 'floors' -> '12' ->> 'clears')::int, 0) = 0 then
    perform public.award_trophy(new.player, 'deepglow-trophy', '{}'::jsonb);
  end if;
  -- Golden Lantern: a gold on all 12 floors.
  select count(*) into now_golds from jsonb_each(case when jsonb_typeof(new.progress -> 'floors') = 'object' then new.progress -> 'floors' else '{}'::jsonb end) w(id, v)
  where w.id ~ '^([1-9]|1[0-2])$' and w.v ->> 'medal' = 'gold';
  if now_golds >= 12 then
    select count(*) into was_golds from jsonb_each(case when jsonb_typeof(old_p -> 'floors') = 'object' then old_p -> 'floors' else '{}'::jsonb end) w(id, v)
    where w.id ~ '^([1-9]|1[0-2])$' and w.v ->> 'medal' = 'gold';
    if was_golds < 12 then
      perform public.award_trophy(new.player, 'golden-lantern', '{}'::jsonb);
    end if;
  end if;
  return null;
exception when others then
  raise warning 'a Deepglow trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of progress on public.deepglow_saves
for each row
execute function public.deepglow_save_trophies();

-- ---------------------------------------------------------------------------
-- Century Chests can give a Bonus Turns Day in Deepglow too (mirrors UNLIMITED_GAMES; shared/century/choices.test.ts checks).
-- The newest list was 20261217151112_falcon.sql's; this is it with 'deepglow' added.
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
    'falcon',
    'brawl',
    'deepglow'
  ]::text[]
$$;
revoke execute on function public.century_turns_games() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.deepglow_load(uuid), public.deepglow_runs_today(uuid, date),
  public.deepglow_start(uuid, text, text, boolean, boolean, boolean, jsonb, jsonb), public.deepglow_run(uuid, text),
  public.deepglow_claim(uuid, text, integer, boolean),
  public.deepglow_finish(uuid, text, integer, jsonb, text, text, text, integer, integer, integer, integer, jsonb, integer),
  public.deepglow_save_progress(uuid, integer, jsonb), public.teacher_set_deepglow(boolean, text, boolean, uuid),
  public.teacher_deepglow_student(uuid), public.deepglow_save_trophies(),
  public.deepglow_counts(uuid), public.deepglow_point_rules(), public.deepglow_players_list(), public.deepglow_last_played(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_deepglow(boolean, text, boolean, uuid), public.teacher_deepglow_student(uuid) to authenticated;
grant execute on function
  public.deepglow_load(uuid), public.deepglow_runs_today(uuid, date),
  public.deepglow_start(uuid, text, text, boolean, boolean, boolean, jsonb, jsonb), public.deepglow_run(uuid, text),
  public.deepglow_claim(uuid, text, integer, boolean),
  public.deepglow_finish(uuid, text, integer, jsonb, text, text, text, integer, integer, integer, integer, jsonb, integer),
  public.deepglow_save_progress(uuid, integer, jsonb)
to service_role;
