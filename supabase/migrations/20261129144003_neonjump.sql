-- Neon Jump (the neon platformer; id neonjump): the server side and the hub (docs/NEONJUMP-PLAN.md, section 7;
-- docs/plans/neonjump/CONTRACT.md). Built the same way as Toon Flap (20261111000100_toonflap.sql).
--
-- Neon Jump is its own thing: two tables and its own functions, so no other game reads or changes them.
--
-- 1. neonjump_saves: one row a pupil. Their progress as shared/neonjump/collection.ts keeps it (levels finished, medals, best
--    times, chips, gears, bits, Workshop items, what they wear, stomps, clean finishes, first-finish days). Saved only by the
--    `neonjump` server function, and only if its version still matches.
-- 2. neonjump_runs: one row a run started. Its seed, level, Gentle mode and maths, and the questions as the server made them
--    (way A: pupils never see the answers), with the door labels; the answers marked so far (each once); once finished, the
--    inputs, the time the server worked out by replaying them, the medal and what it earned. A seed is used once per pupil
--    and a run finishes once. Runs over 60 days old go.
-- 3. The switches (per class): app_settings.neonjump_enabled (on to start, like Potion Shop; the code switch holds the game back),
--    neonjump_maths ('off', 'choose' or 'on'; 'on' to start), and teacher_set_neonjump().
-- 4. The hub: hub_games hooks, achievements and points from the function (add_game_points). Not a season game: New Season
--    keeps levels, medals and Workshop items.
-- 5. Two shared functions get one more line each, by exact edit of their newest body (so nothing another game added is
--    undone; if the text is not found exactly once, nothing changes): teacher_set_unlimited_today (one more game) and
--    teacher_progress_other_games (one more block). settings_of returns whole app_settings rows, so the new columns come
--    with it.
--
-- Pupils can't read or change any of it directly; the server function does everything. Maths records come from
-- space_maths_context and answers are saved with record_fact_answers (recordMathsAnswers).
-- Depends on 20261017001100_gem_keep.sql (gem_keep_check_player), 20261020000100_game_hooks.sql and
-- 20261018002400_classes_and_warp.sql (settings).

create table public.neonjump_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  progress jsonb not null check (jsonb_typeof(progress) = 'object'),
  version integer not null default 1 check (version >= 1),
  updated_at timestamptz not null default now()
);

create table public.neonjump_runs (
  id bigint generated always as identity primary key,
  player uuid not null references public.profiles (id) on delete cascade,
  seed text not null check (seed ~ '^[0-9]{6,18}$'),
  level text not null check (level ~ '^[a-z0-9]{1,20}$'),
  gentle boolean not null default false,
  maths boolean not null default true,
  questions jsonb not null default '[]'::jsonb check (jsonb_typeof(questions) = 'array'),
  labels jsonb not null default '[]'::jsonb check (jsonb_typeof(labels) = 'array'),
  marks jsonb not null default '{}'::jsonb check (jsonb_typeof(marks) = 'object'),
  open boolean not null default true,
  started_at timestamptz not null default now(),
  started_day date not null default (now() at time zone 'Pacific/Auckland')::date,
  finished_at timestamptz,
  finished_day date,
  inputs text check (inputs is null or length(inputs) <= 100000),
  seconds numeric check (seconds is null or seconds >= 0),
  medal text check (medal is null or medal in ('gold', 'silver', 'bronze')),
  bumps integer check (bumps is null or bumps >= 0),
  stations_right integer check (stations_right is null or stations_right >= 0),
  doors_right integer check (doors_right is null or doors_right >= 0),
  bits integer check (bits is null or bits >= 0),
  chips integer check (chips is null or chips between 0 and 3),
  gear boolean
);
create unique index neonjump_runs_seed on public.neonjump_runs (player, seed);
create index neonjump_runs_by_player on public.neonjump_runs (player, started_at);

alter table public.neonjump_saves enable row level security;
alter table public.neonjump_runs enable row level security;
revoke all on public.neonjump_saves, public.neonjump_runs from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- The pupil's progress and version, or null if they've never played.
create function public.neonjump_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('progress', t.progress, 'version', t.version)
          from public.neonjump_saves t where t.player = neonjump_load.player);
end;
$$;

