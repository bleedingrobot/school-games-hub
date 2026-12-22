-- Bumper Car Battle (bumper cars on 8 rinks, id bumper): the server side and the hub (docs/BUMPER-PLAN.md).
-- Copied from Blob Knight (20261222194829_blob.sql). A level is one battle.
--
-- 1. bumper_saves: one row a pupil. The game's own save ({ text }: stars, coins, garage steps, drivers, best Bash-a-thon:
--    decides nothing that counts) with its version, the tallies the server keeps as it marks answers (Super Bumpers, rubber
--    rings, lucky starts, drivers unlocked, golden chests, maths sets, days with one), and the levels: the highest one finished
--    (they open strictly in order), the new ones finished today (2 a NZ day), and the finishes counted. Only the `bumper`
--    server function writes it.
-- 2. bumper_visits: one row a maths set (one go: five maths moments). Its seed, the questions as the server made them
--    (way A: pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits
--    over 60 days old go (the tallies stay in bumper_saves).
-- 3. The switch (per class): app_settings.bumper_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set),
--    the Progress tab's "Other games" block (battles won), Unlimited today and Bonus Turns Days, "Reset my turns",
--    a class quest pair, the Golden Bumper Trophy. Not a season game.
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.bumper_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  super integer not null default 0 check (super >= 0),
  rescue integer not null default 0 check (rescue >= 0),
  lucky integer not null default 0 check (lucky >= 0),
  car integer not null default 0 check (car >= 0),
  prize integer not null default 0 check (prize >= 0),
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

create table public.bumper_visits (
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
create unique index bumper_visits_seed on public.bumper_visits (player, seed);
create index bumper_visits_by_player on public.bumper_visits (player, started_at);
create index bumper_visits_open on public.bumper_visits (player) where open;

alter table public.bumper_saves enable row level security;
alter table public.bumper_visits enable row level security;
revoke all on public.bumper_saves, public.bumper_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies, level, levelDay, levelToday } or null if they've never played.
create function public.bumper_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('super', t.super, 'rescue', t.rescue, 'lucky', t.lucky, 'car', t.car,
                                                                  'prize', t.prize, 'visits', t.visits, 'days', t.days,
                                                                  'finishes', t.finishes, 'finishDays', t.finish_days),
                                    'level', t.level, 'levelDay', t.level_day, 'levelToday', t.level_today)
          from public.bumper_saves t where t.player = bumper_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.bumper_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.bumper_visits v where v.player = bumper_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.bumper_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.bumper_visits v where v.player = bumper_start.player and v.seed = bumper_start.seed) then
    return false;
  end if;
  update public.bumper_visits v set open = false where v.player = bumper_start.player and v.open;
  delete from public.bumper_visits v
  where v.player = bumper_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.bumper_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.bumper_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('super', 'rescue', 'lucky', 'car', 'prize') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.bumper_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = bumper_claim.player and t.seed = bumper_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.bumper_saves as s (player) values (bumper_claim.player) on conflict on constraint bumper_saves_pkey do nothing;
  update public.bumper_saves s
  set super = s.super + case when right_answer and activity = 'super' then 1 else 0 end,
      rescue = s.rescue + case when right_answer and activity = 'rescue' then 1 else 0 end,
      lucky = s.lucky + case when right_answer and activity = 'lucky' then 1 else 0 end,
      car = s.car + case when right_answer and activity = 'car' then 1 else 0 end,
      prize = s.prize + case when right_answer and activity = 'prize' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = bumper_claim.player;

  if done then
    update public.bumper_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the stash's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by bumper_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from bumper_load).
create function public.bumper_save(player uuid, version integer, stash jsonb)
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
    insert into public.bumper_saves (player, stash) values (player, stash)
    on conflict on constraint bumper_saves_pkey do nothing;
  else
    update public.bumper_saves t
    set stash = bumper_save.stash, version = t.version + 1, updated_at = now()
    where t.player = bumper_save.player and t.version = bumper_save.version;
  end if;
  return found;
end;
$$;

