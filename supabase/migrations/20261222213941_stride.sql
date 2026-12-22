-- Iron Stride (3D walking-mech game: 20 missions over five places; from Ron Sissons's MIT Iron Stride, id stride): the
-- server side and the hub. Copied from Saucer Snatch (20261222203858_saucer.sql).
--
-- 1. stride_saves: one row a pupil. The game's own save ({ text }: stars, cogs, upgrades, looks, the Robot File, bests:
--    decides nothing that counts) with its version, the tallies the server keeps as it marks answers (Overdrives, emergency repairs,
--    gold stars, looks won, maths sets finished, days with one) and missions finished (counted at most one every 25 seconds, and
--    NZ days with one). Only the `stride` server function writes it.
-- 2. stride_visits: one row a maths set (five maths moments). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in stride_saves).
-- 3. The switch (per class): app_settings.stride_enabled (on to start).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set), the
--    Progress tab's "Other games" block, a class quest pair (missions finished), the Golden Stride Trophy. Not a season game.
-- 5. One new mission a NZ day after the first three: the count lives in the game's own save, the server sends today's
--    allowance from settings_of (2 on a Double Turns Day, none on an Unlimited today day), so the game joins the teacher's
--    Unlimited today list and the Century Chest Bonus Turns Day list (mirrors UNLIMITED_GAMES in shared/unlimited.ts).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.stride_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  power integer not null default 0 check (power >= 0),
  rescue integer not null default 0 check (rescue >= 0),
  star integer not null default 0 check (star >= 0),
  unlock integer not null default 0 check (unlock >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  finishes integer not null default 0 check (finishes >= 0),
  finish_days integer not null default 0 check (finish_days >= 0),
  last_finish_at timestamptz,
  last_finish_day date,
  updated_at timestamptz not null default now()
);

create table public.stride_visits (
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
create unique index stride_visits_seed on public.stride_visits (player, seed);
create index stride_visits_by_player on public.stride_visits (player, started_at);
create index stride_visits_open on public.stride_visits (player) where open;

alter table public.stride_saves enable row level security;
alter table public.stride_visits enable row level security;
revoke all on public.stride_saves, public.stride_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies } or null if they've never played.
create function public.stride_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('power', t.power, 'rescue', t.rescue, 'star', t.star, 'unlock', t.unlock,
                                                                  'visits', t.visits, 'days', t.days,
                                                                  'finishes', t.finishes, 'finishDays', t.finish_days))
          from public.stride_saves t where t.player = stride_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.stride_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.stride_visits v where v.player = stride_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.stride_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.stride_visits v where v.player = stride_start.player and v.seed = stride_start.seed) then
    return false;
  end if;
  update public.stride_visits v set open = false where v.player = stride_start.player and v.open;
  delete from public.stride_visits v
  where v.player = stride_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.stride_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.stride_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('power', 'rescue', 'star', 'unlock') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.stride_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = stride_claim.player and t.seed = stride_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.stride_saves as s (player) values (stride_claim.player) on conflict on constraint stride_saves_pkey do nothing;
  update public.stride_saves s
  set power = s.power + case when right_answer and activity = 'power' then 1 else 0 end,
      rescue = s.rescue + case when right_answer and activity = 'rescue' then 1 else 0 end,
      star = s.star + case when right_answer and activity = 'star' then 1 else 0 end,
      unlock = s.unlock + case when right_answer and activity = 'unlock' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = stride_claim.player;

  if done then
    update public.stride_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the game's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by stride_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from stride_load).
create function public.stride_save(player uuid, version integer, stash jsonb)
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
    insert into public.stride_saves (player, stash) values (player, stash)
    on conflict on constraint stride_saves_pkey do nothing;
  else
    update public.stride_saves t
    set stash = stride_save.stash, version = t.version + 1, updated_at = now()
    where t.player = stride_save.player and t.version = stride_save.version;
  end if;
  return found;
