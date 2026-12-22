-- Snowball Siege (penguins in snow forts with a 24-battle Siege Road; from grummpy's MIT Snowball Siege, id siege): the server side and
-- the hub. Copied from Toybox Crew (its migration came just before).
--
-- 1. siege_saves: one row a pupil. The game's own save ({ text }: stars, fish, looks, bests: decides nothing that counts)
--    with its version, the tallies the server keeps as it marks answers (super snows, second chances, gold stars, looks and
--    double fish won, maths sets finished, days with one) and goes finished (counted at most one every 30 seconds, and NZ
--    days with one). Only the `siege` server function writes it.
-- 2. siege_visits: one row a maths set (five maths moments). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in siege_saves).
-- 3. The switch (per class): app_settings.siege_enabled (on to start).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set), the
--    Progress tab's "Other games" block, a class quest pair (goes finished), the Golden Snowball Trophy. Not a season game.
-- 5. One new Siege Road battle a NZ day after the first three: the count lives in the game's own save, the server sends
--    today's allowance from settings_of (2 on a Double Turns Day, none on an Unlimited today day), so the game joins the
--    teacher's Unlimited today list and the Century Chest Bonus Turns Day list (mirrors UNLIMITED_GAMES in
--    shared/unlimited.ts).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.siege_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  boost integer not null default 0 check (boost >= 0),
  rescue integer not null default 0 check (rescue >= 0),
  star integer not null default 0 check (star >= 0),
  look integer not null default 0 check (look >= 0),
  double integer not null default 0 check (double >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  finishes integer not null default 0 check (finishes >= 0),
  finish_days integer not null default 0 check (finish_days >= 0),
  last_finish_at timestamptz,
  last_finish_day date,
  updated_at timestamptz not null default now()
);

create table public.siege_visits (
  id bigint generated always as identity primary key,
  player uuid not null references public.profiles (id) on delete cascade,
  seed text not null check (seed ~ '^[0-9]{6,18}$'),
  questions jsonb not null check (jsonb_typeof(questions) = 'array'),
  marks jsonb not null default '{}'::jsonb check (jsonb_typeof(marks) = 'object'),
  open boolean not null default true,
  right_count integer not null default 0 check (right_count >= 0),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  finished_day date
);
create unique index siege_visits_seed on public.siege_visits (player, seed);
create index siege_visits_by_player on public.siege_visits (player, started_at);
create index siege_visits_open on public.siege_visits (player) where open;

