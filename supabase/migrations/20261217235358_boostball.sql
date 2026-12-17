-- Boost Ball (the rocket-car football game; id boostball): the server side and the hub (docs/BOOSTBALL-PLAN.md sections 3 and 5).
-- Built the same way as Falcon Flight (20261217151112_falcon.sql).
--
-- Boost Ball is its own thing: two tables and its own functions, so no other game reads or changes them.
--
-- 1. boostball_saves: one row a pupil. Their progress as shared/boostball/progress.ts keeps it (cup and round, cups won, matches,
--    wins, goals, coins, the Garage). Saved only by the `boostball` server function, and only if its version still matches.
-- 2. boostball_matches: one row a match started. Its seed, kind (league or quick), cup and round, team size, the computer players'
--    skill, and the 24 questions as the server made them (way A: pupils never see the answers); the answers marked so far (each
--    once); once finished, the score the browser reported (checked by the server) and the coins. A seed is used once per pupil
--    and a match finishes once. Matches over 60 days old go.
-- 3. The switch (per class): app_settings.boostball_enabled (on to start) and teacher_set_boostball(). There is no maths switch:
--    maths is always on in this game.
-- 4. The hub: hub_games hooks, achievements and points from the function (add_game_points). Not a season game: New Season
--    keeps the cups and the Garage.
-- 5. Three shared functions get one more game each (two by exact edit of their newest body, so nothing another game added is
--    undone; if the text is not found exactly once, nothing changes; the Century list is written out whole): teacher_set_unlimited_today, century_turns_games and
--    teacher_progress_other_games. settings_of returns whole app_settings rows, so the new column comes with it.
--
-- Pupils can't read or change any of it directly; the server function does everything. Maths records come from
-- space_maths_context and answers are saved with record_fact_answers (recordMathsAnswers).
-- Depends on 20261017001100_gem_keep.sql (gem_keep_check_player), 20261020000100_game_hooks.sql,
-- 20261018002400_classes_and_warp.sql (settings) and 20261217151112_falcon.sql (the newest edits of the shared functions).

create table public.boostball_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  progress jsonb not null check (jsonb_typeof(progress) = 'object'),
  version integer not null default 1 check (version >= 1),
  updated_at timestamptz not null default now()
);

create table public.boostball_matches (
  id bigint generated always as identity primary key,
  player uuid not null references public.profiles (id) on delete cascade,
  seed text not null check (seed ~ '^[0-9]{6,18}$'),
  day date not null default (now() at time zone 'Pacific/Auckland')::date,
  kind text not null check (kind in ('league', 'quick')),
  cup integer not null default 0 check (cup between 0 and 4),
  round integer not null default 0 check (round between 0 and 2),
  size integer not null check (size between 1 and 3),
  skill double precision not null check (skill >= 0 and skill <= 1),
  questions jsonb not null default '[]'::jsonb check (jsonb_typeof(questions) = 'array'),
  marks jsonb not null default '{}'::jsonb check (jsonb_typeof(marks) = 'object'),
  open boolean not null default true,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  finished_day date,
  goals_for integer check (goals_for is null or (goals_for >= 0 and goals_for <= 30)),
  goals_against integer check (goals_against is null or (goals_against >= 0 and goals_against <= 30)),
  result text check (result is null or result in ('win', 'draw', 'loss')),
  right_count integer check (right_count is null or right_count >= 0),
  coins integer check (coins is null or coins >= 0)
);
create unique index boostball_matches_seed on public.boostball_matches (player, seed);
create index boostball_matches_by_player on public.boostball_matches (player, started_at);

alter table public.boostball_saves enable row level security;
alter table public.boostball_matches enable row level security;
revoke all on public.boostball_saves, public.boostball_matches from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- The pupil's progress and version, or null if they've never played.
create function public.boostball_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('progress', t.progress, 'version', t.version)
          from public.boostball_saves t where t.player = boostball_load.player);
end;
$$;

-- Matches the pupil started and finished on an NZ day.
create function public.boostball_matches_today(player uuid, day date)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'started', (select count(*) from public.boostball_matches m where m.player = boostball_matches_today.player and m.day = boostball_matches_today.day),
    'finished', (select count(*) from public.boostball_matches m where m.player = boostball_matches_today.player and m.finished_day = boostball_matches_today.day))
$$;

