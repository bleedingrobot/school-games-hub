-- Blob Knight (top-down dungeon action game, id blob): the server side and the hub (docs/BLOB-PLAN.md).
-- Copied from Fists of Fluff (20261222143652_fluff.sql). A level is one floor of the way down.
--
-- 1. blob_saves: one row a pupil. The game's own save ({ text }: stars, coins, weapons, upgrades, heroes, best dive: decides
--    nothing that counts) with its version, the tallies the server keeps as it marks answers (Mega Blobs, bubble ups,
--    pop backs, heroes unlocked, golden chests, maths sets, days with one), and the levels: the highest one finished
--    (they open strictly in order), the new ones finished today (2 a NZ day), and the finishes counted. Only the `blob`
--    server function writes it.
-- 2. blob_visits: one row a maths set (one go: five maths moments). Its seed, the questions as the server made them
--    (way A: pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits
--    over 60 days old go (the tallies stay in blob_saves).
-- 3. The switch (per class): app_settings.blob_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set),
--    the Progress tab's "Other games" block (floors finished), Unlimited today and Bonus Turns Days, "Reset my turns",
--    a class quest pair, the Gloom Breaker Trophy. Not a season game.
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.blob_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  power integer not null default 0 check (power >= 0),
  heal integer not null default 0 check (heal >= 0),
  revive integer not null default 0 check (revive >= 0),
  hero integer not null default 0 check (hero >= 0),
  bonus integer not null default 0 check (bonus >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  level integer not null default 0 check (level between 0 and 32),
  level_day date,
  level_today integer not null default 0 check (level_today >= 0),
  finishes integer not null default 0 check (finishes >= 0),
  finish_days integer not null default 0 check (finish_days >= 0),
  last_finish_day date,
  last_finish_at timestamptz,
  updated_at timestamptz not null default now()
);

create table public.blob_visits (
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
create unique index blob_visits_seed on public.blob_visits (player, seed);
create index blob_visits_by_player on public.blob_visits (player, started_at);
create index blob_visits_open on public.blob_visits (player) where open;

alter table public.blob_saves enable row level security;
alter table public.blob_visits enable row level security;
revoke all on public.blob_saves, public.blob_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies, level, levelDay, levelToday } or null if they've never played.
create function public.blob_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('power', t.power, 'heal', t.heal, 'revive', t.revive, 'hero', t.hero,
                                                                  'bonus', t.bonus, 'visits', t.visits, 'days', t.days,
                                                                  'finishes', t.finishes, 'finishDays', t.finish_days),
                                    'level', t.level, 'levelDay', t.level_day, 'levelToday', t.level_today)
          from public.blob_saves t where t.player = blob_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.blob_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.blob_visits v where v.player = blob_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.blob_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.blob_visits v where v.player = blob_start.player and v.seed = blob_start.seed) then
    return false;
  end if;
  update public.blob_visits v set open = false where v.player = blob_start.player and v.open;
  delete from public.blob_visits v
  where v.player = blob_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.blob_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.blob_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('power', 'heal', 'revive', 'hero', 'bonus') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.blob_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = blob_claim.player and t.seed = blob_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.blob_saves as s (player) values (blob_claim.player) on conflict on constraint blob_saves_pkey do nothing;
  update public.blob_saves s
  set power = s.power + case when right_answer and activity = 'power' then 1 else 0 end,
      heal = s.heal + case when right_answer and activity = 'heal' then 1 else 0 end,
      revive = s.revive + case when right_answer and activity = 'revive' then 1 else 0 end,
      hero = s.hero + case when right_answer and activity = 'hero' then 1 else 0 end,
      bonus = s.bonus + case when right_answer and activity = 'bonus' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = blob_claim.player;

  if done then
    update public.blob_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the stash's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by blob_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from blob_load).
create function public.blob_save(player uuid, version integer, stash jsonb)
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
    insert into public.blob_saves (player, stash) values (player, stash)
    on conflict on constraint blob_saves_pkey do nothing;
  else
    update public.blob_saves t
    set stash = blob_save.stash, version = t.version + 1, updated_at = now()
    where t.player = blob_save.player and t.version = blob_save.version;
  end if;
  return found;
end;
$$;