alter table public.siege_saves enable row level security;
alter table public.siege_visits enable row level security;
revoke all on public.siege_saves, public.siege_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- What the server function calls (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies } or null if they've never played.
create function public.siege_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('boost', t.boost, 'rescue', t.rescue, 'star', t.star, 'look', t.look, 'double', t.double,
                                                                  'visits', t.visits, 'days', t.days,
                                                                  'finishes', t.finishes, 'finishDays', t.finish_days))
          from public.siege_saves t where t.player = siege_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.siege_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.siege_visits v where v.player = siege_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.siege_start(player uuid, seed text, questions jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(questions) is distinct from 'array' or jsonb_array_length(questions) not between 1 and 20 then
    raise exception 'That visit is not right.' using errcode = '22023';
  end if;
  if exists (select 1 from public.siege_visits v where v.player = siege_start.player and v.seed = siege_start.seed) then
    return false;
  end if;
  update public.siege_visits v set open = false where v.player = siege_start.player and v.open;
  delete from public.siege_visits v
  where v.player = siege_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.siege_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.siege_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v record;
  today date := (now() at time zone 'Pacific/Auckland')::date;
  done boolean;
begin
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('boost', 'rescue', 'star', 'look', 'double') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.siege_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = siege_claim.player and t.seed = siege_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.siege_saves as s (player) values (siege_claim.player) on conflict on constraint siege_saves_pkey do nothing;
  update public.siege_saves s
  set boost = s.boost + case when right_answer and activity = 'boost' then 1 else 0 end,
      rescue = s.rescue + case when right_answer and activity = 'rescue' then 1 else 0 end,
      star = s.star + case when right_answer and activity = 'star' then 1 else 0 end,
      look = s.look + case when right_answer and activity = 'look' then 1 else 0 end,
      double = s.double + case when right_answer and activity = 'double' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = siege_claim.player;

  if done then
    update public.siege_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the game's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by siege_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from siege_load).
create function public.siege_save(player uuid, version integer, stash jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(stash) is distinct from 'object' or version is null or version < 0 or length(stash::text) > 40000 or jsonb_typeof(stash -> 'text') is distinct from 'string' then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.siege_saves (player, stash) values (player, stash)
    on conflict on constraint siege_saves_pkey do nothing;
  else
    update public.siege_saves t
    set stash = siege_save.stash, version = t.version + 1, updated_at = now()
    where t.player = siege_save.player and t.version = siege_save.version;
  end if;
  return found;
end;
$$;

-- Counts a finished go if the last counted one was at least gap_ms ago, and the NZ day.
-- False: too soon (the server function sends 30 000 ms).
create function public.siege_finish(player uuid, gap_ms integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Pacific/Auckland')::date;
begin
  perform public.gem_keep_check_player(player);
  if gap_ms is null or gap_ms < 0 then
    raise exception 'That finish is not right.' using errcode = '22023';
  end if;
  insert into public.siege_saves as s (player) values (siege_finish.player) on conflict on constraint siege_saves_pkey do nothing;
  update public.siege_saves s
  set finishes = s.finishes + 1,
      finish_days = s.finish_days + case when s.last_finish_day is distinct from today then 1 else 0 end,
      last_finish_day = today,
      last_finish_at = now(),
      updated_at = now()
  where s.player = siege_finish.player
    and (s.last_finish_at is null or s.last_finish_at <= now() - make_interval(secs => gap_ms / 1000.0));
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column siege_enabled boolean not null default true;

create function public.teacher_set_siege(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Snowball Siege setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set siege_enabled = teacher_set_siege.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits, finishes and days are effort.
create function public.siege_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'siege_boost_maths_right', t.boost, 'siege_rescue_maths_right', t.rescue, 'siege_star_maths_right', t.star,
    'siege_look_maths_right', t.look, 'siege_double_maths_right', t.double,
    'siege_visits', t.visits, 'siege_finishes', t.finishes, 'siege_finish_days', t.finish_days)
    from public.siege_saves t where t.player = who),
    jsonb_build_object('siege_boost_maths_right', 0, 'siege_rescue_maths_right', 0, 'siege_star_maths_right', 0,
                       'siege_look_maths_right', 0, 'siege_double_maths_right', 0,
                       'siege_visits', 0, 'siege_finishes', 0, 'siege_finish_days', 0))
$$;

create function public.siege_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.siege_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.siege_saves t
$$;

create function public.siege_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select greatest(max(v.started_at), (select t.last_finish_at from public.siege_saves t where t.player = siege_last_played.player))
  from public.siege_visits v where v.player = siege_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('siege', 'siege_enabled', 'public.siege_counts(uuid)', 'public.siege_point_rules()',
  'public.siege_players_list()', null, 'public.siege_last_played(uuid)', true);

-- Best scores on the game's board (20261222112455_game_bests.sql), read from the game's own save. 0 there means none yet,
-- so each lower limit leaves it off.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('siege', 'wave', 1, 'Longest Blizzard', '🌨️', 'waves', 1, 0, false, 'siege_saves', 'stash', array['text', 'siege.board', 'wave'], 'max', 1, 1000,
   'The most waves you have lasted in the Blizzard.'),
  ('siege', 'great', 2, 'Fastest Great Siege', '🏰', 'seconds', 1, 0, true, 'siege_saves', 'stash', array['text', 'siege.board', 'great'], 'min', 5, 600,
   'Your quickest win in The Great Siege on Siege Road.'),
  ('siege', 'walls', 3, 'Wall smasher', '🧱', 'walls', 1, 0, false, 'siege_saves', 'stash', array['text', 'siege.board', 'walls'], 'max', 1, 1000000,
   'All the rival walls you have knocked down.');

insert into public.achievement_measures (measure)
values ('siege_boost_maths_right'), ('siege_rescue_maths_right'), ('siege_star_maths_right'), ('siege_look_maths_right'),
       ('siege_double_maths_right'), ('siege_visits'), ('siege_finishes'), ('siege_finish_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('siege-first', 'siege', 'First Snowball', '⚪', 'siege_finishes', 1, 1, 'Finish your first go.', 1),
  ('siege-star3', 'siege', 'Starry Snow', '⭐', 'siege_star_maths_right', 3, 2, 'Win 3 gold stars.', 1),
  ('siege-boost5', 'siege', 'Super Snow Star', '❄️', 'siege_boost_maths_right', 5, 3, 'Win super snow 5 times.', 1),
  ('siege-rescue1', 'siege', 'Never Give Up', '🛟', 'siege_rescue_maths_right', 1, 4, 'Win another chance with a right answer.', 1),
  ('siege-look3', 'siege', 'Snappy Dresser', '🎩', 'siege_look_maths_right', 3, 5, 'Win 3 new looks.', 2),
  ('siege-finishes25', 'siege', 'Busy Flippers', '🐧', 'siege_finishes', 25, 6, 'Finish 25 goes.', 2),
  ('siege-days10', 'siege', 'Back to the Fort', '📅', 'siege_finish_days', 10, 7, 'Finish a go on 10 different days.', 2),
  ('siege-star24', 'siege', 'Siege Master', '🌟', 'siege_star_maths_right', 24, 8, 'Win all 24 gold stars.', 3),
  ('siege-look24', 'siege', 'Best Dressed Penguin', '👑', 'siege_look_maths_right', 24, 9, 'Win all 24 looks.', 3);

-- ---------------------------------------------------------------------------
-- Shared function: one more block, by exact edit of the newest body (nothing another game added is undone; if the
-- text is not found exactly once, nothing changes).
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

-- The Progress tab's "Other games" column: goes finished.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select bt.player, ''siege'', bt.finishes, bt.updated_at\n'
  || E'        from public.siege_saves bt join students s on s.id = bt.player\n'
]]);