end;
$$;

-- Counts a finished mission if the last counted one was at least gap_ms ago, and the NZ day.
-- False: too soon (the server function sends 25 000 ms).
create function public.stride_finish(player uuid, gap_ms integer)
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
  insert into public.stride_saves as s (player) values (stride_finish.player) on conflict on constraint stride_saves_pkey do nothing;
  update public.stride_saves s
  set finishes = s.finishes + 1,
      finish_days = s.finish_days + case when s.last_finish_day is distinct from today then 1 else 0 end,
      last_finish_day = today,
      last_finish_at = now(),
      updated_at = now()
  where s.player = stride_finish.player
    and (s.last_finish_at is null or s.last_finish_at <= now() - make_interval(secs => gap_ms / 1000.0));
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column stride_enabled boolean not null default true;

create function public.teacher_set_stride(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Iron Stride setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set stride_enabled = teacher_set_stride.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits, finishes and days are effort.
create function public.stride_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'stride_power_maths_right', t.power, 'stride_rescue_maths_right', t.rescue, 'stride_star_maths_right', t.star,
    'stride_unlock_maths_right', t.unlock,
    'stride_visits', t.visits, 'stride_finishes', t.finishes, 'stride_finish_days', t.finish_days)
    from public.stride_saves t where t.player = who),
    jsonb_build_object('stride_power_maths_right', 0, 'stride_rescue_maths_right', 0, 'stride_star_maths_right', 0,
                       'stride_unlock_maths_right', 0,
                       'stride_visits', 0, 'stride_finishes', 0, 'stride_finish_days', 0))
$$;

create function public.stride_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.stride_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.stride_saves t
$$;

create function public.stride_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select greatest(max(v.started_at), (select t.last_finish_at from public.stride_saves t where t.player = stride_last_played.player))
  from public.stride_visits v where v.player = stride_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('stride', 'stride_enabled', 'public.stride_counts(uuid)', 'public.stride_point_rules()',
  'public.stride_players_list()', null, 'public.stride_last_played(uuid)', true);

-- Best scores on the game's board (20261222112455_game_bests.sql), read from the game's own save.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('stride', 'rush', 1, 'Best Robot Rush', '🤖', 'points', 1, 0, false, 'stride_saves', 'stash', array['text', 'stride.save', 'rush', 'score'], 'max', 1, 10000000,
   'Your top score in one Robot Rush.'),
  ('stride', 'wave', 2, 'Highest wave', '🌊', 'waves', 1, 0, false, 'stride_saves', 'stash', array['text', 'stride.save', 'rush', 'wave'], 'max', 1, 500,
   'The furthest you have got in a Robot Rush.'),
  ('stride', 'beaten', 3, 'Robots beaten', '💥', 'robots', 1, 0, false, 'stride_saves', 'stash', array['text', 'stride.save', 'beaten'], 'max', 1, 10000000,
   'Every robot you have ever stopped.'),
  ('stride', 'cogs', 4, 'Golden cogs found', '🟡', 'cogs', 1, 0, false, 'stride_saves', 'stash', array['text', 'stride.save', 'found', '*'], 'count', 1, 25,
   'Five are hidden in every place.');

