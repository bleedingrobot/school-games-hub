-- Bolt Brawlers (the robot fighting game; id brawl): the server side and the hub (docs/BRAWL-PLAN.md section 7;
-- docs/plans/brawl/CONTRACT.md "Database"). Built the same way as Falcon Flight (20261217151112_falcon.sql and the later falcon
-- migrations: 20261217161020_falcon_pulse.sql for Site Pulse).
--
-- Bolt Brawlers is its own thing: two tables and its own functions, so no other game reads or changes them.
--
-- 1. brawl_saves: one row a pupil. Their progress as shared/brawl/collection.ts keeps it (rival records and medals, bolts, fights
--    won, Supers landed, flawless rounds, best combo, champions beaten, the Garage gear). Saved only by the `brawl` server function,
--    and only if its version still matches.
-- 2. brawl_runs: one row a fight started. Its seed, rival, Gentle mode and maths, the loadout fixed for the fight, and the Super
--    questions as the server made them (way A: pupils never see the answers); the Super answers marked so far (each once); once
--    finished, the inputs and what the server's replay worked out. A seed is used once per pupil and a fight finishes once.
--    Fights over 60 days old go.
-- 3. The switches (per class): app_settings.brawl_enabled (on to start), brawl_maths ('off', 'choose' or 'on'; 'on' to start),
--    brawl_gentle ("gentle for all"), and teacher_set_brawl().
-- 4. The hub: hub_games hooks, achievements and points from the function (add_game_points). Not a season game: New Season keeps
--    rivals, medals and the Garage.
-- 5. Shared functions get one more line each, by exact edit of their NEWEST body on whatever database this runs on (so nothing
--    another game added is undone; if the text is not found exactly once, nothing changes and the migration stops):
--    teacher_set_unlimited_today, teacher_progress_other_games, century_turns_games and pulse_plays. settings_of returns whole
--    app_settings rows, so the new columns come with it.
--
-- Pupils can't read or change any of it directly; the server function does everything. Maths records come from
-- space_maths_context and answers are saved with record_fact_answers (recordMathsAnswers).
-- Depends on 20261017001100_gem_keep.sql (gem_keep_check_player), 20261020000100_game_hooks.sql and
-- 20261018002400_classes_and_warp.sql (settings).

create table public.brawl_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  progress jsonb not null check (jsonb_typeof(progress) = 'object'),
  version integer not null default 1 check (version >= 1),
  updated_at timestamptz not null default now()
);

create table public.brawl_runs (
  id bigint generated always as identity primary key,
  player uuid not null references public.profiles (id) on delete cascade,
  seed text not null check (seed ~ '^[0-9]{6,18}$'),
  rival text not null check (rival ~ '^[0-9]{1,2}$'),
  gentle boolean not null default false,
  maths boolean not null default true,
  first_fight boolean not null default false,
  loadout jsonb not null default '{}'::jsonb check (jsonb_typeof(loadout) = 'object'),
  questions jsonb not null default '[]'::jsonb check (jsonb_typeof(questions) = 'array'),
  marks jsonb not null default '{}'::jsonb check (jsonb_typeof(marks) = 'object'),
  open boolean not null default true,
  started_at timestamptz not null default now(),
  started_day date not null default (now() at time zone 'Pacific/Auckland')::date,
  finished_at timestamptz,
  finished_day date,
  inputs text check (inputs is null or length(inputs) <= 250000),
  outcome text check (outcome is null or outcome in ('won', 'lost')),
  medal text check (medal is null or medal in ('gold', 'silver', 'bronze')),
  rounds_won integer check (rounds_won is null or rounds_won >= 0),
  rounds_lost integer check (rounds_lost is null or rounds_lost >= 0),
  hits integer check (hits is null or hits >= 0),
  bolts integer check (bolts is null or bolts >= 0),
  bolts_banked integer check (bolts_banked is null or bolts_banked >= 0),
  supers_right integer check (supers_right is null or supers_right >= 0),
  hp_left integer check (hp_left is null or hp_left >= 0)
);
create unique index brawl_runs_seed on public.brawl_runs (player, seed);
create index brawl_runs_by_player on public.brawl_runs (player, started_at);

alter table public.brawl_saves enable row level security;
alter table public.brawl_runs enable row level security;
revoke all on public.brawl_saves, public.brawl_runs from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- The pupil's progress and version, or null if they've never played.
create function public.brawl_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('progress', t.progress, 'version', t.version)
          from public.brawl_saves t where t.player = brawl_load.player);
end;
$$;