-- A finished level, checked and counted in one step (the row is locked, so two calls at once can't both slip through).
-- `allowed`: new levels allowed today (null: unlimited). { result, level, used }:
--   order: a floor not open yet. today: a new level but today's are used up. soon: under gap_ms since the last counted one
--   (nothing changes). ok: counted; a new level raises `level` and today's count. Replays are free.
create function public.blob_finish(player uuid, level integer, gap_ms integer, allowed integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Pacific/Auckland')::date;
  t public.blob_saves%rowtype;
  used integer;
  fresh boolean;
  outcome text := 'ok';
begin
  perform public.gem_keep_check_player(player);
  if level is null or level < 1 or level > 32 or gap_ms is null or gap_ms < 0 or allowed < 0 then
    raise exception 'That finish is not right.' using errcode = '22023';
  end if;
  insert into public.blob_saves as s (player) values (blob_finish.player) on conflict on constraint blob_saves_pkey do nothing;
  select * into t from public.blob_saves s where s.player = blob_finish.player for update;
  used := case when t.level_day = today then t.level_today else 0 end;
  fresh := blob_finish.level = t.level + 1;
  if blob_finish.level > t.level + 1 then
    outcome := 'order';
  elsif fresh and allowed is not null and used >= allowed then
    outcome := 'today';
  elsif t.last_finish_at is not null and t.last_finish_at > now() - make_interval(secs => gap_ms / 1000.0) then
    outcome := 'soon';
  else
    if fresh then
      used := used + 1;
    end if;
    update public.blob_saves s
    set finishes = s.finishes + 1,
        finish_days = s.finish_days + case when s.last_finish_day is distinct from today then 1 else 0 end,
        last_finish_day = today,
        last_finish_at = now(),
        level = case when fresh then blob_finish.level else s.level end,
        level_day = case when fresh then today else s.level_day end,
        level_today = case when fresh then used else s.level_today end,
        updated_at = now()
    where s.player = blob_finish.player
    returning * into t;
  end if;
  return jsonb_build_object('result', outcome, 'level', t.level, 'used', used);
end;
$$;

-- "Reset my turns": today's new levels back to 0.
create function public.blob_reset_turns(who uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.blob_saves t set level_today = 0 where t.player = who and t.level_today > 0;
  return case when found then 'Blob Knight' end;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column blob_enabled boolean not null default true;

create function public.teacher_set_blob(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Blob Knight setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set blob_enabled = teacher_set_blob.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits, finishes, days and floors are effort.
create function public.blob_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'blob_power_maths_right', t.power, 'blob_heal_maths_right', t.heal, 'blob_revive_maths_right', t.revive,
    'blob_hero_maths_right', t.hero, 'blob_bonus_maths_right', t.bonus,
    'blob_visits', t.visits, 'blob_days', t.days, 'blob_finishes', t.finishes, 'blob_finish_days', t.finish_days,
    'blob_floors', t.level)
    from public.blob_saves t where t.player = who),
    jsonb_build_object('blob_power_maths_right', 0, 'blob_heal_maths_right', 0, 'blob_revive_maths_right', 0,
                       'blob_hero_maths_right', 0, 'blob_bonus_maths_right', 0,
                       'blob_visits', 0, 'blob_days', 0, 'blob_finishes', 0, 'blob_finish_days', 0, 'blob_floors', 0))
$$;

create function public.blob_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.blob_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.blob_saves t
$$;

create function public.blob_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select greatest(max(v.started_at), (select t.last_finish_at from public.blob_saves t where t.player = blob_last_played.player))
  from public.blob_visits v where v.player = blob_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements, turns_reset_fn)
values ('blob', 'blob_enabled', 'public.blob_counts(uuid)', 'public.blob_point_rules()',
  'public.blob_players_list()', null, 'public.blob_last_played(uuid)', true, 'public.blob_reset_turns(uuid)');

-- What the Game boards tab ranks, from the game's own save (docs/game-guide/11-leaderboards.md).
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('blob', 'dive', 1, 'Deepest Deep Dive', '🌀', 'floors', 1, 0, false, 'blob_saves', 'stash', array['text', 'blob.save', 'deepest'], 'max', 1, 300,
   'How deep you got in one Deep Dive.'),
  ('blob', 'run', 2, 'Longest run of bops', '🥊', 'bops', 1, 0, false, 'blob_saves', 'stash', array['text', 'blob.save', 'bestRun'], 'max', 1, 20000,
   'The most bops in a row without stopping for a rest.'),
  ('blob', 'cheered', 3, 'Creatures cheered up', '💗', 'creatures', 1, 0, false, 'blob_saves', 'stash', array['text', 'blob.save', 'cheered'], 'max', 1, 500000,
   'All the grumpy creatures you have cheered up.'),
  ('blob', 'prickle', 4, 'Fastest Prickleback', '⏱️', 'time', 0.001, 1, true, 'blob_saves', 'stash', array['text', 'blob.save', 'times', '2'], 'min', 4000, 3600000,
   'Your quickest time on floor 2, Chief Prickleback.');