insert into public.achievement_measures (measure)
values ('stride_power_maths_right'), ('stride_rescue_maths_right'), ('stride_star_maths_right'), ('stride_unlock_maths_right'),
       ('stride_visits'), ('stride_finishes'), ('stride_finish_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('stride-first', 'stride', 'First Stride', '🥾', 'stride_finishes', 1, 1, 'Finish your first mission.', 1),
  ('stride-star3', 'stride', 'Golden Gears', '⭐', 'stride_star_maths_right', 3, 2, 'Win 3 gold stars.', 1),
  ('stride-power5', 'stride', 'Overdriver', '⚡', 'stride_power_maths_right', 5, 3, 'Win Overdrive 5 times.', 1),
  ('stride-rescue1', 'stride', 'Quick Fix', '🔧', 'stride_rescue_maths_right', 1, 4, 'Win an emergency repair with a right answer.', 1),
  ('stride-unlock3', 'stride', 'Fresh Paint', '🎨', 'stride_unlock_maths_right', 3, 5, 'Win 3 new paints, lasers or hats.', 2),
  ('stride-finishes25', 'stride', 'Long March', '🤖', 'stride_finishes', 25, 6, 'Finish 25 missions.', 2),
  ('stride-days10', 'stride', 'Ten Day Trek', '📅', 'stride_finish_days', 10, 7, 'Finish a mission on 10 different days.', 2),
  ('stride-star20', 'stride', 'Star Pilot', '🌟', 'stride_star_maths_right', 20, 8, 'Win all 20 gold stars.', 3),
  ('stride-unlock14', 'stride', 'Full Garage', '👑', 'stride_unlock_maths_right', 14, 9, 'Win all 14 new paints, lasers and hats.', 3);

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

-- The Progress tab's "Other games" column: missions finished.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select pb.player, ''stride'', pb.finishes, pb.updated_at\n'
  || E'        from public.stride_saves pb join students s on s.id = pb.player\n'
]]);

-- One new mission a day: Unlimited today (the teacher's list) and the Century Chest Bonus Turns Day list.
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'(''dragon-maths'', ',
  E'(''dragon-maths'', ''stride'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''stride''']]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_stride_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('power', t.power, 'rescue', t.rescue, 'star', t.star, 'unlock', t.unlock,
                                    'visits', t.visits, 'days', t.days, 'finishes', t.finishes, 'finishDays', t.finish_days,
                                    'lastPlayed', t.updated_at)
          from public.stride_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261221053102_crayon.sql; shared/quests/kinds.ts has the same list):
--   stride-daily  finish 2 missions on 5 of 7 days      stride-total  finish 12 missions in the week
-- A mission counts when stride_finish counts it (won or not, Robot Rush too; at most one every 25 seconds).
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('stride-daily', 'stride_enabled', 812, 'days', 'stride_finishes', 2),
  ('stride-total', 'stride_enabled', 813, 'total', 'stride_finishes', 12);

create function public.stride_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.finishes > coalesce(old.finishes, 0) then
    perform public.quest_add(new.player, 'stride_finishes', new.finishes - coalesce(old.finishes, 0));
  end if;
  return null;
exception when others then
  raise warning 'an Iron Stride quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of finishes on public.stride_saves
for each row execute function public.stride_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Stride Trophy, for finishing a mission on 20 different NZ days.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('stride-trophy', 'stride', 'Golden Stride Trophy', 'Finish a mission on 20 different days.', 'trophy', 'once', null, 812);

create function public.stride_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and (tg_op = 'INSERT' or old.finish_days < 20) then
    perform public.award_trophy(new.player, 'stride-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'an Iron Stride trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of finish_days on public.stride_saves
for each row
execute function public.stride_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.stride_load(uuid), public.stride_open_visit(uuid), public.stride_start(uuid, text, jsonb),
  public.stride_claim(uuid, text, integer, boolean, text), public.stride_save(uuid, integer, jsonb), public.stride_finish(uuid, integer),
  public.teacher_set_stride(boolean, uuid), public.stride_counts(uuid), public.stride_point_rules(), public.stride_players_list(),
  public.stride_last_played(uuid), public.teacher_stride_student(uuid), public.stride_quest_tally(),
  public.stride_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_stride(boolean, uuid), public.teacher_stride_student(uuid) to authenticated;
grant execute on function
  public.stride_load(uuid), public.stride_open_visit(uuid), public.stride_start(uuid, text, jsonb),
  public.stride_claim(uuid, text, integer, boolean, text), public.stride_save(uuid, integer, jsonb), public.stride_finish(uuid, integer)
to service_role;