-- Keeps a new match and closes any other open one. False if the pupil has used this seed before.
create function public.boostball_start(
  player uuid, seed text, day date, kind text, cup integer, round integer, size integer, skill double precision, questions jsonb
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(questions) is distinct from 'array' or day is null or kind is null or kind not in ('league', 'quick')
     or cup is null or cup < 0 or cup > 4 or round is null or round < 0 or round > 2
     or size is null or size < 1 or size > 3 or skill is null or skill < 0 or skill > 1 then
    raise exception 'That match is not right.' using errcode = '22023';
  end if;
  if exists (select 1 from public.boostball_matches m where m.player = boostball_start.player and m.seed = boostball_start.seed) then
    return false;
  end if;
  update public.boostball_matches m set open = false where m.player = boostball_start.player and m.open;
  delete from public.boostball_matches m
  where m.player = boostball_start.player and not m.open and m.started_at < now() - interval '60 days';
  insert into public.boostball_matches (player, seed, day, kind, cup, round, size, skill, questions)
  values (player, seed, day, kind, cup, round, size, skill, questions);
  return true;
end;
$$;

-- One of the pupil's matches by its seed (with the questions and answers: the server function only), or null if it isn't theirs.
create function public.boostball_match(player uuid, seed text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('kind', m.kind, 'cup', m.cup, 'round', m.round, 'size', m.size, 'skill', m.skill,
                            'questions', m.questions, 'marks', m.marks, 'open', m.open,
                            'startedAt', floor(extract(epoch from m.started_at) * 1000))
  from public.boostball_matches m where m.player = boostball_match.player and m.seed = boostball_match.seed
$$;

-- Marks one answer of an open match, once. False if that slot was already marked or the match has finished.
create function public.boostball_claim(player uuid, seed text, slot integer, right_answer boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if slot is null or slot < 0 or slot > 30 or right_answer is null then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.boostball_matches m
  set marks = m.marks || jsonb_build_object(slot::text, right_answer)
  where m.player = boostball_claim.player and m.seed = boostball_claim.seed and m.open and not (m.marks ? slot::text);
  return found;
end;
$$;

-- Finishes an open match with the checked score and saves the pupil's new progress, together. False if the match had already
-- finished or the version moved on (a save sent twice counts once). Version 0 means the pupil has no save yet.
create function public.boostball_finish(
  player uuid, seed text, version integer, progress jsonb, goals_for integer, goals_against integer, result text,
  right_count integer, coins integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if jsonb_typeof(progress) is distinct from 'object' or goals_for is null or goals_for < 0 or goals_for > 30
     or goals_against is null or goals_against < 0 or goals_against > 30 or result is null or result not in ('win', 'draw', 'loss')
     or right_count is null or right_count < 0 or coins is null or coins < 0 or version is null or version < 0 then
    raise exception 'That match is not right.' using errcode = '22023';
  end if;
  perform 1 from public.boostball_matches m where m.player = boostball_finish.player and m.seed = boostball_finish.seed and m.open for update;
  if not found then
    return false;
  end if;
  if version = 0 then
    insert into public.boostball_saves (player, progress) values (player, progress)
    on conflict on constraint boostball_saves_pkey do nothing;
  else
    update public.boostball_saves t
    set progress = boostball_finish.progress, version = t.version + 1, updated_at = now()
    where t.player = boostball_finish.player and t.version = boostball_finish.version;
  end if;
  if not found then
    return false;
  end if;
  update public.boostball_matches m
  set open = false, finished_at = now(), finished_day = (now() at time zone 'Pacific/Auckland')::date,
      goals_for = boostball_finish.goals_for, goals_against = boostball_finish.goals_against, result = boostball_finish.result,
      right_count = boostball_finish.right_count, coins = boostball_finish.coins
  where m.player = boostball_finish.player and m.seed = boostball_finish.seed;
  return true;
end;
$$;

-- Closes an open match without a result (it stays counted as a match started today). False if it wasn't open.
create function public.boostball_quit(player uuid, seed text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.boostball_matches m set open = false
  where m.player = boostball_quit.player and m.seed = boostball_quit.seed and m.open;
  return found;
end;
$$;

-- Saves the pupil's progress after a Garage buy, fit, Garage question or the guide (the server function checks it). False if the
-- version moved on. Version 0 means the pupil has no save yet.
create function public.boostball_save_progress(player uuid, version integer, progress jsonb)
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
    insert into public.boostball_saves (player, progress) values (player, progress)
    on conflict on constraint boostball_saves_pkey do nothing;
  else
    update public.boostball_saves t
    set progress = boostball_save_progress.progress, version = t.version + 1, updated_at = now()
    where t.player = boostball_save_progress.player and t.version = boostball_save_progress.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column boostball_enabled boolean not null default true;

create function public.teacher_set_boostball(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Boost Ball setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s
  set boostball_enabled = teacher_set_boostball.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- All read from boostball_saves.progress: matches finished, goals scored, matches with 3 or more goals, cups won (0 to 4) and
-- cars owned (the four cars of the Garage, shared/boostball/config.ts GARAGE).
create function public.boostball_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'boostball_matches', coalesce((select (t.progress ->> 'matches')::int from public.boostball_saves t where t.player = who), 0),
    'boostball_goals', coalesce((select (t.progress ->> 'goals')::int from public.boostball_saves t where t.player = who), 0),
    'boostball_hattricks', coalesce((select (t.progress ->> 'hattricks')::int from public.boostball_saves t where t.player = who), 0),
    'boostball_cups', coalesce((select (t.progress ->> 'cupsWon')::int from public.boostball_saves t where t.player = who), 0),
    'boostball_cars', coalesce((select count(*) from public.boostball_saves t,
                                jsonb_array_elements_text(case when jsonb_typeof(t.progress -> 'owned') = 'array' then t.progress -> 'owned' else '[]'::jsonb end) o(id)
                                where t.player = who and o.id in ('hatch', 'sports', 'suv', 'offroad')), 0))
$$;

-- The lines on How points work (shared/boostball/config.ts POINTS and POINT_MATCHES_A_DAY).
create function public.boostball_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a match: 3 points.',
    'Win a match: 2 more.',
    'Win a cup: 5 more.',
    'Only your first 8 matches each day earn points. Right answers earn no points.'))
$$;

create function public.boostball_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.boostball_saves t
$$;

create function public.boostball_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(m.started_at) from public.boostball_matches m where m.player = boostball_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('boostball', 'boostball_enabled', 'public.boostball_counts(uuid)', 'public.boostball_point_rules()',
  'public.boostball_players_list()', null, 'public.boostball_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('boostball_matches'), ('boostball_goals'), ('boostball_hattricks'), ('boostball_cups'), ('boostball_cars');

-- how: one plain sentence a pupil can follow. tier: 1 easy, 2 medium, 3 hard.
insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('boostball-first-kickoff', 'boostball', 'First Kickoff', '⚽', 'boostball_matches', 1, 1, 'Finish a Boost Ball match.', 1),
  ('boostball-first-goal', 'boostball', 'First Goal', '🥅', 'boostball_goals', 1, 2, 'Score a goal in Boost Ball.', 1),
  ('boostball-hat-trick', 'boostball', 'Hat-trick', '🎩', 'boostball_hattricks', 1, 3, 'Score 3 goals in one Boost Ball match.', 2),
  ('boostball-rookie-cup', 'boostball', 'Rookie Cup', '🥉', 'boostball_cups', 1, 4, 'Win the Rookie Cup.', 1),
  ('boostball-town-cup', 'boostball', 'Town Cup', '🥈', 'boostball_cups', 2, 5, 'Win the Town Cup.', 2),
  ('boostball-city-cup', 'boostball', 'City Cup', '🥇', 'boostball_cups', 3, 6, 'Win the City Cup.', 2),
  ('boostball-champions-cup', 'boostball', 'Champions Cup', '🏆', 'boostball_cups', 4, 7, 'Win the Champions Cup.', 3),
  ('boostball-goal-machine', 'boostball', 'Goal Machine', '🚀', 'boostball_goals', 50, 8, 'Score 50 goals in Boost Ball.', 2),
  ('boostball-garage-star', 'boostball', 'Garage Star', '🚗', 'boostball_cars', 3, 9, 'Own 3 cars in the Boost Ball Garage.', 2);

-- ---------------------------------------------------------------------------
-- Shared functions: one more game each, by exact edit of the newest body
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

-- Unlimited today: Boost Ball joins the games the teacher can lift (on that day the 8 matches a day no longer stop play). The
-- newest list ends 'neonjump', 'iron', 'falcon' (20261217151112_falcon.sql).
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'''neonjump'', ''iron'', ''falcon''',
  E'''neonjump'', ''iron'', ''falcon'', ''boostball'''
]]);

-- The Century Chests' Bonus Turns Day list (mirrors UNLIMITED_GAMES; shared/century/choices.test.ts reads the newest copy of this
-- function, so the whole list is written out, as the newest one (20261217151112_falcon.sql) plus Boost Ball).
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
    'boostball'
  ]::text[]
