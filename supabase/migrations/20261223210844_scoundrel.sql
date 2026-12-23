-- Dungeon Scoundrel (a dungeon of cards for one, id scoundrel): the server side and the hub (docs/SCOUNDREL-PLAN.md).
-- Copied from Spellbound Orbit (20261222205748_orbit.sql). A go is one trip into the dungeon.
--
-- 1. scoundrel_saves: one row a pupil. The game's own save (coins, hideout, heroes, the half-finished go: decides nothing that
--    counts) with its version, the tallies the server keeps as it marks answers, and what it worked out itself by playing each
--    finished go through again: floors cleared (strictly in order; 3 on the first day, then 1 a NZ day: the server function says
--    how many), stars, the deepest room, the best daily deck, the longest streak, monsters bopped and charms found. Only the
--    `scoundrel` server function writes it.
-- 2. scoundrel_visits: one row a maths set (five maths moments). Its seed, the questions as the server made them (way A: pupils
--    never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60 days old go.
-- 3. The switch (per class): app_settings.scoundrel_enabled (on to start).
-- 4. The hub: hub_games hooks, boards, achievements, points from the function (add_game_points, one row a finished set),
--    the Progress tab's "Other games" block (floors cleared), Unlimited today and Bonus Turns Days, "Reset my turns",
--    a class quest pair, Scoundrel's Crown Trophy. Not a season game.
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.scoundrel_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  lucky integer not null default 0 check (lucky >= 0),
  chest integer not null default 0 check (chest >= 0),
  sharpen integer not null default 0 check (sharpen >= 0),
  revive integer not null default 0 check (revive >= 0),
  bonus integer not null default 0 check (bonus >= 0),
  hero integer not null default 0 check (hero >= 0),
  upgrade integer not null default 0 check (upgrade >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  level integer not null default 0 check (level between 0 and 24),
  level_day date,
  level_today integer not null default 0 check (level_today >= 0),
  finishes integer not null default 0 check (finishes >= 0),
  finish_days integer not null default 0 check (finish_days >= 0),
  last_finish_day date,
  last_finish_at timestamptz,
  -- The last go counted, so one sent twice counts once.
  last_once text,
  deep integer not null default 0 check (deep >= 0),
  daily integer not null default 0 check (daily >= 0),
  streak integer not null default 0 check (streak >= 0),
  bopped integer not null default 0 check (bopped >= 0),
  -- { "<floor>": star bits (1 cleared, 2 half the hearts, 4 a streak) }, and the stars altogether.
  floors jsonb not null default '{}'::jsonb check (jsonb_typeof(floors) = 'object'),
  stars integer not null default 0 check (stars between 0 and 72),
  charms integer[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table public.scoundrel_visits (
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
create unique index scoundrel_visits_seed on public.scoundrel_visits (player, seed);
create index scoundrel_visits_by_player on public.scoundrel_visits (player, started_at);
create index scoundrel_visits_open on public.scoundrel_visits (player) where open;

alter table public.scoundrel_saves enable row level security;
alter table public.scoundrel_visits enable row level security;
revoke all on public.scoundrel_saves, public.scoundrel_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies, level, levelDay, levelToday } or null if they've never played.
create function public.scoundrel_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('lucky', t.lucky, 'chest', t.chest, 'sharpen', t.sharpen, 'revive', t.revive, 'bonus', t.bonus,
                                                                  'hero', t.hero, 'upgrade', t.upgrade, 'visits', t.visits, 'days', t.days,
                                                                  'finishes', t.finishes, 'finishDays', t.finish_days, 'deep', t.deep, 'daily', t.daily,
                                                                  'streak', t.streak, 'bopped', t.bopped, 'floors', t.floors, 'stars', t.stars,
                                                                  'charms', to_jsonb(t.charms)),
                                    'level', t.level, 'levelDay', t.level_day, 'levelToday', t.level_today)
          from public.scoundrel_saves t where t.player = scoundrel_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.scoundrel_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.scoundrel_visits v where v.player = scoundrel_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.scoundrel_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.scoundrel_visits v where v.player = scoundrel_start.player and v.seed = scoundrel_start.seed) then
    return false;
  end if;
  update public.scoundrel_visits v set open = false where v.player = scoundrel_start.player and v.open;
  delete from public.scoundrel_visits v
  where v.player = scoundrel_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.scoundrel_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.scoundrel_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('lucky', 'chest', 'sharpen', 'revive', 'bonus', 'hero', 'upgrade') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.scoundrel_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = scoundrel_claim.player and t.seed = scoundrel_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.scoundrel_saves as s (player) values (scoundrel_claim.player) on conflict on constraint scoundrel_saves_pkey do nothing;
  update public.scoundrel_saves s
  set lucky = s.lucky + case when right_answer and activity = 'lucky' then 1 else 0 end,
      chest = s.chest + case when right_answer and activity = 'chest' then 1 else 0 end,
      sharpen = s.sharpen + case when right_answer and activity = 'sharpen' then 1 else 0 end,
      revive = s.revive + case when right_answer and activity = 'revive' then 1 else 0 end,
      bonus = s.bonus + case when right_answer and activity = 'bonus' then 1 else 0 end,
      hero = s.hero + case when right_answer and activity = 'hero' then 1 else 0 end,
      upgrade = s.upgrade + case when right_answer and activity = 'upgrade' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = scoundrel_claim.player;

  if done then
    update public.scoundrel_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the game's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by scoundrel_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from scoundrel_load).
create function public.scoundrel_save(player uuid, version integer, stash jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(stash) is distinct from 'object' or version is null or version < 0 or length(stash::text) > 32000 or (stash -> 'v') is distinct from '1'::jsonb then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.scoundrel_saves (player, stash) values (player, stash)
    on conflict on constraint scoundrel_saves_pkey do nothing;
  else
    update public.scoundrel_saves t
    set stash = scoundrel_save.stash, version = t.version + 1, updated_at = now()
    where t.player = scoundrel_save.player and t.version = scoundrel_save.version;
  end if;
  return found;
end;
$$;

-- A finished go, checked and counted in one step (the row is locked, so two calls at once can't both slip through). `go` is what
-- the server function saw when it played the go through: { mode, floor (cleared, or 0), stars, rooms, score, streak, bopped, charms }.
-- `once` stamps this very go; `allowed`: new floors allowed today (null: unlimited). { result, level, used }:
--   again: this go was counted already. order: a floor not open yet. today: a new floor but today's are used up. soon: under
--   gap_ms since the last counted one (nothing changes). ok: counted; a new floor raises `level` and today's count.
create function public.scoundrel_finish(player uuid, once text, go jsonb, gap_ms integer, allowed integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Pacific/Auckland')::date;
  t public.scoundrel_saves%rowtype;
  used integer;
  fresh boolean;
  outcome text := 'ok';
  floor_no integer := (go ->> 'floor')::integer;
  mode text := go ->> 'mode';
  new_floors jsonb;
begin
  perform public.gem_keep_check_player(player);
  if once is null or length(once) > 80 or mode is null or mode not in ('floor', 'deep', 'daily') or floor_no is null or floor_no not between 0 and 24
     or (mode <> 'floor' and floor_no <> 0) or gap_ms is null or gap_ms < 0 or allowed < 0
     or (go ->> 'stars')::integer is null or (go ->> 'stars')::integer not between 0 and 7 or (go ->> 'rooms')::integer is null or (go ->> 'rooms')::integer < 0
     or (go ->> 'score')::integer is null or (go ->> 'score')::integer < 0 or (go ->> 'streak')::integer is null or (go ->> 'streak')::integer < 0
     or (go ->> 'bopped')::integer is null or (go ->> 'bopped')::integer < 0 or jsonb_typeof(go -> 'charms') is distinct from 'array' then
    raise exception 'That finish is not right.' using errcode = '22023';
  end if;
  insert into public.scoundrel_saves as s (player) values (scoundrel_finish.player) on conflict on constraint scoundrel_saves_pkey do nothing;
  select * into t from public.scoundrel_saves s where s.player = scoundrel_finish.player for update;
  used := case when t.level_day = today then t.level_today else 0 end;
  fresh := floor_no = t.level + 1;
  if t.last_once = once then
    outcome := 'again';
  elsif floor_no > t.level + 1 then
    outcome := 'order';
  elsif fresh and allowed is not null and used >= allowed then
    outcome := 'today';
  elsif t.last_finish_at is not null and t.last_finish_at > now() - make_interval(secs => gap_ms / 1000.0) then
    outcome := 'soon';
  else
    if fresh then
      used := used + 1;
    end if;
    new_floors := t.floors;
    if floor_no > 0 then
      new_floors := new_floors || jsonb_build_object(floor_no::text, coalesce((t.floors ->> floor_no::text)::integer, 0) | (go ->> 'stars')::integer);
    end if;
    update public.scoundrel_saves s
    set finishes = s.finishes + 1,
        finish_days = s.finish_days + case when s.last_finish_day is distinct from today then 1 else 0 end,
        last_finish_day = today,
        last_finish_at = now(),
        last_once = scoundrel_finish.once,
        deep = case when mode = 'deep' then greatest(s.deep, (go ->> 'rooms')::integer) else s.deep end,
        daily = case when mode = 'daily' then greatest(s.daily, (go ->> 'score')::integer) else s.daily end,
        streak = greatest(s.streak, (go ->> 'streak')::integer),
        bopped = s.bopped + (go ->> 'bopped')::integer,
        floors = new_floors,
        stars = (select coalesce(sum((e.value::integer & 1) + ((e.value::integer >> 1) & 1) + ((e.value::integer >> 2) & 1)), 0) from jsonb_each_text(new_floors) e),
        charms = (select coalesce(array_agg(distinct c order by c), '{}') from (select unnest(s.charms) union select x::integer from jsonb_array_elements_text(go -> 'charms') x) u(c)),
        level = case when fresh then floor_no else s.level end,
        level_day = case when fresh then today else s.level_day end,
        level_today = case when fresh then used else s.level_today end,
        updated_at = now()
    where s.player = scoundrel_finish.player
    returning * into t;
  end if;
  return jsonb_build_object('result', outcome, 'level', t.level, 'used', used);
end;
$$;

-- "Reset my turns": today's new floors back to 0.
create function public.scoundrel_reset_turns(who uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.scoundrel_saves t set level_today = 0 where t.player = who and t.level_today > 0;
  return case when found then 'Dungeon Scoundrel' end;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column scoundrel_enabled boolean not null default true;

create function public.teacher_set_scoundrel(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Dungeon Scoundrel setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set scoundrel_enabled = teacher_set_scoundrel.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits, trips, days, floors, the Deep and charms are play.
create function public.scoundrel_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'scoundrel_lucky_maths_right', coalesce(t.lucky, 0), 'scoundrel_chest_maths_right', coalesce(t.chest, 0), 'scoundrel_sharpen_maths_right', coalesce(t.sharpen, 0),
    'scoundrel_revive_maths_right', coalesce(t.revive, 0), 'scoundrel_bonus_maths_right', coalesce(t.bonus, 0), 'scoundrel_hero_maths_right', coalesce(t.hero, 0),
    'scoundrel_upgrade_maths_right', coalesce(t.upgrade, 0), 'scoundrel_visits', coalesce(t.visits, 0), 'scoundrel_days', coalesce(t.days, 0),
    'scoundrel_finishes', coalesce(t.finishes, 0), 'scoundrel_finish_days', coalesce(t.finish_days, 0), 'scoundrel_floors', coalesce(t.level, 0),
    'scoundrel_deep', coalesce(t.deep, 0), 'scoundrel_charms', coalesce(cardinality(t.charms), 0))
  from (select who as player) w left join public.scoundrel_saves t on t.player = w.player
$$;

create function public.scoundrel_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.scoundrel_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.scoundrel_saves t
$$;

create function public.scoundrel_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select greatest(max(v.started_at), (select t.last_finish_at from public.scoundrel_saves t where t.player = scoundrel_last_played.player))
  from public.scoundrel_visits v where v.player = scoundrel_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements, turns_reset_fn)
values ('scoundrel', 'scoundrel_enabled', 'public.scoundrel_counts(uuid)', 'public.scoundrel_point_rules()',
  'public.scoundrel_players_list()', null, 'public.scoundrel_last_played(uuid)', true, 'public.scoundrel_reset_turns(uuid)');

-- What the Game boards tab ranks (docs/game-guide/11-leaderboards.md).
-- Every number is the server's own, from playing the go through again, so none needs an hourly limit.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, hour, about)
values
  ('scoundrel', 'deep', 1, 'Deepest in the Deep', '🕳️', 'rooms', 1, 0, false, 'scoundrel_saves', 'deep', '{}', 'max', 1, 3000, null,
   'The most rooms you cleared in one trip down the Deep.'),
  ('scoundrel', 'daily', 2, 'Best daily deck', '📅', 'points', 1, 0, false, 'scoundrel_saves', 'daily', '{}', 'max', 1, 5000, null,
   'Your best score on any day''s deck, the same cards for everyone.'),
  ('scoundrel', 'streak', 3, 'Longest perfect streak', '🔥', 'bops', 1, 0, false, 'scoundrel_saves', 'streak', '{}', 'max', 1, 3000, null,
   'The most perfect bops you got in a row.'),
  ('scoundrel', 'stars', 4, 'Dungeon stars', '⭐', 'stars', 1, 0, false, 'scoundrel_saves', 'stars', '{}', 'max', 1, 72, null,
   'Stars won on the 24 floors, 3 each.');

insert into public.achievement_measures (measure)
values ('scoundrel_lucky_maths_right'), ('scoundrel_chest_maths_right'), ('scoundrel_sharpen_maths_right'), ('scoundrel_revive_maths_right'),
       ('scoundrel_bonus_maths_right'), ('scoundrel_hero_maths_right'), ('scoundrel_upgrade_maths_right'), ('scoundrel_visits'),
       ('scoundrel_days'), ('scoundrel_finishes'), ('scoundrel_finish_days'), ('scoundrel_floors'),
       ('scoundrel_deep'), ('scoundrel_charms');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('scoundrel-first', 'scoundrel', 'First Loot', '🧀', 'scoundrel_floors', 1, 1, 'Clear your first floor.', 1),
  ('scoundrel-chest5', 'scoundrel', 'Lock Picker', '🗝️', 'scoundrel_chest_maths_right', 5, 2, 'Pick the lock on 5 chests.', 1),
  ('scoundrel-revive1', 'scoundrel', 'Up Again', '💖', 'scoundrel_revive_maths_right', 1, 3, 'Get a second wind.', 1),
  ('scoundrel-floor8', 'scoundrel', 'Toadstool Tamer', '🍄', 'scoundrel_floors', 8, 4, 'Clear floor 8, past Old Toadstool.', 1),
  ('scoundrel-hero5', 'scoundrel', 'The Whole Gang', '🎭', 'scoundrel_hero_maths_right', 5, 5, 'Win all 5 new heroes.', 2),
  ('scoundrel-deep25', 'scoundrel', 'Deep Down', '🕳️', 'scoundrel_deep', 25, 6, 'Reach 25 rooms in the Deep.', 2),
  ('scoundrel-charms20', 'scoundrel', 'Charming', '🍀', 'scoundrel_charms', 20, 7, 'Finish trips with 20 different charms.', 2),
  ('scoundrel-days10', 'scoundrel', 'Ten Sneaky Days', '📅', 'scoundrel_finish_days', 10, 8, 'Finish a trip on 10 different days.', 2),
  ('scoundrel-bonus30', 'scoundrel', 'Loot Mountain', '💰', 'scoundrel_bonus_maths_right', 30, 9, 'Double your loot 30 times.', 3),
  ('scoundrel-floor24', 'scoundrel', 'Goodbye, Goldwing', '🐉', 'scoundrel_floors', 24, 10, 'Clear all 24 floors.', 3);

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
  E'''hearthlight''', E'''hearthlight'', ''scoundrel'''
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[
  E'''hearthlight''', E'''hearthlight'', ''scoundrel'''
]]);

-- The Progress tab's "Other games" column: floors cleared (the highest one).
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select ps.player, ''scoundrel'', ps.level, ps.updated_at\n'
  || E'        from public.scoundrel_saves ps join students s on s.id = ps.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_scoundrel_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('lucky', t.lucky, 'chest', t.chest, 'sharpen', t.sharpen, 'revive', t.revive, 'bonus', t.bonus, 'hero', t.hero,
                                    'upgrade', t.upgrade, 'deep', t.deep, 'daily', t.daily, 'streak', t.streak, 'stars', t.stars, 'visits', t.visits, 'days', t.days, 'finishes', t.finishes, 'finishDays', t.finish_days,
                                    'level', t.level, 'lastPlayed', t.updated_at)
          from public.scoundrel_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261221053102_crayon.sql; shared/scoundrel/hub.ts has the same list):