-- Runs the pupil started, finished and won (finished) on an NZ day.
create function public.neonjump_runs_today(player uuid, day date)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'started', (select count(*) from public.neonjump_runs r where r.player = neonjump_runs_today.player and r.started_day = day),
    'finished', (select count(*) from public.neonjump_runs r where r.player = neonjump_runs_today.player and r.finished_day = day),
    'wins', (select count(*) from public.neonjump_runs r where r.player = neonjump_runs_today.player and r.finished_day = day))
$$;

-- Keeps a new run and closes any other open one. False if the pupil has used this seed before.
create function public.neonjump_start(player uuid, seed text, level text, gentle boolean, maths boolean, questions jsonb, labels jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(questions) is distinct from 'array' or jsonb_typeof(labels) is distinct from 'array'
     or gentle is null or maths is null then
    raise exception 'That run is not right.' using errcode = '22023';
  end if;
  if exists (select 1 from public.neonjump_runs r where r.player = neonjump_start.player and r.seed = neonjump_start.seed) then
    return false;
  end if;
  update public.neonjump_runs r set open = false where r.player = neonjump_start.player and r.open;
  delete from public.neonjump_runs r
  where r.player = neonjump_start.player and not r.open and r.started_at < now() - interval '60 days';
  insert into public.neonjump_runs (player, seed, level, gentle, maths, questions, labels)
  values (player, seed, level, gentle, maths, questions, labels);
  return true;
end;
$$;

-- One of the pupil's runs by its seed (with the questions and answers: the server function only), or null if it isn't theirs.
create function public.neonjump_run(player uuid, seed text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('level', r.level, 'gentle', r.gentle, 'maths', r.maths, 'questions', r.questions,
                            'labels', r.labels, 'marks', r.marks, 'open', r.open,
                            'startedAt', floor(extract(epoch from r.started_at) * 1000))
  from public.neonjump_runs r where r.player = neonjump_run.player and r.seed = neonjump_run.seed
$$;

-- Marks one answer (a station or boss slot) of an open run, once. False if that slot was already marked or the run has finished.
create function public.neonjump_claim(player uuid, seed text, slot integer, right_answer boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if slot is null or slot < 0 or slot > 40 or right_answer is null then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.neonjump_runs r
  set marks = r.marks || jsonb_build_object(slot::text, right_answer)
  where r.player = neonjump_claim.player and r.seed = neonjump_claim.seed and r.open and not (r.marks ? slot::text);
  return found;
end;
$$;

-- Finishes an open run with the server's replay of it and saves the pupil's new progress, together. False if the run had
-- already finished or the version moved on (a save sent twice counts once). Version 0 means the pupil has no save yet.
create function public.neonjump_finish(
  player uuid, seed text, version integer, progress jsonb, inputs text, seconds numeric, medal text, bumps integer,
  stations_right integer, doors_right integer, bits integer, chips integer, gear boolean
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if jsonb_typeof(progress) is distinct from 'object' or inputs is null or seconds is null or seconds < 0
     or medal not in ('gold', 'silver', 'bronze') or bumps is null or bumps < 0 or stations_right is null or stations_right < 0
     or doors_right is null or doors_right < 0 or bits is null or bits < 0 or chips is null or chips < 0 or chips > 3
     or gear is null or version is null or version < 0 then
    raise exception 'That run is not right.' using errcode = '22023';
  end if;
  perform 1 from public.neonjump_runs r where r.player = neonjump_finish.player and r.seed = neonjump_finish.seed and r.open for update;
  if not found then
    return false;
  end if;
  if version = 0 then
    insert into public.neonjump_saves (player, progress) values (player, progress)
    on conflict on constraint neonjump_saves_pkey do nothing;
  else
    update public.neonjump_saves t
    set progress = neonjump_finish.progress, version = t.version + 1, updated_at = now()
    where t.player = neonjump_finish.player and t.version = neonjump_finish.version;
  end if;
  if not found then
    return false;
  end if;
  update public.neonjump_runs r
  set open = false, finished_at = now(), finished_day = (now() at time zone 'Pacific/Auckland')::date,
      inputs = neonjump_finish.inputs, seconds = neonjump_finish.seconds, medal = neonjump_finish.medal,
      bumps = neonjump_finish.bumps, stations_right = neonjump_finish.stations_right, doors_right = neonjump_finish.doors_right,
      bits = neonjump_finish.bits, chips = neonjump_finish.chips, gear = neonjump_finish.gear
  where r.player = neonjump_finish.player and r.seed = neonjump_finish.seed;
  return true;
end;
$$;

-- Saves the pupil's progress after a Workshop buy or wear (the server function checks it). False if the version moved on.
-- Version 0 means the pupil has no save yet.
create function public.neonjump_save_workshop(player uuid, version integer, progress jsonb)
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
    insert into public.neonjump_saves (player, progress) values (player, progress)
    on conflict on constraint neonjump_saves_pkey do nothing;
  else
    update public.neonjump_saves t
    set progress = neonjump_save_workshop.progress, version = t.version + 1, updated_at = now()
    where t.player = neonjump_save_workshop.player and t.version = neonjump_save_workshop.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switches
-- ---------------------------------------------------------------------------

alter table public.app_settings add column neonjump_enabled boolean not null default true;
alter table public.app_settings add column neonjump_maths text not null default 'on' check (neonjump_maths in ('off', 'choose', 'on'));

-- Either setting (a null one is left as it is).
create function public.teacher_set_neonjump(enabled boolean default null, maths text default null, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if (enabled is null and maths is null) or (maths is not null and maths not in ('off', 'choose', 'on')) then
    raise exception 'Unknown Neon Jump setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s
  set neonjump_enabled = coalesce(teacher_set_neonjump.enabled, s.neonjump_enabled),
      neonjump_maths = coalesce(teacher_set_neonjump.maths, s.neonjump_maths)
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Levels finished, drones stomped, the two bosses beaten (levels 5 and 10; level ids are "1" to "10"), data chips and golden
-- gears found, clean finishes, golds, bits banked all-time (progress.bitsTotal), right answer doors (progress.doorsRight; the
-- measure ends maths_right so the boards leave it out), looks owned (progress.owned) and days with a finished level.
create function public.neonjump_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'neonjump_levels', coalesce((select count(*) from public.neonjump_saves t, jsonb_each(t.progress -> 'levels') l(id, v)
                                 where t.player = who and coalesce((l.v ->> 'finishes')::int, 0) > 0), 0),
    'neonjump_stomps', coalesce((select (t.progress ->> 'stomps')::int from public.neonjump_saves t where t.player = who), 0),
    'neonjump_glitch', coalesce((select count(*) from public.neonjump_saves t
                                 where t.player = who and coalesce((t.progress -> 'levels' -> '5' ->> 'finishes')::int, 0) > 0), 0),
    'neonjump_core', coalesce((select count(*) from public.neonjump_saves t
                               where t.player = who and coalesce((t.progress -> 'levels' -> '10' ->> 'finishes')::int, 0) > 0), 0),
    'neonjump_chips', coalesce((select count(*) from public.neonjump_saves t, jsonb_each(t.progress -> 'levels') l(id, v),
                                jsonb_array_elements(case when jsonb_typeof(l.v -> 'chips') = 'array' then l.v -> 'chips' else '[]'::jsonb end) c(got)
                                where t.player = who and c.got = 'true'::jsonb), 0),
    'neonjump_gears', coalesce((select count(*) from public.neonjump_saves t, jsonb_each(t.progress -> 'levels') l(id, v)
                                where t.player = who and l.v -> 'gear' = 'true'::jsonb), 0),
    'neonjump_clean', coalesce((select (t.progress ->> 'clean')::int from public.neonjump_saves t where t.player = who), 0),
    'neonjump_golds', coalesce((select count(*) from public.neonjump_saves t, jsonb_each(t.progress -> 'levels') l(id, v)
                                where t.player = who and l.v ->> 'medal' = 'gold'), 0),
    'neonjump_bits_total', coalesce((select floor((t.progress ->> 'bitsTotal')::numeric)::int from public.neonjump_saves t where t.player = who), 0),
    'neonjump_doors_maths_right', coalesce((select (t.progress ->> 'doorsRight')::int from public.neonjump_saves t where t.player = who), 0),
    'neonjump_owned', coalesce((select jsonb_array_length(t.progress -> 'owned') from public.neonjump_saves t
                                where t.player = who and jsonb_typeof(t.progress -> 'owned') = 'array'), 0),
    'neonjump_days', (select count(distinct r.finished_day) from public.neonjump_runs r where r.player = who and r.finished_day is not null))
$$;

-- The lines on How points work.
create function public.neonjump_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a level: 2 points.',
    'Finish a level for the first time: 5 more.',
    'A new gold medal: 3 more.',
    'Only your first 10 finished levels each day earn points. Right answers earn no points: they take time off.'))
$$;

create function public.neonjump_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.neonjump_saves t
$$;

create function public.neonjump_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(r.started_at) from public.neonjump_runs r where r.player = neonjump_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('neonjump', 'neonjump_enabled', 'public.neonjump_counts(uuid)', 'public.neonjump_point_rules()',
  'public.neonjump_players_list()', null, 'public.neonjump_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('neonjump_levels'), ('neonjump_stomps'), ('neonjump_glitch'), ('neonjump_core'), ('neonjump_chips'),
       ('neonjump_gears'), ('neonjump_clean'), ('neonjump_golds'), ('neonjump_bits_total'), ('neonjump_doors_maths_right'),
       ('neonjump_owned'), ('neonjump_days');

-- how: one plain sentence a pupil can follow. tier: 1 easy, 2 medium, 3 hard.
insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('neonjump-first', 'neonjump', 'Powered Up', '🔋', 'neonjump_levels', 1, 1, 'Finish level 1.', 1),
  ('neonjump-stomp', 'neonjump', 'Bug Squasher', '🐛', 'neonjump_stomps', 25, 2, 'Jump on 25 drones.', 1),
  ('neonjump-clean', 'neonjump', 'Clean Code', '✨', 'neonjump_clean', 1, 3, 'Finish a level with no bumps.', 1),
  ('neonjump-glitch', 'neonjump', 'Glitch Fixer', '👾', 'neonjump_glitch', 1, 4, 'Beat the Glitch King on level 5.', 2),
  ('neonjump-chips15', 'neonjump', 'Chip Hunter', '💾', 'neonjump_chips', 15, 5, 'Find 15 data chips.', 2),
  ('neonjump-gears5', 'neonjump', 'Gear Head', '⚙️', 'neonjump_gears', 5, 6, 'Find 5 golden gears.', 2),
  ('neonjump-core', 'neonjump', 'Core Crusher', '💥', 'neonjump_core', 1, 7, 'Beat Mega Core on level 10.', 3),
  ('neonjump-chips30', 'neonjump', 'Full Memory', '🧠', 'neonjump_chips', 30, 8, 'Find all 30 data chips.', 3),
  ('neonjump-gold10', 'neonjump', 'Gold Circuit', '🏅', 'neonjump_golds', 10, 9, 'Win a gold medal on all 10 levels.', 3),
  ('neonjump-gold5', 'neonjump', 'Speed Runner', '⚡', 'neonjump_golds', 5, 10, 'Win a gold medal on 5 levels.', 2),
  ('neonjump-bits1000', 'neonjump', 'Bit Collector', '🪙', 'neonjump_bits_total', 1000, 11, 'Collect 1,000 bits in all.', 2),
  ('neonjump-doors25', 'neonjump', 'Door Master', '🚪', 'neonjump_doors_maths_right', 25, 12, 'Run through 25 right answer doors.', 2),
  ('neonjump-clean5', 'neonjump', 'Flawless', '💎', 'neonjump_clean', 5, 13, 'Finish 5 levels with no bumps.', 2),
  ('neonjump-looks5', 'neonjump', 'Workshop Fan', '🎨', 'neonjump_owned', 5, 14, 'Get 5 looks from the Workshop.', 1),
  ('neonjump-days10', 'neonjump', 'Daily Runner', '📅', 'neonjump_days', 10, 15, 'Finish a level on 10 different days.', 3);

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

-- Unlimited today: Neon Jump joins the games the teacher can lift (on that day the next level opens straight away).
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'''toonflap''',
  E'''toonflap'', ''neonjump'''
]]);