-- A finished level, checked and counted in one step (the row is locked, so two calls at once can't both slip through).
-- `allowed`: new levels allowed today (null: unlimited). { result, level, used }:
--   order: a battle not open yet. today: a new level but today's are used up. soon: under gap_ms since the last counted one
--   (nothing changes). ok: counted; a new level raises `level` and today's count. Replays are free.
create function public.bumper_finish(player uuid, level integer, gap_ms integer, allowed integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Pacific/Auckland')::date;
  t public.bumper_saves%rowtype;
  used integer;
  fresh boolean;
  outcome text := 'ok';
begin
  perform public.gem_keep_check_player(player);
  if level is null or level < 1 or level > 32 or gap_ms is null or gap_ms < 0 or allowed < 0 then
    raise exception 'That finish is not right.' using errcode = '22023';
  end if;
  insert into public.bumper_saves as s (player) values (bumper_finish.player) on conflict on constraint bumper_saves_pkey do nothing;
  select * into t from public.bumper_saves s where s.player = bumper_finish.player for update;
  used := case when t.level_day = today then t.level_today else 0 end;
  fresh := bumper_finish.level = t.level + 1;
  if bumper_finish.level > t.level + 1 then
    outcome := 'order';
  elsif fresh and allowed is not null and used >= allowed then
    outcome := 'today';
  elsif t.last_finish_at is not null and t.last_finish_at > now() - make_interval(secs => gap_ms / 1000.0) then
    outcome := 'soon';
  else
    if fresh then
      used := used + 1;
    end if;
    update public.bumper_saves s
    set finishes = s.finishes + 1,
        finish_days = s.finish_days + case when s.last_finish_day is distinct from today then 1 else 0 end,
        last_finish_day = today,
        last_finish_at = now(),
        level = case when fresh then bumper_finish.level else s.level end,
        level_day = case when fresh then today else s.level_day end,
        level_today = case when fresh then used else s.level_today end,
        updated_at = now()
    where s.player = bumper_finish.player
    returning * into t;
  end if;
  return jsonb_build_object('result', outcome, 'level', t.level, 'used', used);
end;
$$;

-- "Reset my turns": today's new levels back to 0.
create function public.bumper_reset_turns(who uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.bumper_saves t set level_today = 0 where t.player = who and t.level_today > 0;
  return case when found then 'Bumper Car Battle' end;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column bumper_enabled boolean not null default true;

create function public.teacher_set_bumper(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Bumper Car Battle setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set bumper_enabled = teacher_set_bumper.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits, finishes, days and battles are effort.
create function public.bumper_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'bumper_super_maths_right', t.super, 'bumper_rescue_maths_right', t.rescue, 'bumper_lucky_maths_right', t.lucky,
    'bumper_car_maths_right', t.car, 'bumper_prize_maths_right', t.prize,
    'bumper_visits', t.visits, 'bumper_days', t.days, 'bumper_finishes', t.finishes, 'bumper_finish_days', t.finish_days,
    'bumper_battles', t.level)
    from public.bumper_saves t where t.player = who),
    jsonb_build_object('bumper_super_maths_right', 0, 'bumper_rescue_maths_right', 0, 'bumper_lucky_maths_right', 0,
                       'bumper_car_maths_right', 0, 'bumper_prize_maths_right', 0,
                       'bumper_visits', 0, 'bumper_days', 0, 'bumper_finishes', 0, 'bumper_finish_days', 0, 'bumper_battles', 0))
$$;

create function public.bumper_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.bumper_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.bumper_saves t
$$;

create function public.bumper_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select greatest(max(v.started_at), (select t.last_finish_at from public.bumper_saves t where t.player = bumper_last_played.player))
  from public.bumper_visits v where v.player = bumper_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements, turns_reset_fn)
values ('bumper', 'bumper_enabled', 'public.bumper_counts(uuid)', 'public.bumper_point_rules()',
  'public.bumper_players_list()', null, 'public.bumper_last_played(uuid)', true, 'public.bumper_reset_turns(uuid)');

-- What the Game boards tab ranks, from the game's own save (docs/game-guide/11-leaderboards.md).
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('bumper', 'bash', 1, 'Most splashes in a Bash-a-thon', '💥', 'splashes', 1, 0, false, 'bumper_saves', 'stash', array['text', 'bumper.save', 'bestBash'], 'max', 1, 2000,
   'The most cars you have splashed in one Bash-a-thon.'),
  ('bumper', 'longest', 2, 'Longest Bash-a-thon', '🛟', 'time', 1, 0, false, 'bumper_saves', 'stash', array['text', 'bumper.save', 'longest'], 'max', 5, 7200,
   'The longest you have stayed on the rink in one Bash-a-thon.'),
  ('bumper', 'splashes', 3, 'Cars splashed', '🌊', 'cars', 1, 0, false, 'bumper_saves', 'stash', array['text', 'bumper.save', 'splashes'], 'max', 1, 500000,
   'All the cars you have ever bumped into the water.'),
  ('bumper', 'duchess', 4, 'Fastest Duchess Quack', '⏱️', 'time', 0.001, 1, true, 'bumper_saves', 'stash', array['text', 'bumper.save', 'times', '4'], 'min', 4000, 3600000,
   'Your quickest win in battle 4, against Duchess Quack.');

