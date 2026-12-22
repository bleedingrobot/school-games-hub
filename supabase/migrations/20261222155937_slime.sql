-- Slime Tamer (make friends with slimes in ten gates, id slime): the server side and the hub (docs/SLIME-PLAN.md).
-- Copied from Fists of Fluff (20261222143652_fluff.sql). A "level" here is one gate floor, 1 to 33.
--
-- 1. slime_saves: one row a pupil. The game's own save ({ text }: slimes, team, coins, book, settings: decides
--    nothing that counts) with its version, the tallies the server keeps as it marks answers (Wobble Powers, Friend
--    Treats, Rescues, Perfect Fusions, Golden Chests, maths sets, days with one), and the levels: the highest one finished
--    (they open strictly in order), the new ones finished today (2 a NZ day), and the finishes counted. Only the `slime`
--    server function writes it.
-- 2. slime_visits: one row a maths set (one go: five maths moments). Its seed, the questions as the server made them
--    (way A: pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits
--    over 60 days old go (the tallies stay in slime_saves).
-- 3. The switch (per class): app_settings.slime_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set),
--    the Progress tab's "Other games" block (gate floors), Unlimited today and Bonus Turns Days, "Reset my turns",
--    a class quest pair, the Wobble Heart Trophy. Not a season game.
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.slime_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  power integer not null default 0 check (power >= 0),
  treat integer not null default 0 check (treat >= 0),
  rescue integer not null default 0 check (rescue >= 0),
  fuse integer not null default 0 check (fuse >= 0),
  chest integer not null default 0 check (chest >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  level integer not null default 0 check (level between 0 and 33),
  level_day date,
  level_today integer not null default 0 check (level_today >= 0),
  finishes integer not null default 0 check (finishes >= 0),
  finish_days integer not null default 0 check (finish_days >= 0),
  last_finish_day date,
  last_finish_at timestamptz,
  updated_at timestamptz not null default now()
);

create table public.slime_visits (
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
create unique index slime_visits_seed on public.slime_visits (player, seed);
create index slime_visits_by_player on public.slime_visits (player, started_at);
create index slime_visits_open on public.slime_visits (player) where open;

alter table public.slime_saves enable row level security;
alter table public.slime_visits enable row level security;
revoke all on public.slime_saves, public.slime_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies, level, levelDay, levelToday } or null if they've never played.
create function public.slime_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('power', t.power, 'treat', t.treat, 'rescue', t.rescue, 'fuse', t.fuse,
                                                                  'chest', t.chest, 'visits', t.visits, 'days', t.days,
                                                                  'finishes', t.finishes, 'finishDays', t.finish_days),
                                    'level', t.level, 'levelDay', t.level_day, 'levelToday', t.level_today)
          from public.slime_saves t where t.player = slime_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.slime_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.slime_visits v where v.player = slime_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.slime_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.slime_visits v where v.player = slime_start.player and v.seed = slime_start.seed) then
    return false;
  end if;
  update public.slime_visits v set open = false where v.player = slime_start.player and v.open;
  delete from public.slime_visits v
  where v.player = slime_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.slime_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.slime_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('power', 'treat', 'rescue', 'fuse', 'chest') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.slime_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = slime_claim.player and t.seed = slime_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.slime_saves as s (player) values (slime_claim.player) on conflict on constraint slime_saves_pkey do nothing;
  update public.slime_saves s
  set power = s.power + case when right_answer and activity = 'power' then 1 else 0 end,
      treat = s.treat + case when right_answer and activity = 'treat' then 1 else 0 end,
      rescue = s.rescue + case when right_answer and activity = 'rescue' then 1 else 0 end,
      fuse = s.fuse + case when right_answer and activity = 'fuse' then 1 else 0 end,
      chest = s.chest + case when right_answer and activity = 'chest' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = slime_claim.player;

  if done then
    update public.slime_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the stash's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by slime_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from slime_load).
create function public.slime_save(player uuid, version integer, stash jsonb)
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
    insert into public.slime_saves (player, stash) values (player, stash)
    on conflict on constraint slime_saves_pkey do nothing;
  else
    update public.slime_saves t
    set stash = slime_save.stash, version = t.version + 1, updated_at = now()
    where t.player = slime_save.player and t.version = slime_save.version;
  end if;
  return found;
end;
$$;