insert into public.achievement_measures (measure)
values ('blob_power_maths_right'), ('blob_heal_maths_right'), ('blob_revive_maths_right'), ('blob_hero_maths_right'),
       ('blob_bonus_maths_right'), ('blob_visits'), ('blob_days'), ('blob_finishes'), ('blob_finish_days'), ('blob_floors');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('blob-first', 'blob', 'First Floor', '🪜', 'blob_floors', 1, 1, 'Finish your first floor.', 1),
  ('blob-power5', 'blob', 'Mega Blob', '💪', 'blob_power_maths_right', 5, 2, 'Turn into Mega Blob 5 times.', 1),
  ('blob-revive1', 'blob', 'Pop Back', '🫧', 'blob_revive_maths_right', 1, 3, 'Pop back up after you burst.', 1),
  ('blob-bonus5', 'blob', 'Chest Opener', '🗝️', 'blob_bonus_maths_right', 5, 4, 'Open 5 golden chests.', 1),
  ('blob-level6', 'blob', 'Dragon’s Friend', '🐉', 'blob_floors', 6, 5, 'Finish 6 floors and cheer up Cinderpuff.', 2),
  ('blob-level16', 'blob', 'Halfway Down', '⛰️', 'blob_floors', 16, 6, 'Finish 16 floors.', 2),
  ('blob-hero2', 'blob', 'The Blob Squad', '🤝', 'blob_hero_maths_right', 2, 7, 'Unlock both new heroes.', 2),
  ('blob-days10', 'blob', 'Ten Days Deep', '📅', 'blob_finish_days', 10, 8, 'Finish a floor on 10 different days.', 2),
  ('blob-bonus30', 'blob', 'Golden Blob', '🏅', 'blob_bonus_maths_right', 30, 9, 'Open 30 golden chests.', 3),
  ('blob-level32', 'blob', 'All the Way Down', '🌞', 'blob_floors', 32, 10, 'Finish all 32 floors.', 3);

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
  E'''hearthlight''', E'''hearthlight'', ''blob'''
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[
  E'''hearthlight''', E'''hearthlight'', ''blob'''
]]);

-- The Progress tab's "Other games" column: floors finished (the highest level finished).
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select ps.player, ''blob'', ps.level, ps.updated_at\n'
  || E'        from public.blob_saves ps join students s on s.id = ps.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_blob_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('power', t.power, 'heal', t.heal, 'revive', t.revive, 'hero', t.hero, 'bonus', t.bonus,
                                    'visits', t.visits, 'days', t.days, 'finishes', t.finishes, 'finishDays', t.finish_days,
                                    'level', t.level, 'lastPlayed', t.updated_at)
          from public.blob_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261221053102_crayon.sql; shared/quests/kinds.ts has the same list):
--   blob-daily  finish 1 floor on 5 of 7 days      blob-total  finish 10 floors in the week
-- A level counts when the server counts the finish (replays count).
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('blob-daily', 'blob_enabled', 636, 'days', 'blob_finishes', 1),
  ('blob-total', 'blob_enabled', 637, 'total', 'blob_finishes', 10);

create function public.blob_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.finishes > old.finishes then
    perform public.quest_add(new.player, 'blob_finishes', new.finishes - old.finishes);
  end if;
  return null;
exception when others then
  raise warning 'a Blob Knight quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of finishes on public.blob_saves
for each row execute function public.blob_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Gloom Breaker Trophy, for finishing all 32 floors.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('blob-trophy', 'blob', 'Gloom Breaker Trophy', 'Finish all 32 floors in Blob Knight.', 'trophy', 'once', null, 757);

create function public.blob_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.level >= 32 and (tg_op = 'INSERT' or old.level < 32) then
    perform public.award_trophy(new.player, 'blob-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Blob Knight trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of level on public.blob_saves
for each row
execute function public.blob_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.blob_load(uuid), public.blob_open_visit(uuid), public.blob_start(uuid, text, jsonb),
  public.blob_claim(uuid, text, integer, boolean, text), public.blob_save(uuid, integer, jsonb),
  public.teacher_set_blob(boolean, uuid), public.blob_counts(uuid), public.blob_point_rules(), public.blob_players_list(),
  public.blob_last_played(uuid), public.teacher_blob_student(uuid), public.blob_quest_tally(),
  public.blob_save_trophies(), public.blob_finish(uuid, integer, integer, integer), public.blob_reset_turns(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_blob(boolean, uuid), public.teacher_blob_student(uuid) to authenticated;
grant execute on function
  public.blob_load(uuid), public.blob_open_visit(uuid), public.blob_start(uuid, text, jsonb),
  public.blob_claim(uuid, text, integer, boolean, text), public.blob_save(uuid, integer, jsonb),
  public.blob_finish(uuid, integer, integer, integer)
to service_role;
