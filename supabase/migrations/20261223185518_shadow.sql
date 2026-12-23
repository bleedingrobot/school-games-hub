-- Shadow Shift (shadow puzzle platform game, id shadow): the server side and the hub (docs/SHADOW-PLAN.md).
-- Copied from Ember Rescue (20261222204906_ember.sql). A level is one room.
--
-- 1. shadow_saves: one row a pupil. The game's own save ({ text }: stars, moonbeams, paper friends, lamps, drawings, best
--    Candle Run: decides nothing that counts) with its version, the tallies the server keeps as it marks answers (hints,
--    Moon Jumps, candles lit again, paper friends won, double moonbeams, maths sets, days with one), and the levels: the
--    highest one finished (they open strictly in order), the new ones finished today (4 on the first day, then 2 a NZ day:
--    the server function says how many), and the finishes counted. Only the `shadow` server function writes it.
-- 2. shadow_visits: one row a maths set (one go: five maths moments). Its seed, the questions as the server made them
--    (way A: pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits
--    over 60 days old go (the tallies stay in shadow_saves).
-- 3. The switch (per class): app_settings.shadow_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set),
--    the Progress tab's "Other games" block (rooms finished), Unlimited today and Bonus Turns Days, "Reset my turns",
--    a class quest pair, the Golden Lamp Trophy. Not a season game.
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.shadow_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  hint integer not null default 0 check (hint >= 0),
  moon integer not null default 0 check (moon >= 0),
  candle integer not null default 0 check (candle >= 0),
  friend integer not null default 0 check (friend >= 0),
  bonus integer not null default 0 check (bonus >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  level integer not null default 0 check (level between 0 and 36),
  level_day date,
  level_today integer not null default 0 check (level_today >= 0),
  finishes integer not null default 0 check (finishes >= 0),
  finish_days integer not null default 0 check (finish_days >= 0),
  last_finish_day date,
  last_finish_at timestamptz,
  updated_at timestamptz not null default now()
);

create table public.shadow_visits (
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
create unique index shadow_visits_seed on public.shadow_visits (player, seed);
create index shadow_visits_by_player on public.shadow_visits (player, started_at);
create index shadow_visits_open on public.shadow_visits (player) where open;

alter table public.shadow_saves enable row level security;
alter table public.shadow_visits enable row level security;
revoke all on public.shadow_saves, public.shadow_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies, level, levelDay, levelToday } or null if they've never played.
create function public.shadow_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('hint', t.hint, 'moon', t.moon, 'candle', t.candle, 'friend', t.friend,
                                                                  'bonus', t.bonus, 'visits', t.visits, 'days', t.days,
                                                                  'finishes', t.finishes, 'finishDays', t.finish_days),
                                    'level', t.level, 'levelDay', t.level_day, 'levelToday', t.level_today)
          from public.shadow_saves t where t.player = shadow_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.shadow_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.shadow_visits v where v.player = shadow_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.shadow_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.shadow_visits v where v.player = shadow_start.player and v.seed = shadow_start.seed) then
    return false;
  end if;
  update public.shadow_visits v set open = false where v.player = shadow_start.player and v.open;
  delete from public.shadow_visits v
  where v.player = shadow_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.shadow_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.shadow_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('hint', 'moon', 'candle', 'friend', 'bonus') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.shadow_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = shadow_claim.player and t.seed = shadow_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.shadow_saves as s (player) values (shadow_claim.player) on conflict on constraint shadow_saves_pkey do nothing;
  update public.shadow_saves s
  set hint = s.hint + case when right_answer and activity = 'hint' then 1 else 0 end,
      moon = s.moon + case when right_answer and activity = 'moon' then 1 else 0 end,
      candle = s.candle + case when right_answer and activity = 'candle' then 1 else 0 end,
      friend = s.friend + case when right_answer and activity = 'friend' then 1 else 0 end,
      bonus = s.bonus + case when right_answer and activity = 'bonus' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = shadow_claim.player;

  if done then
    update public.shadow_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the stash's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by shadow_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from shadow_load).
