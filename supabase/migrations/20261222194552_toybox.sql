-- Toybox Crew (eat-or-be-eaten candy game with the 20-tray Job Board; from Antropos7's MIT BITE.io, id toybox): the server side and
-- the hub. Copied from Extreme Ski Jumping (20261222172359_skijump.sql).
--
-- 1. toybox_saves: one row a pupil. The game's own save ({ text }: stars, sugar, looks, bests: decides nothing that counts)
--    with its version, the tallies the server keeps as it marks answers (sugar rushes, comebacks, gold stars, looks and
--    double sugars won, maths sets finished, days with one) and goes finished (counted at most one every 30 seconds, and NZ
--    days with one). Only the `toybox` server function writes it.
-- 2. toybox_visits: one row a maths set (five maths moments). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in toybox_saves).
-- 3. The switch (per class): app_settings.toybox_enabled (on to start).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set), the
--    Progress tab's "Other games" block, a class quest pair (goes finished), the Golden Hard Hat Trophy. Not a season game.
-- 5. One new Job Board job a NZ day after the first three: the count lives in the game's own save, the server sends
--    today's allowance from settings_of (2 on a Double Turns Day, none on an Unlimited today day), so the game joins the
--    teacher's Unlimited today list and the Century Chest Bonus Turns Day list (mirrors UNLIMITED_GAMES in
--    shared/unlimited.ts).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.toybox_saves (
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

create table public.toybox_visits (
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
create unique index toybox_visits_seed on public.toybox_visits (player, seed);
create index toybox_visits_by_player on public.toybox_visits (player, started_at);
create index toybox_visits_open on public.toybox_visits (player) where open;

alter table public.toybox_saves enable row level security;
alter table public.toybox_visits enable row level security;
revoke all on public.toybox_saves, public.toybox_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies } or null if they've never played.
create function public.toybox_load(player uuid)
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
          from public.toybox_saves t where t.player = toybox_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.toybox_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.toybox_visits v where v.player = toybox_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.toybox_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.toybox_visits v where v.player = toybox_start.player and v.seed = toybox_start.seed) then
    return false;
  end if;
  update public.toybox_visits v set open = false where v.player = toybox_start.player and v.open;
  delete from public.toybox_visits v
  where v.player = toybox_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.toybox_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.toybox_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  update public.toybox_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = toybox_claim.player and t.seed = toybox_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.toybox_saves as s (player) values (toybox_claim.player) on conflict on constraint toybox_saves_pkey do nothing;
  update public.toybox_saves s
  set boost = s.boost + case when right_answer and activity = 'boost' then 1 else 0 end,
      rescue = s.rescue + case when right_answer and activity = 'rescue' then 1 else 0 end,
      star = s.star + case when right_answer and activity = 'star' then 1 else 0 end,
      look = s.look + case when right_answer and activity = 'look' then 1 else 0 end,
      double = s.double + case when right_answer and activity = 'double' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = toybox_claim.player;

  if done then
    update public.toybox_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the game's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by toybox_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from toybox_load).
create function public.toybox_save(player uuid, version integer, stash jsonb)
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
    insert into public.toybox_saves (player, stash) values (player, stash)
    on conflict on constraint toybox_saves_pkey do nothing;
  else
    update public.toybox_saves t
    set stash = toybox_save.stash, version = t.version + 1, updated_at = now()
    where t.player = toybox_save.player and t.version = toybox_save.version;
  end if;
  return found;
end;
$$;

-- Counts a finished go if the last counted one was at least gap_ms ago, and the NZ day.
-- False: too soon (the server function sends 30 000 ms).
create function public.toybox_finish(player uuid, gap_ms integer)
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
  insert into public.toybox_saves as s (player) values (toybox_finish.player) on conflict on constraint toybox_saves_pkey do nothing;
  update public.toybox_saves s
  set finishes = s.finishes + 1,
      finish_days = s.finish_days + case when s.last_finish_day is distinct from today then 1 else 0 end,
      last_finish_day = today,
      last_finish_at = now(),
      updated_at = now()
  where s.player = toybox_finish.player
    and (s.last_finish_at is null or s.last_finish_at <= now() - make_interval(secs => gap_ms / 1000.0));
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column toybox_enabled boolean not null default true;

create function public.teacher_set_toybox(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Toybox Crew setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set toybox_enabled = teacher_set_toybox.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits, finishes and days are effort.
create function public.toybox_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'toybox_boost_maths_right', t.boost, 'toybox_rescue_maths_right', t.rescue, 'toybox_star_maths_right', t.star,
    'toybox_look_maths_right', t.look, 'toybox_double_maths_right', t.double,
    'toybox_visits', t.visits, 'toybox_finishes', t.finishes, 'toybox_finish_days', t.finish_days)
    from public.toybox_saves t where t.player = who),
    jsonb_build_object('toybox_boost_maths_right', 0, 'toybox_rescue_maths_right', 0, 'toybox_star_maths_right', 0,
                       'toybox_look_maths_right', 0, 'toybox_double_maths_right', 0,
                       'toybox_visits', 0, 'toybox_finishes', 0, 'toybox_finish_days', 0))
$$;

create function public.toybox_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.toybox_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.toybox_saves t
$$;

create function public.toybox_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select greatest(max(v.started_at), (select t.last_finish_at from public.toybox_saves t where t.player = toybox_last_played.player))
  from public.toybox_visits v where v.player = toybox_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('toybox', 'toybox_enabled', 'public.toybox_counts(uuid)', 'public.toybox_point_rules()',
  'public.toybox_players_list()', null, 'public.toybox_last_played(uuid)', true);