-- A finished level, checked and counted in one step (the row is locked, so two calls at once can't both slip through).
-- `allowed`: new levels allowed today (null: unlimited). { result, level, used }:
--   order: a level not open yet. today: a new level but today's are used up. soon: under gap_ms since the last counted one
--   (nothing changes). ok: counted; a new level raises `level` and today's count. Replays are free.
create function public.slime_finish(player uuid, level integer, gap_ms integer, allowed integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Pacific/Auckland')::date;
  t public.slime_saves%rowtype;
  used integer;
  fresh boolean;
  outcome text := 'ok';
begin
  perform public.gem_keep_check_player(player);
  if level is null or level < 1 or level > 33 or gap_ms is null or gap_ms < 0 or allowed < 0 then
    raise exception 'That finish is not right.' using errcode = '22023';
  end if;
  insert into public.slime_saves as s (player) values (slime_finish.player) on conflict on constraint slime_saves_pkey do nothing;
  select * into t from public.slime_saves s where s.player = slime_finish.player for update;
  used := case when t.level_day = today then t.level_today else 0 end;
  fresh := slime_finish.level = t.level + 1;
  if slime_finish.level > t.level + 1 then
    outcome := 'order';
  elsif fresh and allowed is not null and used >= allowed then
    outcome := 'today';
  elsif t.last_finish_at is not null and t.last_finish_at > now() - make_interval(secs => gap_ms / 1000.0) then
    outcome := 'soon';
  else
    if fresh then
      used := used + 1;
    end if;
    update public.slime_saves s
    set finishes = s.finishes + 1,
        finish_days = s.finish_days + case when s.last_finish_day is distinct from today then 1 else 0 end,
        last_finish_day = today,
        last_finish_at = now(),
        level = case when fresh then slime_finish.level else s.level end,
        level_day = case when fresh then today else s.level_day end,
        level_today = case when fresh then used else s.level_today end,
        updated_at = now()
    where s.player = slime_finish.player
    returning * into t;
  end if;
  return jsonb_build_object('result', outcome, 'level', t.level, 'used', used);
end;
$$;

-- "Reset my turns": today's new levels back to 0.
create function public.slime_reset_turns(who uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.slime_saves t set level_today = 0 where t.player = who and t.level_today > 0;
  return case when found then 'Slime Tamer' end;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column slime_enabled boolean not null default true;

create function public.teacher_set_slime(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Slime Tamer setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set slime_enabled = teacher_set_slime.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits, finishes, days and floors are effort.
create function public.slime_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'slime_power_maths_right', t.power, 'slime_treat_maths_right', t.treat, 'slime_rescue_maths_right', t.rescue,
    'slime_fuse_maths_right', t.fuse, 'slime_chest_maths_right', t.chest,
    'slime_visits', t.visits, 'slime_days', t.days, 'slime_finishes', t.finishes, 'slime_finish_days', t.finish_days,
    'slime_floors', t.level)
    from public.slime_saves t where t.player = who),
    jsonb_build_object('slime_power_maths_right', 0, 'slime_treat_maths_right', 0, 'slime_rescue_maths_right', 0,
                       'slime_fuse_maths_right', 0, 'slime_chest_maths_right', 0,
                       'slime_visits', 0, 'slime_days', 0, 'slime_finishes', 0, 'slime_finish_days', 0, 'slime_floors', 0))
$$;

create function public.slime_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.slime_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.slime_saves t
$$;

create function public.slime_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select greatest(max(v.started_at), (select t.last_finish_at from public.slime_saves t where t.player = slime_last_played.player))
  from public.slime_visits v where v.player = slime_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements, turns_reset_fn)
values ('slime', 'slime_enabled', 'public.slime_counts(uuid)', 'public.slime_point_rules()',
  'public.slime_players_list()', null, 'public.slime_last_played(uuid)', true, 'public.slime_reset_turns(uuid)');

-- What the Game boards tab ranks, from the game's own save (docs/game-guide/11-leaderboards.md).
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('slime', 'friends', 1, 'Most kinds of slime', '🟢', 'slimes', 1, 0, false, 'slime_saves', 'stash', array['text', 'slime.save', 'friends'], 'max', 1, 200,
   'How many different slimes are in your Slime Book. There are 200.'),
  ('slime', 'strongest', 2, 'Strongest slime', '💪', 'strength', 1, 0, false, 'slime_saves', 'stash', array['text', 'slime.save', 'strongest'], 'max', 1, 100000,
   'The strength of the strongest slime you have ever had.'),
  ('slime', 'won', 3, 'Battles won', '⚔️', 'battles', 1, 0, false, 'slime_saves', 'stash', array['text', 'slime.save', 'won'], 'max', 1, 200000,
   'All the slime battles your team has won.'),
  ('slime', 'fusions', 4, 'Most fusions', '🫧', 'fusions', 1, 0, false, 'slime_saves', 'stash', array['text', 'slime.save', 'fusions'], 'max', 1, 50000,
   'How many times you have fused two slimes into a new one.');