create function public.shadow_save(player uuid, version integer, stash jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(stash) is distinct from 'object' or version is null or version < 0 or length(stash::text) > 20000 or jsonb_typeof(stash -> 'text') is distinct from 'string' then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.shadow_saves (player, stash) values (player, stash)
    on conflict on constraint shadow_saves_pkey do nothing;
  else
    update public.shadow_saves t
    set stash = shadow_save.stash, version = t.version + 1, updated_at = now()
    where t.player = shadow_save.player and t.version = shadow_save.version;
  end if;
  return found;
end;
$$;

-- A finished level, checked and counted in one step (the row is locked, so two calls at once can't both slip through).
-- `allowed`: new levels allowed today (null: unlimited). { result, level, used }:
--   order: a room not open yet. today: a new level but today's are used up. soon: under gap_ms since the last counted one
--   (nothing changes). ok: counted; a new level raises `level` and today's count. Replays are free.
create function public.shadow_finish(player uuid, level integer, gap_ms integer, allowed integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Pacific/Auckland')::date;
  t public.shadow_saves%rowtype;
  used integer;
  fresh boolean;
  outcome text := 'ok';
begin
  perform public.gem_keep_check_player(player);
  if level is null or level < 1 or level > 36 or gap_ms is null or gap_ms < 0 or allowed < 0 then
    raise exception 'That finish is not right.' using errcode = '22023';
  end if;
  insert into public.shadow_saves as s (player) values (shadow_finish.player) on conflict on constraint shadow_saves_pkey do nothing;
  select * into t from public.shadow_saves s where s.player = shadow_finish.player for update;
  used := case when t.level_day = today then t.level_today else 0 end;
  fresh := shadow_finish.level = t.level + 1;
  if shadow_finish.level > t.level + 1 then
    outcome := 'order';
  elsif fresh and allowed is not null and used >= allowed then
    outcome := 'today';
  elsif t.last_finish_at is not null and t.last_finish_at > now() - make_interval(secs => gap_ms / 1000.0) then
    outcome := 'soon';
  else
    if fresh then
      used := used + 1;
    end if;
    update public.shadow_saves s
    set finishes = s.finishes + 1,
        finish_days = s.finish_days + case when s.last_finish_day is distinct from today then 1 else 0 end,
        last_finish_day = today,
        last_finish_at = now(),
        level = case when fresh then shadow_finish.level else s.level end,
        level_day = case when fresh then today else s.level_day end,
        level_today = case when fresh then used else s.level_today end,
        updated_at = now()
    where s.player = shadow_finish.player
    returning * into t;
  end if;
  return jsonb_build_object('result', outcome, 'level', t.level, 'used', used);
end;
$$;

-- "Reset my turns": today's new levels back to 0.
create function public.shadow_reset_turns(who uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.shadow_saves t set level_today = 0 where t.player = who and t.level_today > 0;
  return case when found then 'Shadow Shift' end;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column shadow_enabled boolean not null default true;

create function public.teacher_set_shadow(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Shadow Shift setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set shadow_enabled = teacher_set_shadow.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits, finishes, days and rooms are effort.
create function public.shadow_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'shadow_hint_maths_right', t.hint, 'shadow_moon_maths_right', t.moon, 'shadow_candle_maths_right', t.candle,
    'shadow_friend_maths_right', t.friend, 'shadow_bonus_maths_right', t.bonus,
    'shadow_visits', t.visits, 'shadow_days', t.days, 'shadow_finishes', t.finishes, 'shadow_finish_days', t.finish_days,
    'shadow_rooms', t.level)
    from public.shadow_saves t where t.player = who),
    jsonb_build_object('shadow_hint_maths_right', 0, 'shadow_moon_maths_right', 0, 'shadow_candle_maths_right', 0,
                       'shadow_friend_maths_right', 0, 'shadow_bonus_maths_right', 0,
                       'shadow_visits', 0, 'shadow_days', 0, 'shadow_finishes', 0, 'shadow_finish_days', 0, 'shadow_rooms', 0))
$$;

create function public.shadow_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.shadow_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.shadow_saves t
$$;

create function public.shadow_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select greatest(max(v.started_at), (select t.last_finish_at from public.shadow_saves t where t.player = shadow_last_played.player))
  from public.shadow_visits v where v.player = shadow_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements, turns_reset_fn)
values ('shadow', 'shadow_enabled', 'public.shadow_counts(uuid)', 'public.shadow_point_rules()',
  'public.shadow_players_list()', null, 'public.shadow_last_played(uuid)', true, 'public.shadow_reset_turns(uuid)');

-- What the Game boards tab ranks, from the game's own save (docs/game-guide/11-leaderboards.md).
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('shadow', 'candle', 1, 'Longest Candle Run', '🕯️', 'doors', 1, 0, false, 'shadow_saves', 'stash', array['text', 'shadow.save', 'candle'], 'max', 1, 1000,
   'The most doors you reached before one candle burned out.'),
  ('shadow', 'stars', 2, 'Room stars', '⭐', 'stars', 1, 0, false, 'shadow_saves', 'stash', array['text', 'shadow.save', 'stars'], 'max', 1, 108,
   'Stars won in the 36 rooms, 3 each.'),
  ('shadow', 'chalk', 3, 'Chalk drawings', '🖍️', 'drawings', 1, 0, false, 'shadow_saves', 'stash', array['text', 'shadow.save', 'drawings'], 'max', 1, 12,
   'Chalk drawings you brought to life with a shadow.'),
  ('shadow', 'dino', 4, 'Fastest Dinosaur mountain', '⏱️', 'time', 0.001, 1, true, 'shadow_saves', 'stash', array['text', 'shadow.save', 'times', '3'], 'min', 1500, 3600000,
   'Your quickest time through room 3.');

insert into public.achievement_measures (measure)
values ('shadow_hint_maths_right'), ('shadow_moon_maths_right'), ('shadow_candle_maths_right'), ('shadow_friend_maths_right'), 
       ('shadow_bonus_maths_right'), ('shadow_visits'), ('shadow_days'), ('shadow_finishes'), ('shadow_finish_days'), ('shadow_rooms');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('shadow-first', 'shadow', 'Lamp Lighter', '💡', 'shadow_rooms', 1, 1, 'Finish your first room.', 1),
  ('shadow-moon5', 'shadow', 'Moon Boots', '🌙', 'shadow_moon_maths_right', 5, 2, 'Win Moon Jump 5 times.', 1),
  ('shadow-candle1', 'shadow', 'Second Spark', '🕯️', 'shadow_candle_maths_right', 1, 3, 'Light your candle again in a Candle Run.', 1),
  ('shadow-bonus5', 'shadow', 'Moonbeam Catcher', '✨', 'shadow_bonus_maths_right', 5, 4, 'Double your moonbeams 5 times.', 1),
  ('shadow-room12', 'shadow', 'Night Walker', '👣', 'shadow_rooms', 12, 5, 'Finish 12 rooms, the whole Bedroom and Bathroom.', 2),
  ('shadow-hint10', 'shadow', 'Bright Ideas', '🔦', 'shadow_hint_maths_right', 10, 6, 'Win 10 hints.', 2),
  ('shadow-friend6', 'shadow', 'Paper Party', '🎎', 'shadow_friend_maths_right', 6, 7, 'Win all 6 paper friends.', 2),
  ('shadow-days10', 'shadow', 'Ten Nights', '📅', 'shadow_finish_days', 10, 8, 'Finish a room on 10 different days.', 2),
  ('shadow-bonus30', 'shadow', 'Moonbeam Master', '🌟', 'shadow_bonus_maths_right', 30, 9, 'Double your moonbeams 30 times.', 3),
  ('shadow-room36', 'shadow', 'Shadow Master', '🚪', 'shadow_rooms', 36, 10, 'Finish all 36 rooms.', 3);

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

-- Unlimited today and Century Chest Bonus Turns Days (mirrors UNLIMITED_GAMES): one more id after 'hearthlight', by exact
-- edit, so games going live the same week don't undo each other.
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'''hearthlight''', E'''hearthlight'', ''shadow'''
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[
  E'''hearthlight''', E'''hearthlight'', ''shadow'''
]]);