-- The Progress tab's "Other games" column: levels finished.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.toonflap_progress t join students s on s.id = t.player\n',
  E'        from public.toonflap_progress t join students s on s.id = t.player\n'
  || E'      union all\n'
  || E'      select n.player, ''neonjump'',\n'
  || E'             (select count(*) from jsonb_each(n.progress -> ''levels'') l(id, rec) where coalesce((l.rec ->> ''finishes'')::int, 0) > 0)::integer,\n'
  || E'             coalesce((select max(r.started_at) from public.neonjump_runs r where r.player = n.player), n.updated_at)\n'
  || E'        from public.neonjump_saves n join students s on s.id = n.player\n'
]]);

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.neonjump_load(uuid), public.neonjump_runs_today(uuid, date),
  public.neonjump_start(uuid, text, text, boolean, boolean, jsonb, jsonb), public.neonjump_run(uuid, text),
  public.neonjump_claim(uuid, text, integer, boolean),
  public.neonjump_finish(uuid, text, integer, jsonb, text, numeric, text, integer, integer, integer, integer, integer, boolean),
  public.neonjump_save_workshop(uuid, integer, jsonb), public.teacher_set_neonjump(boolean, text, uuid),
  public.neonjump_counts(uuid), public.neonjump_point_rules(), public.neonjump_players_list(), public.neonjump_last_played(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_neonjump(boolean, text, uuid) to authenticated;
grant execute on function
  public.neonjump_load(uuid), public.neonjump_runs_today(uuid, date),
  public.neonjump_start(uuid, text, text, boolean, boolean, jsonb, jsonb), public.neonjump_run(uuid, text),
  public.neonjump_claim(uuid, text, integer, boolean),
  public.neonjump_finish(uuid, text, integer, jsonb, text, numeric, text, integer, integer, integer, integer, integer, boolean),
  public.neonjump_save_workshop(uuid, integer, jsonb)
to service_role;

-- ---------------------------------------------------------------------------
-- The Neon Jump Trophy: beating Mega Core (level 10). Same pattern as Goblin Storm's Four Storms Star (20261129105435): a small
-- watcher on neonjump_runs, so the server function's save doesn't change; a trophy that fails never stops a save. Never for maths.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('neonjump-core', 'neonjump', 'Neon Jump Trophy', 'Beat Mega Core on level 10 of Neon Jump.', 'trophy', 'once', null, 372);

create function public.neonjump_run_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not new.open and new.finished_at is not null and new.level = '10' and (tg_op = 'INSERT' or old.open) then
    perform public.award_trophy(new.player, 'neonjump-core', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Neon Jump trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_run_saved
after insert or update of open on public.neonjump_runs
for each row
execute function public.neonjump_run_trophies();

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261129114517_potion_bonkers_quests.sql; shared/quests/kinds.ts has the same list):
--   neonjump-daily  finish 2 levels on 5 of 7 days      neonjump-total  finish 10 levels in the week
-- A level counts when neonjump_finish closes a run with a result (replays count); starting a new run closes the old one with
-- no finish time, which doesn't count. Quests reward playing, never right answers.
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('neonjump-daily', 'neonjump_enabled', 190, 'days', 'neonjump_finishes', 2),
  ('neonjump-total', 'neonjump_enabled', 191, 'total', 'neonjump_finishes', 10);

create function public.neonjump_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'neonjump_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Neon Jump quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.neonjump_runs
for each row execute function public.neonjump_quest_tally();

-- ---------------------------------------------------------------------------
-- The Fastest robots board on the Game boards tab (like potion_board, 20261129114126): pupils only, own school
-- (board_pupils), ranked by levels finished, then the total of their best times. Times only, never maths.
-- ---------------------------------------------------------------------------

-- [{ place, name, avatar, levels, seconds, is_me }], the top 10 and the caller.
create function public.neonjump_board(scope text default 'school')
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_school_user();
  return coalesce((
    with pupils as (select * from public.board_pupils(scope)),
    placed as (
      select p.id, p.display_name, p.avatar, t.n as levels, round(t.total, 1) as seconds
      from pupils p
      join public.neonjump_saves s on s.player = p.id
      cross join lateral (
        select count(*)::integer as n, sum((l.v ->> 'best')::numeric) as total
        from jsonb_each(case when jsonb_typeof(s.progress -> 'levels') = 'object' then s.progress -> 'levels' else '{}'::jsonb end) l(id, v)
        where coalesce((l.v ->> 'finishes')::int, 0) > 0 and (l.v ->> 'best') ~ '^[0-9.]+$'
      ) t
      where t.n > 0),
    ranked as (
      select r.*, rank() over (order by r.levels desc, r.seconds asc)::integer as place,
             row_number() over (order by r.levels desc, r.seconds asc, r.display_name)::integer as n
      from placed r)
    select jsonb_agg(jsonb_build_object('place', r.place, 'name', r.display_name, 'avatar', r.avatar, 'levels', r.levels,
                                        'seconds', r.seconds, 'is_me', r.id = auth.uid()) order by r.n)
    from ranked r where r.n <= 10 or r.id = auth.uid()), '[]'::jsonb);
end;
$$;

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil (copy of teacher_toonflap_student, 20261111000200): their progress, when they last played and
-- how many levels they have finished; or null if they haven't played. Refused (42501) unless the caller is a teacher of the pupil.
-- ---------------------------------------------------------------------------

create function public.teacher_neonjump_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('progress', t.progress, 'lastPlayed', t.updated_at,
                                    'runs', (select count(*) from public.neonjump_runs r where r.player = student and r.finished_at is not null))
          from public.neonjump_saves t where t.player = student);