-- One new battle a day: Unlimited today (the teacher's list) and the Century Chest Bonus Turns Day list
-- (both by exact edit, so games going live the same week don't undo each other).
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'(''dragon-maths'', ',
  E'(''dragon-maths'', ''siege'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[
  E'''dragon-maths''', E'''dragon-maths'', ''siege'''
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_siege_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('boost', t.boost, 'rescue', t.rescue, 'star', t.star, 'look', t.look, 'double', t.double,
                                    'visits', t.visits, 'days', t.days, 'finishes', t.finishes, 'finishDays', t.finish_days,
                                    'lastPlayed', t.updated_at)
          from public.siege_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261222172359_skijump.sql; shared/siege/hub.ts has the same two):
--   siege-daily  finish 2 goes on 5 of 7 days      siege-total  finish 12 goes in the week
-- A go counts when siege_finish counts it (any mode, won or not; at most one every 30 seconds).
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('siege-daily', 'siege_enabled', 800, 'days', 'siege_finishes', 2),
  ('siege-total', 'siege_enabled', 801, 'total', 'siege_finishes', 12);

create function public.siege_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.finishes > coalesce(old.finishes, 0) then
    perform public.quest_add(new.player, 'siege_finishes', new.finishes - coalesce(old.finishes, 0));
  end if;
  return null;
exception when others then
  raise warning 'a Snowball Siege quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of finishes on public.siege_saves
for each row execute function public.siege_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Snowball Trophy, for finishing a go on 20 different NZ days.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('siege-trophy', 'siege', 'Golden Snowball Trophy', 'Finish a go on 20 different days.', 'trophy', 'once', null, 800);

create function public.siege_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and (tg_op = 'INSERT' or old.finish_days < 20) then
    perform public.award_trophy(new.player, 'siege-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Snowball Siege trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of finish_days on public.siege_saves
for each row
execute function public.siege_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.siege_load(uuid), public.siege_open_visit(uuid), public.siege_start(uuid, text, jsonb),
  public.siege_claim(uuid, text, integer, boolean, text), public.siege_save(uuid, integer, jsonb), public.siege_finish(uuid, integer),
  public.teacher_set_siege(boolean, uuid), public.siege_counts(uuid), public.siege_point_rules(), public.siege_players_list(),
  public.siege_last_played(uuid), public.teacher_siege_student(uuid), public.siege_quest_tally(),
  public.siege_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_siege(boolean, uuid), public.teacher_siege_student(uuid) to authenticated;
grant execute on function
  public.siege_load(uuid), public.siege_open_visit(uuid), public.siege_start(uuid, text, jsonb),
  public.siege_claim(uuid, text, integer, boolean, text), public.siege_save(uuid, integer, jsonb), public.siege_finish(uuid, integer)
to service_role;