-- The Progress tab's "Other games" column: rooms finished (the highest level finished).
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select ps.player, ''shadow'', ps.level, ps.updated_at\n'
  || E'        from public.shadow_saves ps join students s on s.id = ps.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_shadow_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('hint', t.hint, 'moon', t.moon, 'candle', t.candle, 'friend', t.friend, 'bonus', t.bonus,
                                    'visits', t.visits, 'days', t.days, 'finishes', t.finishes, 'finishDays', t.finish_days,
                                    'level', t.level, 'lastPlayed', t.updated_at)
          from public.shadow_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261221053102_crayon.sql; shared/shadow/hub.ts has the same list):
--   shadow-daily  finish 2 rooms on 5 of 7 days      shadow-total  finish 14 rooms in the week
-- A level counts when the server counts the finish (replays count).
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('shadow-daily', 'shadow_enabled', 1080, 'days', 'shadow_finishes', 2),
  ('shadow-total', 'shadow_enabled', 1081, 'total', 'shadow_finishes', 14);

create function public.shadow_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.finishes > old.finishes then
    perform public.quest_add(new.player, 'shadow_finishes', new.finishes - old.finishes);
  end if;
  return null;
exception when others then
  raise warning 'an Shadow Shift quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of finishes on public.shadow_saves
for each row execute function public.shadow_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Lamp Trophy, for finishing all 36 rooms.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('shadow-trophy', 'shadow', 'Golden Lamp Trophy', 'Finish all 36 rooms in Shadow Shift.', 'trophy', 'once', null, 1080);

create function public.shadow_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.level >= 36 and (tg_op = 'INSERT' or old.level < 36) then
    perform public.award_trophy(new.player, 'shadow-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'an Shadow Shift trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of level on public.shadow_saves
for each row
execute function public.shadow_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.shadow_load(uuid), public.shadow_open_visit(uuid), public.shadow_start(uuid, text, jsonb),
  public.shadow_claim(uuid, text, integer, boolean, text), public.shadow_save(uuid, integer, jsonb),
  public.teacher_set_shadow(boolean, uuid), public.shadow_counts(uuid), public.shadow_point_rules(), public.shadow_players_list(),
  public.shadow_last_played(uuid), public.teacher_shadow_student(uuid), public.shadow_quest_tally(),
  public.shadow_save_trophies(), public.shadow_finish(uuid, integer, integer, integer), public.shadow_reset_turns(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_shadow(boolean, uuid), public.teacher_shadow_student(uuid) to authenticated;
grant execute on function
  public.shadow_load(uuid), public.shadow_open_visit(uuid), public.shadow_start(uuid, text, jsonb),
  public.shadow_claim(uuid, text, integer, boolean, text), public.shadow_save(uuid, integer, jsonb),
  public.shadow_finish(uuid, integer, integer, integer)
to service_role;