insert into public.achievement_measures (measure)
values ('slime_power_maths_right'), ('slime_treat_maths_right'), ('slime_rescue_maths_right'), ('slime_fuse_maths_right'),
       ('slime_chest_maths_right'), ('slime_visits'), ('slime_days'), ('slime_finishes'), ('slime_finish_days'), ('slime_floors');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('slime-first', 'slime', 'First Floor', '🟢', 'slime_floors', 1, 1, 'Finish your first gate floor.', 1),
  ('slime-power5', 'slime', 'Wobble Power', '💪', 'slime_power_maths_right', 5, 2, 'Win Wobble Power 5 times.', 1),
  ('slime-rescue1', 'slime', 'Bounce Back', '💖', 'slime_rescue_maths_right', 1, 3, 'Rescue your team when it is worn out.', 1),
  ('slime-treat5', 'slime', 'Treat Time', '🧁', 'slime_treat_maths_right', 5, 4, 'Win 5 Friend Treats.', 1),
  ('slime-gate3', 'slime', 'Three Shards', '💎', 'slime_floors', 7, 5, 'Clear the first 3 gates.', 2),
  ('slime-fuse5', 'slime', 'Perfect Fuser', '🫧', 'slime_fuse_maths_right', 5, 6, 'Make 5 Perfect Fusions.', 2),
  ('slime-floor16', 'slime', 'Halfway Down', '🐸', 'slime_floors', 16, 7, 'Finish 16 gate floors.', 2),
  ('slime-days10', 'slime', 'Tamer Days', '📅', 'slime_finish_days', 10, 8, 'Finish a floor on 10 different days.', 2),
  ('slime-chest25', 'slime', 'Golden Keeper', '🎁', 'slime_chest_maths_right', 25, 9, 'Double 25 golden treasures.', 3),
  ('slime-floor33', 'slime', 'Hero of Jellyvale', '👑', 'slime_floors', 33, 10, 'Finish all 33 gate floors.', 3);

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
  E'''hearthlight''', E'''hearthlight'', ''slime'''
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[
  E'''hearthlight''', E'''hearthlight'', ''slime'''
]]);

-- The Progress tab's "Other games" column: gate floors finished.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select ps.player, ''slime'', ps.level, ps.updated_at\n'
  || E'        from public.slime_saves ps join students s on s.id = ps.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_slime_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('power', t.power, 'treat', t.treat, 'rescue', t.rescue, 'fuse', t.fuse, 'chest', t.chest,
                                    'visits', t.visits, 'days', t.days, 'finishes', t.finishes, 'finishDays', t.finish_days,
                                    'level', t.level, 'lastPlayed', t.updated_at)
          from public.slime_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261222143652_fluff.sql; shared/quests/kinds.ts has the same list):
--   slime-daily  finish 1 floor on 5 of 7 days      slime-total  finish 8 floors in the week
-- A floor counts when the server counts the finish (replays count).
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('slime-daily', 'slime_enabled', 612, 'days', 'slime_finishes', 1),
  ('slime-total', 'slime_enabled', 613, 'total', 'slime_finishes', 8);

create function public.slime_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.finishes > old.finishes then
    perform public.quest_add(new.player, 'slime_finishes', new.finishes - old.finishes);
  end if;
  return null;
exception when others then
  raise warning 'a Slime Tamer quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of finishes on public.slime_saves
for each row execute function public.slime_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Wobble Heart Trophy, for finishing all 33 floors.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('slime-trophy', 'slime', 'Wobble Heart Trophy', 'Finish all 33 gate floors in Slime Tamer.', 'trophy', 'once', null, 762);

create function public.slime_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.level >= 33 and (tg_op = 'INSERT' or old.level < 33) then
    perform public.award_trophy(new.player, 'slime-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Slime Tamer trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of level on public.slime_saves
for each row
execute function public.slime_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.slime_load(uuid), public.slime_open_visit(uuid), public.slime_start(uuid, text, jsonb),
  public.slime_claim(uuid, text, integer, boolean, text), public.slime_save(uuid, integer, jsonb),
  public.teacher_set_slime(boolean, uuid), public.slime_counts(uuid), public.slime_point_rules(), public.slime_players_list(),
  public.slime_last_played(uuid), public.teacher_slime_student(uuid), public.slime_quest_tally(),
  public.slime_save_trophies(), public.slime_finish(uuid, integer, integer, integer), public.slime_reset_turns(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_slime(boolean, uuid), public.teacher_slime_student(uuid) to authenticated;
grant execute on function
  public.slime_load(uuid), public.slime_open_visit(uuid), public.slime_start(uuid, text, jsonb),
  public.slime_claim(uuid, text, integer, boolean, text), public.slime_save(uuid, integer, jsonb),
  public.slime_finish(uuid, integer, integer, integer)
to service_role;