-- Best scores on the game's board (20261222112455_game_bests.sql), read from the game's own save. 0 there means none yet,
-- so each lower limit leaves it off.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('toybox', 'big', 1, 'Biggest candy', '🍬', 'size', 1, 0, false, 'toybox_saves', 'stash', array['text', 'toybox.board', 'big'], 'max', 1, 100000,
   'The biggest your candy has ever grown.'),
  ('toybox', 'three', 2, 'Best 3 Minutes', '⏱️', 'size', 1, 0, false, 'toybox_saves', 'stash', array['text', 'toybox.board', 'three'], 'max', 1, 100000,
   'The biggest you have been at the end of a 3 Minutes game.'),
  ('toybox', 'cake', 3, 'Fastest Big Cake', '🎂', 'seconds', 1, 1, true, 'toybox_saves', 'stash', array['text', 'toybox.board', 'cake'], 'min', 20, 36000,
   'Your quickest Free Play go to beat the Big Cake.'),
  ('toybox', 'whole', 4, 'Swallowed whole', '😋', 'candies', 1, 0, false, 'toybox_saves', 'stash', array['text', 'toybox.board', 'whole'], 'max', 1, 100000,
   'All the candies you have ever swallowed whole.');

insert into public.achievement_measures (measure)
values ('toybox_boost_maths_right'), ('toybox_rescue_maths_right'), ('toybox_star_maths_right'), ('toybox_look_maths_right'),
       ('toybox_double_maths_right'), ('toybox_visits'), ('toybox_finishes'), ('toybox_finish_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('toybox-first', 'toybox', 'First Toybox Crew', '🍬', 'toybox_finishes', 1, 1, 'Finish your first go.', 1),
  ('toybox-star3', 'toybox', 'Golden Sweets', '⭐', 'toybox_star_maths_right', 3, 2, 'Win 3 gold stars.', 1),
  ('toybox-boost5', 'toybox', 'Sugar Rush', '⚡', 'toybox_boost_maths_right', 5, 3, 'Win the sugar rush 5 times.', 1),
  ('toybox-rescue1', 'toybox', 'Not Over Yet', '🛟', 'toybox_rescue_maths_right', 1, 4, 'Come back with a right answer.', 1),
  ('toybox-look3', 'toybox', 'Dressed Up', '🎩', 'toybox_look_maths_right', 3, 5, 'Win 3 new looks.', 2),
  ('toybox-finishes25', 'toybox', 'Snack Regular', '🍩', 'toybox_finishes', 25, 6, 'Finish 25 goes.', 2),
  ('toybox-days10', 'toybox', 'Sweet Days', '📅', 'toybox_finish_days', 10, 7, 'Finish a go on 10 different days.', 2),
  ('toybox-star20', 'toybox', 'Star Sweet', '🌟', 'toybox_star_maths_right', 20, 8, 'Win all 20 gold stars.', 3),
  ('toybox-look20', 'toybox', 'Full Wardrobe', '👑', 'toybox_look_maths_right', 20, 9, 'Win 20 new looks.', 3);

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
  || E'      select bt.player, ''toybox'', bt.finishes, bt.updated_at\n'
  || E'        from public.toybox_saves bt join students s on s.id = bt.player\n'
]]);

-- One new tray a day: Unlimited today (the teacher's list) and the Century Chest Bonus Turns Day list
-- (both by exact edit, so games going live the same week don't undo each other).
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'(''dragon-maths'', ',
  E'(''dragon-maths'', ''toybox'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[
  E'''dragon-maths''', E'''dragon-maths'', ''toybox'''
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_toybox_student(student uuid)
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
          from public.toybox_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261222172359_skijump.sql; shared/quests/kinds.ts has the same list):
--   toybox-daily  finish 2 goes on 5 of 7 days      toybox-total  finish 12 goes in the week
-- A go counts when toybox_finish counts it (any mode, won or not; at most one every 30 seconds).
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('toybox-daily', 'toybox_enabled', 620, 'days', 'toybox_finishes', 2),
  ('toybox-total', 'toybox_enabled', 621, 'total', 'toybox_finishes', 12);

create function public.toybox_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.finishes > coalesce(old.finishes, 0) then
    perform public.quest_add(new.player, 'toybox_finishes', new.finishes - coalesce(old.finishes, 0));
  end if;
  return null;
exception when others then
  raise warning 'an Toybox Crew quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of finishes on public.toybox_saves
for each row execute function public.toybox_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Hard Hat Trophy, for finishing a go on 20 different NZ days.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('toybox-trophy', 'toybox', 'Golden Hard Hat Trophy', 'Finish a go on 20 different days.', 'trophy', 'once', null, 771);

create function public.toybox_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and (tg_op = 'INSERT' or old.finish_days < 20) then
    perform public.award_trophy(new.player, 'toybox-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'an Toybox Crew trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of finish_days on public.toybox_saves
for each row
execute function public.toybox_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.toybox_load(uuid), public.toybox_open_visit(uuid), public.toybox_start(uuid, text, jsonb),
  public.toybox_claim(uuid, text, integer, boolean, text), public.toybox_save(uuid, integer, jsonb), public.toybox_finish(uuid, integer),
  public.teacher_set_toybox(boolean, uuid), public.toybox_counts(uuid), public.toybox_point_rules(), public.toybox_players_list(),
  public.toybox_last_played(uuid), public.teacher_toybox_student(uuid), public.toybox_quest_tally(),
  public.toybox_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_toybox(boolean, uuid), public.teacher_toybox_student(uuid) to authenticated;
grant execute on function
  public.toybox_load(uuid), public.toybox_open_visit(uuid), public.toybox_start(uuid, text, jsonb),
  public.toybox_claim(uuid, text, integer, boolean, text), public.toybox_save(uuid, integer, jsonb), public.toybox_finish(uuid, integer)
to service_role;