-- Fights the pupil started, finished and won on an NZ day.
create function public.brawl_runs_today(player uuid, day date)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'started', (select count(*) from public.brawl_runs r where r.player = brawl_runs_today.player and r.started_day = day),
    'finished', (select count(*) from public.brawl_runs r where r.player = brawl_runs_today.player and r.finished_day = day),
    'wins', (select count(*) from public.brawl_runs r where r.player = brawl_runs_today.player and r.finished_day = day and r.outcome = 'won'))
$$;

-- Keeps a new fight and closes any other open one. False if the pupil has used this seed before.
create function public.brawl_start(
  player uuid, seed text, rival text, gentle boolean, maths boolean, first_fight boolean, loadout jsonb, questions jsonb
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(questions) is distinct from 'array' or jsonb_typeof(loadout) is distinct from 'object'
     or gentle is null or maths is null or first_fight is null then
    raise exception 'That fight is not right.' using errcode = '22023';
  end if;
  if exists (select 1 from public.brawl_runs r where r.player = brawl_start.player and r.seed = brawl_start.seed) then
    return false;
  end if;
  update public.brawl_runs r set open = false where r.player = brawl_start.player and r.open;
  delete from public.brawl_runs r
  where r.player = brawl_start.player and not r.open and r.started_at < now() - interval '60 days';
  insert into public.brawl_runs (player, seed, rival, gentle, maths, first_fight, loadout, questions)
  values (player, seed, rival, gentle, maths, first_fight, loadout, questions);
  return true;
end;
$$;

-- One of the pupil's fights by its seed (with the questions and answers: the server function only), or null if it isn't theirs.
create function public.brawl_run(player uuid, seed text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('rival', r.rival, 'gentle', r.gentle, 'maths', r.maths, 'firstFight', r.first_fight,
                            'loadout', r.loadout, 'questions', r.questions, 'marks', r.marks, 'open', r.open,
                            'startedAt', floor(extract(epoch from r.started_at) * 1000))
  from public.brawl_runs r where r.player = brawl_run.player and r.seed = brawl_run.seed
$$;

-- Marks one Super answer of an open fight, once. False if that slot was already marked or the fight has finished.
create function public.brawl_claim(player uuid, seed text, slot integer, right_answer boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if slot is null or slot < 0 or slot > 60 or right_answer is null then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.brawl_runs r
  set marks = r.marks || jsonb_build_object(slot::text, right_answer)
  where r.player = brawl_claim.player and r.seed = brawl_claim.seed and r.open and not (r.marks ? slot::text);
  return found;
end;
$$;

-- Finishes an open fight with the server's replay of it and saves the pupil's new progress, together. False if the fight had
-- already finished or the version moved on (a save sent twice counts once). Version 0 means the pupil has no save yet.
create function public.brawl_finish(
  player uuid, seed text, version integer, progress jsonb, inputs text, outcome text, medal text, rounds_won integer,
  rounds_lost integer, hits integer, bolts integer, bolts_banked integer, supers_right integer, hp_left integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if jsonb_typeof(progress) is distinct from 'object' or inputs is null or outcome is null or outcome not in ('won', 'lost')
     or (medal is not null and medal not in ('gold', 'silver', 'bronze'))
     or rounds_won is null or rounds_won < 0 or rounds_lost is null or rounds_lost < 0 or hits is null or hits < 0
     or bolts is null or bolts < 0 or bolts_banked is null or bolts_banked < 0 or supers_right is null or supers_right < 0
     or hp_left is null or hp_left < 0 or version is null or version < 0 then
    raise exception 'That fight is not right.' using errcode = '22023';
  end if;
  perform 1 from public.brawl_runs r where r.player = brawl_finish.player and r.seed = brawl_finish.seed and r.open for update;
  if not found then
    return false;
  end if;
  if version = 0 then
    insert into public.brawl_saves (player, progress) values (player, progress)
    on conflict on constraint brawl_saves_pkey do nothing;
  else
    update public.brawl_saves t
    set progress = brawl_finish.progress, version = t.version + 1, updated_at = now()
    where t.player = brawl_finish.player and t.version = brawl_finish.version;
  end if;
  if not found then
    return false;
  end if;
  update public.brawl_runs r
  set open = false, finished_at = now(), finished_day = (now() at time zone 'Pacific/Auckland')::date,
      inputs = brawl_finish.inputs, outcome = brawl_finish.outcome, medal = brawl_finish.medal, rounds_won = brawl_finish.rounds_won,
      rounds_lost = brawl_finish.rounds_lost, hits = brawl_finish.hits, bolts = brawl_finish.bolts,
      bolts_banked = brawl_finish.bolts_banked, supers_right = brawl_finish.supers_right, hp_left = brawl_finish.hp_left
  where r.player = brawl_finish.player and r.seed = brawl_finish.seed;
  return true;
end;
$$;

-- Saves the pupil's progress after a Garage buy, sell, fit, Garage question or the guide (the server function checks it). False
-- if the version moved on. Version 0 means the pupil has no save yet.
create function public.brawl_save_progress(player uuid, version integer, progress jsonb)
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
    insert into public.brawl_saves (player, progress) values (player, progress)
    on conflict on constraint brawl_saves_pkey do nothing;
  else
    update public.brawl_saves t
    set progress = brawl_save_progress.progress, version = t.version + 1, updated_at = now()
    where t.player = brawl_save_progress.player and t.version = brawl_save_progress.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switches
-- ---------------------------------------------------------------------------

alter table public.app_settings add column brawl_enabled boolean not null default true;
alter table public.app_settings add column brawl_maths text not null default 'on' check (brawl_maths in ('off', 'choose', 'on'));
alter table public.app_settings add column brawl_gentle boolean not null default false;

-- Any setting (a null one is left as it is).
create function public.teacher_set_brawl(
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
    raise exception 'Unknown Bolt Brawlers setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s
  set brawl_enabled = coalesce(teacher_set_brawl.enabled, s.brawl_enabled),
      brawl_maths = coalesce(teacher_set_brawl.maths, s.brawl_maths),
      brawl_gentle = coalesce(teacher_set_brawl.gentle, s.brawl_gentle)
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- All read from brawl_saves.progress (shared/brawl/collection.ts): fights won (wins), bolts collected all-time (boltsTotal),
-- champions beaten (champions: Boiler Bob, Volt Queen, Mega Bolt), Supers landed, flawless rounds, specials owned (Spark Ball is
-- always owned, plus Rocket Uppercut and Spin Kick: 3 is all of them), golds (rivals 1 to 12 with a gold medal) and the best combo.
create function public.brawl_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'brawl_wins', coalesce((select (t.progress ->> 'wins')::int from public.brawl_saves t where t.player = who), 0),
    'brawl_bolts_total', coalesce((select (t.progress ->> 'boltsTotal')::int from public.brawl_saves t where t.player = who), 0),
    'brawl_champions', coalesce((select (t.progress ->> 'champions')::int from public.brawl_saves t where t.player = who), 0),
    'brawl_supers', coalesce((select (t.progress ->> 'supersLanded')::int from public.brawl_saves t where t.player = who), 0),
    'brawl_flawless', coalesce((select (t.progress ->> 'flawless')::int from public.brawl_saves t where t.player = who), 0),
    'brawl_specials', coalesce((select 1 + case when t.progress -> 'gear' ->> 'uppercut' = 'true' then 1 else 0 end
                                         + case when t.progress -> 'gear' ->> 'spin' = 'true' then 1 else 0 end
                                from public.brawl_saves t where t.player = who), 0),
    'brawl_golds', coalesce((select count(*) from public.brawl_saves t,
                             jsonb_each(case when jsonb_typeof(t.progress -> 'rivals') = 'object' then t.progress -> 'rivals' else '{}'::jsonb end) w(id, v)
                             where t.player = who and w.id ~ '^([1-9]|1[0-2])$' and w.v ->> 'medal' = 'gold'), 0),
    'brawl_best_combo', coalesce((select (t.progress ->> 'bestCombo')::int from public.brawl_saves t where t.player = who), 0))
$$;

-- The lines on How points work (shared/brawl/config.ts POINTS and POINT_RUNS_A_DAY).
create function public.brawl_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Win a fight: 2 points.',
    'Beat a rival for the first time: 5 more.',
    'A new gold medal: 3 more.',
    'Only your first 10 fights each day earn points. Right answers earn no points.'))
$$;

create function public.brawl_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.brawl_saves t
$$;

create function public.brawl_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(r.started_at) from public.brawl_runs r where r.player = brawl_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('brawl', 'brawl_enabled', 'public.brawl_counts(uuid)', 'public.brawl_point_rules()',
  'public.brawl_players_list()', null, 'public.brawl_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('brawl_wins'), ('brawl_bolts_total'), ('brawl_champions'), ('brawl_supers'), ('brawl_flawless'), ('brawl_specials'),
       ('brawl_golds'), ('brawl_best_combo');

-- how: one plain sentence a pupil can follow. tier: 1 easy, 2 medium, 3 hard.
insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('brawl-first-bout', 'brawl', 'First Bout', '🥊', 'brawl_wins', 1, 1, 'Win your first fight.', 1),
  ('brawl-collector', 'brawl', 'Bolt Collector', '🔩', 'brawl_bolts_total', 2000, 2, 'Collect 2,000 bolts.', 1),
  ('brawl-yard-boss', 'brawl', 'Yard Boss', '🏭', 'brawl_champions', 1, 3, 'Beat Boiler Bob.', 2),
  ('brawl-city-star', 'brawl', 'City Star', '🌃', 'brawl_champions', 2, 4, 'Beat the Volt Queen.', 2),
  ('brawl-tower-legend', 'brawl', 'Tower Legend', '🗼', 'brawl_champions', 3, 5, 'Beat Mega Bolt.', 3),
  ('brawl-super-brain', 'brawl', 'Super Brain', '🧠', 'brawl_supers', 25, 6, 'Land 25 Supers.', 1),
  ('brawl-flawless', 'brawl', 'Flawless', '🛡️', 'brawl_flawless', 1, 7, 'Win a round without losing any power.', 2),
  ('brawl-toolkit', 'brawl', 'Full Toolkit', '🧰', 'brawl_specials', 3, 8, 'Own all three specials.', 2),
  ('brawl-gold-gloves', 'brawl', 'Gold Gloves', '🏅', 'brawl_golds', 12, 9, 'Win a gold medal on all 12 rivals.', 3),
  ('brawl-combo', 'brawl', 'Combo Crafter', '💥', 'brawl_best_combo', 5, 10, 'Land a 5-hit combo.', 2);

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

-- Unlimited today: Bolt Brawlers joins the games the teacher can lift (on that day the next rival opens straight away). The
-- newest list ends 'iron', 'falcon' (20261217151112_falcon.sql); only the one 'falcon' is matched, so a game added after it stays.
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'''falcon''',
  E'''falcon'', ''brawl'''
]]);