end;
$$;

revoke execute on function public.neonjump_run_trophies(), public.neonjump_quest_tally(), public.neonjump_board(text),
  public.teacher_neonjump_student(uuid)
from public, anon, authenticated;
grant execute on function public.neonjump_board(text), public.teacher_neonjump_student(uuid) to authenticated;


-- Teachers' Pulse tab (game guide step 22a): a Neon Jump go is a finished run in neonjump_runs (points stop after 10 runs a
-- day, so scored_games is not one row per go). Copied from 20261129142114_pulse_new_games.sql with neonjump added.
create or replace function public.pulse_plays(school integer)
returns table (game text, player uuid, at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  with kids as (
    select p.id from public.profiles p where p.school_id = school and p.role = 'student' and not p.hidden
  ),
  plays(game, player, at) as (
    select s.game, s.player, s.finished_at from public.scored_games s
    where s.game not in ('toonflap', 'goblinstorm', 'decree', 'mine', 'starweb', 'circuit', 'gem-keep', 'trader', 'classlive', 'showdown', 'kingdom', 'marble', 'potion', 'neonjump')
    union all select 'marble', r.player, r.created_at from public.marble_runs r
    union all select 'kingdom', r.player, r.created_at from public.kingdom_reigns r
    union all select 'decree', r.player, r.finished_at from public.decree_reigns r where r.finished_at is not null
    union all select 'toonflap', r.player, r.finished_at from public.toonflap_runs r where r.finished_at is not null
    union all select 'neonjump', r.player, r.finished_at from public.neonjump_runs r where r.finished_at is not null
    union all select 'goblinstorm', r.player, r.finished_at from public.goblinstorm_runs r where r.finished_at is not null
    union all select 'circuit', r.player, r.created_at from public.circuit_runs r
    union all select 'mine', r.player, r.created_at from public.mine_runs r
    union all select 'gem-keep', r.player, r.finished_at from public.gem_keep_runs r
    union all select 'starweb', r.player, r.finished_at from public.starweb_skies r where r.finished_at is not null
    union all select 'glyph', r.player, r.started_at from public.glyph_goes r
    union all select 'orderup', r.player, r.started_at from public.orderup_sets r
    union all select 'trader', q.player, min(q.at) from public.question_log q where q.game = 'trader'
      group by q.player, (q.at at time zone 'Pacific/Auckland')::date
    union all select 'potion', q.player, min(q.at) from public.question_log q where q.game = 'potion'
      group by q.player, (q.at at time zone 'Pacific/Auckland')::date
    union all select 'beanstalk', r.player, r.finished_at from public.beanstalk_rounds r where r.finished_at is not null
    union all select 'hop', r.player, r.finished_at from public.hop_rounds r where r.finished_at is not null
    union all select 'pipi', r.player, r.finished_at from public.pipi_rounds r where r.finished_at is not null
    union all select 'korora', r.player, r.finished_at from public.korora_rounds r where r.finished_at is not null
    union all select 'weka', r.player, r.finished_at from public.weka_rounds r where r.finished_at is not null
    union all select 'tui', r.player, r.finished_at from public.tui_rounds r where r.finished_at is not null
    union all select 'robin', r.player, r.finished_at from public.robin_rounds r where r.finished_at is not null
    union all select 'parrot', r.player, r.finished_at from public.parrot_rounds r where r.finished_at is not null
    union all select 'lizard', r.player, r.finished_at from public.lizard_rounds r where r.finished_at is not null
    union all select 'pigeon', r.player, r.finished_at from public.pigeon_rounds r where r.finished_at is not null
    union all select 'swamphen', r.player, r.finished_at from public.swamphen_rounds r where r.finished_at is not null
    union all select case t.kind when 'quick' then 'quick-looks' else 'training' end, t.player, t.finished_at
      from public.training_sessions t where t.finished_at is not null and t.kind in ('quick', 'facts')
    union all select 'classlive', c.player, r.opened_at
      from public.classlive_players c join public.classlive_rooms r on r.id = c.room
    union all select 'showdown', c.player, r.opened_at
      from public.showdown_players c join public.showdown_rooms r on r.id = c.room
  )
  select pl.game, pl.player, pl.at from plays pl join kids k on k.id = pl.player where pl.at is not null
$$;

revoke all on function public.pulse_plays(integer) from public, anon, authenticated;