insert into public.achievement_measures (measure)
values ('bumper_super_maths_right'), ('bumper_rescue_maths_right'), ('bumper_lucky_maths_right'), ('bumper_car_maths_right'),
       ('bumper_prize_maths_right'), ('bumper_visits'), ('bumper_days'), ('bumper_finishes'), ('bumper_finish_days'), ('bumper_battles');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('bumper-first', 'bumper', 'First Splash', '🚗', 'bumper_battles', 1, 1, 'Win your first battle.', 1),
  ('bumper-super5', 'bumper', 'Super Bumper', '💥', 'bumper_super_maths_right', 5, 2, 'Win Super Bumper 5 times.', 1),
  ('bumper-rescue1', 'bumper', 'Back in the Race', '🛟', 'bumper_rescue_maths_right', 1, 3, 'Get back on the rink with a rubber ring.', 1),
  ('bumper-lucky5', 'bumper', 'Lucky Dip', '🎁', 'bumper_lucky_maths_right', 5, 4, 'Win 5 lucky starts.', 1),
  ('bumper-battle4', 'bumper', 'Duck Pond Champion', '🦆', 'bumper_battles', 4, 5, 'Win 4 battles and beat Duchess Quack.', 1),
  ('bumper-battle16', 'bumper', 'Halfway Round', '🌋', 'bumper_battles', 16, 6, 'Win 16 battles.', 2),
  ('bumper-car9', 'bumper', 'Full Grid', '🏎️', 'bumper_car_maths_right', 9, 7, 'Unlock all 9 new drivers.', 2),
  ('bumper-days10', 'bumper', 'Ten Day Driver', '📅', 'bumper_finish_days', 10, 8, 'Win a battle on 10 different days.', 2),
  ('bumper-prize30', 'bumper', 'Coin Doubler', '🪙', 'bumper_prize_maths_right', 30, 9, 'Double your coins 30 times.', 3),
  ('bumper-battle32', 'bumper', 'Bumper Champion', '👑', 'bumper_battles', 32, 10, 'Win all 32 battles and beat King Bump.', 3);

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
  E'''hearthlight''', E'''hearthlight'', ''bumper'''
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[
  E'''hearthlight''', E'''hearthlight'', ''bumper'''
]]);

-- The Progress tab's "Other games" column: battles won (the highest level finished).
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select ps.player, ''bumper'', ps.level, ps.updated_at\n'
  || E'        from public.bumper_saves ps join students s on s.id = ps.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_bumper_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('super', t.super, 'rescue', t.rescue, 'lucky', t.lucky, 'car', t.car, 'prize', t.prize,
                                    'visits', t.visits, 'days', t.days, 'finishes', t.finishes, 'finishDays', t.finish_days,
                                    'level', t.level, 'lastPlayed', t.updated_at)
          from public.bumper_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261221053102_crayon.sql; shared/bumper/hub.ts has the same two):
--   bumper-daily  win 2 battles on 5 of 7 days      bumper-total  win 12 battles in the week
-- A level counts when the server counts the finish (replays count).
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('bumper-daily', 'bumper_enabled', 680, 'days', 'bumper_finishes', 2),
  ('bumper-total', 'bumper_enabled', 681, 'total', 'bumper_finishes', 12);

create function public.bumper_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.finishes > old.finishes then
    perform public.quest_add(new.player, 'bumper_finishes', new.finishes - old.finishes);
  end if;
  return null;
exception when others then
  raise warning 'a Bumper Car Battle quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of finishes on public.bumper_saves
for each row execute function public.bumper_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Bumper Trophy, for winning all 32 battles.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('bumper-trophy', 'bumper', 'Golden Bumper Trophy', 'Win all 32 battles in Bumper Car Battle.', 'trophy', 'once', null, 800);

create function public.bumper_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.level >= 32 and (tg_op = 'INSERT' or old.level < 32) then
    perform public.award_trophy(new.player, 'bumper-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Bumper Car Battle trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of level on public.bumper_saves
for each row
execute function public.bumper_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.bumper_load(uuid), public.bumper_open_visit(uuid), public.bumper_start(uuid, text, jsonb),
  public.bumper_claim(uuid, text, integer, boolean, text), public.bumper_save(uuid, integer, jsonb),
  public.teacher_set_bumper(boolean, uuid), public.bumper_counts(uuid), public.bumper_point_rules(), public.bumper_players_list(),
  public.bumper_last_played(uuid), public.teacher_bumper_student(uuid), public.bumper_quest_tally(),
  public.bumper_save_trophies(), public.bumper_finish(uuid, integer, integer, integer), public.bumper_reset_turns(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_bumper(boolean, uuid), public.teacher_bumper_student(uuid) to authenticated;
grant execute on function
  public.bumper_load(uuid), public.bumper_open_visit(uuid), public.bumper_start(uuid, text, jsonb),
  public.bumper_claim(uuid, text, integer, boolean, text), public.bumper_save(uuid, integer, jsonb),
  public.bumper_finish(uuid, integer, integer, integer)
to service_role;