-- The Progress tab's "Other games" column: rivals beaten. The newest body ends with the falcon block (20261217151112_falcon.sql).
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.falcon_saves f join students s on s.id = f.player\n',
  E'        from public.falcon_saves f join students s on s.id = f.player\n'
  || E'      union all\n'
  || E'      select b.player, ''brawl'',\n'
  || E'             (select count(*) from jsonb_each(case when jsonb_typeof(b.progress -> ''rivals'') = ''object'' then b.progress -> ''rivals'' else ''{}''::jsonb end) w(id, rec)\n'
  || E'              where coalesce((w.rec ->> ''wins'')::int, 0) > 0)::integer,\n'
  || E'             coalesce((select max(r.started_at) from public.brawl_runs r where r.player = b.player), b.updated_at)\n'
  || E'        from public.brawl_saves b join students s on s.id = b.player\n'
]]);

-- Century Chests can give a Bonus Turns Day in Bolt Brawlers too (mirrors UNLIMITED_GAMES; shared/century/choices.test.ts checks).
-- The newest list ends 'falcon' (20261217151112_falcon.sql).
-- Century Club chest Bonus Turns games: the newest body (20261217151112_falcon.sql) plus Bolt Brawlers, made whole so
-- shared/century/choices.test.ts can read the list from the newest migration that makes it.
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
    'brawl'
  ]::text[]