--   scoundrel-daily  finish 1 trip on 5 of 7 days      scoundrel-total  finish 10 trips in the week
-- A trip counts when the server counts it, won or not.
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('scoundrel-daily', 'scoundrel_enabled', 1090, 'days', 'scoundrel_finishes', 1),
  ('scoundrel-total', 'scoundrel_enabled', 1091, 'total', 'scoundrel_finishes', 10);

create function public.scoundrel_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.finishes > old.finishes then
    perform public.quest_add(new.player, 'scoundrel_finishes', new.finishes - old.finishes);
  end if;
  return null;
exception when others then
  raise warning 'a Dungeon Scoundrel quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of finishes on public.scoundrel_saves
for each row execute function public.scoundrel_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: Scoundrel's Crown Trophy, for clearing all 24 floors.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('scoundrel-trophy', 'scoundrel', 'Scoundrel’s Crown Trophy', 'Clear all 24 floors in Dungeon Scoundrel.', 'trophy', 'once', null, 1090);

create function public.scoundrel_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.level >= 24 and (tg_op = 'INSERT' or old.level < 24) then
    perform public.award_trophy(new.player, 'scoundrel-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Dungeon Scoundrel trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of level on public.scoundrel_saves
for each row
execute function public.scoundrel_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.scoundrel_load(uuid), public.scoundrel_open_visit(uuid), public.scoundrel_start(uuid, text, jsonb),
  public.scoundrel_claim(uuid, text, integer, boolean, text), public.scoundrel_save(uuid, integer, jsonb),
  public.teacher_set_scoundrel(boolean, uuid), public.scoundrel_counts(uuid), public.scoundrel_point_rules(), public.scoundrel_players_list(),
  public.scoundrel_last_played(uuid), public.teacher_scoundrel_student(uuid), public.scoundrel_quest_tally(),
  public.scoundrel_save_trophies(), public.scoundrel_finish(uuid, text, jsonb, integer, integer), public.scoundrel_reset_turns(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_scoundrel(boolean, uuid), public.teacher_scoundrel_student(uuid) to authenticated;
grant execute on function
  public.scoundrel_load(uuid), public.scoundrel_open_visit(uuid), public.scoundrel_start(uuid, text, jsonb),
  public.scoundrel_claim(uuid, text, integer, boolean, text), public.scoundrel_save(uuid, integer, jsonb),
  public.scoundrel_finish(uuid, text, jsonb, integer, integer)
to service_role;