$$;

-- The Progress tab's "Other games" column: cups won. The newest body ends with the falcon block (20261217151112_falcon.sql).
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.falcon_saves f join students s on s.id = f.player\n',
  E'        from public.falcon_saves f join students s on s.id = f.player\n'
  || E'      union all\n'
  || E'      select b.player, ''boostball'',\n'
  || E'             coalesce((b.progress ->> ''cupsWon'')::int, 0)::integer,\n'
  || E'             coalesce((select max(m.started_at) from public.boostball_matches m where m.player = b.player), b.updated_at)\n'
  || E'        from public.boostball_saves b join students s on s.id = b.player\n'
]]);

-- ---------------------------------------------------------------------------
-- Trophies (Falcon Flight's pattern, 20261217151112): a small watcher on boostball_saves, so the server function's save doesn't
-- change. It acts only when the feat comes true in that save (not already true before it). A trophy that fails never stops a
-- save. Never for maths.
--   boostball-champions  Champions Cup: win all four cups (cupsWon reaches 4)
--   boostball-golden-boot  Golden Boot: score 100 goals
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('boostball-champions', 'boostball', 'Champions Cup', 'Win all four cups in Boost Ball.', 'trophy', 'once', null, 387),
  ('boostball-golden-boot', 'boostball', 'Golden Boot', 'Score 100 goals in Boost Ball.', 'trophy', 'once', null, 388);

create function public.boostball_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce((new.progress ->> 'cupsWon')::int, 0) >= 4
     and (tg_op = 'INSERT' or coalesce((old.progress ->> 'cupsWon')::int, 0) < 4) then
    perform public.award_trophy(new.player, 'boostball-champions', '{}'::jsonb);
  end if;
  if coalesce((new.progress ->> 'goals')::int, 0) >= 100
     and (tg_op = 'INSERT' or coalesce((old.progress ->> 'goals')::int, 0) < 100) then
    perform public.award_trophy(new.player, 'boostball-golden-boot', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Boost Ball trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of progress on public.boostball_saves
for each row
execute function public.boostball_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function public.century_turns_games() from public, anon, authenticated;

revoke execute on function
  public.boostball_load(uuid), public.boostball_matches_today(uuid, date),
  public.boostball_start(uuid, text, date, text, integer, integer, integer, double precision, jsonb), public.boostball_match(uuid, text),
  public.boostball_claim(uuid, text, integer, boolean),
  public.boostball_finish(uuid, text, integer, jsonb, integer, integer, text, integer, integer),
  public.boostball_quit(uuid, text), public.boostball_save_progress(uuid, integer, jsonb), public.teacher_set_boostball(boolean, uuid),
  public.boostball_save_trophies(),
  public.boostball_counts(uuid), public.boostball_point_rules(), public.boostball_players_list(), public.boostball_last_played(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_boostball(boolean, uuid) to authenticated;
grant execute on function
  public.boostball_load(uuid), public.boostball_matches_today(uuid, date),
  public.boostball_start(uuid, text, date, text, integer, integer, integer, double precision, jsonb), public.boostball_match(uuid, text),
  public.boostball_claim(uuid, text, integer, boolean),
  public.boostball_finish(uuid, text, integer, jsonb, integer, integer, text, integer, integer),
  public.boostball_quit(uuid, text), public.boostball_save_progress(uuid, integer, jsonb)
to service_role;

-- Site Pulse (pulse_plays): every finished match from boostball_matches, and Boost Ball's scored_games rows left out (only the
-- day's first point matches write one). By exact edit, so other games' edits to the same body are kept.
select pg_temp.edit_function('public.pulse_plays(integer)', array[
  array[
    E'    where s.game not in (',
    E'    where s.game <> ''boostball'' and s.game not in ('
  ],
  array[
    E'    union all select ''marble'', r.player, r.created_at from public.marble_runs r\n',
    E'    union all select ''marble'', r.player, r.created_at from public.marble_runs r\n'
    || E'    union all select ''boostball'', m.player, m.finished_at from public.boostball_matches m where m.finished_at is not null\n'
  ]
]);

-- ---------------------------------------------------------------------------
-- Class quests (James, 17 Dec 2026 NZ: every new maths game; the pattern of 20261217234604_falcon_iron_more_quests.sql).
-- They reward playing, never winning or right answers: any finished match counts (8 a day).
--   boostball-daily  "Daily Kickoff"  finish 2 matches on 5 of 7 days
--   boostball-total  "Boost Week"     finish 8 matches in the week
-- ---------------------------------------------------------------------------
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('boostball-daily', 'boostball_enabled', 260, 'days', 'boostball_finishes', 2),
  ('boostball-total', 'boostball_enabled', 261, 'total', 'boostball_finishes', 8);

-- boostball_finish closes a match with a result; a match left or quit has no finish time and doesn't count.
create function public.boostball_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'boostball_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Boost Ball quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.boostball_matches
for each row execute function public.boostball_quest_tally();
revoke execute on function public.boostball_quest_tally() from public, anon, authenticated;