$$;
revoke execute on function public.century_turns_games() from public, anon, authenticated;

-- Site Pulse: every finished fight counts from brawl_runs, and Bolt Brawlers' scored_games rows (the day's first point fights)
-- are left out so a fight isn't counted twice. The newest body is 20261217161020_falcon_pulse.sql.
select pg_temp.edit_function('public.pulse_plays(integer)', array[
  array[
    E'''neonjump'', ''falcon'')',
    E'''neonjump'', ''falcon'', ''brawl'')'
  ],
  array[
    E'    union all select ''falcon'', r.player, r.finished_at from public.falcon_runs r where r.finished_at is not null\n',
    E'    union all select ''falcon'', r.player, r.finished_at from public.falcon_runs r where r.finished_at is not null\n'
    || E'    union all select ''brawl'', r.player, r.finished_at from public.brawl_runs r where r.finished_at is not null\n'
  ]
]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil (copy of teacher_falcon_student): their progress, when they last played and how many fights
-- they have finished; or null if they haven't played. Refused (42501) unless the caller is a teacher of the pupil.
-- ---------------------------------------------------------------------------

create function public.teacher_brawl_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('progress', t.progress, 'lastPlayed', t.updated_at,
                                    'runs', (select count(*) from public.brawl_runs r where r.player = student and r.finished_at is not null))
          from public.brawl_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Trophies (Falcon Flight's pattern, 20261217151112): a small watcher on brawl_saves, so the server function's save doesn't
-- change. It acts only when the feat comes true in that save (not already true before it). A trophy that fails never stops a
-- save. Never for maths.
--   bolt-brawlers-belt  Bolt Brawlers Belt: beat Mega Bolt (rival 12 won)
--   golden-gloves       Golden Gloves: a gold medal on all 12 rivals
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('bolt-brawlers-belt', 'brawl', 'Bolt Brawlers Belt', 'Beat Mega Bolt, rival 12 in Bolt Brawlers.', 'trophy', 'once', null, 387),
  ('golden-gloves', 'brawl', 'Golden Gloves', 'Win a gold medal on all 12 rivals in Bolt Brawlers.', 'trophy', 'once', null, 388);

create function public.brawl_save_trophies()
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
  -- Bolt Brawlers Belt: Mega Bolt beaten.
  if coalesce((new.progress -> 'rivals' -> '12' ->> 'wins')::int, 0) > 0
     and coalesce((old_p -> 'rivals' -> '12' ->> 'wins')::int, 0) = 0 then
    perform public.award_trophy(new.player, 'bolt-brawlers-belt', '{}'::jsonb);
  end if;
  -- Golden Gloves: a gold on all 12 rivals.
  select count(*) into now_golds from jsonb_each(case when jsonb_typeof(new.progress -> 'rivals') = 'object' then new.progress -> 'rivals' else '{}'::jsonb end) w(id, v)
  where w.id ~ '^([1-9]|1[0-2])$' and w.v ->> 'medal' = 'gold';
  if now_golds >= 12 then
    select count(*) into was_golds from jsonb_each(case when jsonb_typeof(old_p -> 'rivals') = 'object' then old_p -> 'rivals' else '{}'::jsonb end) w(id, v)
    where w.id ~ '^([1-9]|1[0-2])$' and w.v ->> 'medal' = 'gold';
    if was_golds < 12 then
      perform public.award_trophy(new.player, 'golden-gloves', '{}'::jsonb);
    end if;
  end if;
  return null;
exception when others then
  raise warning 'a Bolt Brawlers trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of progress on public.brawl_saves
for each row
execute function public.brawl_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.brawl_load(uuid), public.brawl_runs_today(uuid, date),
  public.brawl_start(uuid, text, text, boolean, boolean, boolean, jsonb, jsonb), public.brawl_run(uuid, text),
  public.brawl_claim(uuid, text, integer, boolean),
  public.brawl_finish(uuid, text, integer, jsonb, text, text, text, integer, integer, integer, integer, integer, integer, integer),
  public.brawl_save_progress(uuid, integer, jsonb), public.teacher_set_brawl(boolean, text, boolean, uuid),
  public.teacher_brawl_student(uuid), public.brawl_save_trophies(),
  public.brawl_counts(uuid), public.brawl_point_rules(), public.brawl_players_list(), public.brawl_last_played(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_brawl(boolean, text, boolean, uuid), public.teacher_brawl_student(uuid) to authenticated;
grant execute on function
  public.brawl_load(uuid), public.brawl_runs_today(uuid, date),
  public.brawl_start(uuid, text, text, boolean, boolean, boolean, jsonb, jsonb), public.brawl_run(uuid, text),
  public.brawl_claim(uuid, text, integer, boolean),
  public.brawl_finish(uuid, text, integer, jsonb, text, text, text, integer, integer, integer, integer, integer, integer, integer),
  public.brawl_save_progress(uuid, integer, jsonb)
to service_role;

-- Class quests (James, 17 Dec 2026: every new maths game). Same pattern as 20261217234604_falcon_iron_more_quests.sql:
-- brawl-daily finish 2 fights on 5 of 7 days, brawl-total finish 8 fights in the week (10 fights a day). Any result counts,
-- replays count; never wins or right answers. A watcher error never loses a save.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('brawl-daily', 'brawl_enabled', 282, 'days', 'brawl_finishes', 2),
  ('brawl-total', 'brawl_enabled', 283, 'total', 'brawl_finishes', 8);

create function public.brawl_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'brawl_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Bolt Brawlers quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.brawl_runs
for each row execute function public.brawl_quest_tally();
revoke execute on function public.brawl_quest_tally() from public, anon, authenticated;
