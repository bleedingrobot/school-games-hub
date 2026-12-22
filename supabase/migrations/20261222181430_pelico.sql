-- Pelico Mania (springy trials bike with a pelican rider, 56 stages in six worlds; from Bukati's MIT Pelico Mania, id
-- pelico): the server side and the hub. Copied from Extreme Ski Jumping (20261222172359_skijump.sql).
--
-- 1. pelico_saves: one row a pupil. The game's own save ({ text }: stars, bikes, bests: decides nothing that counts) with
--    its version, the tallies the server keeps as it marks answers (super wings, helmet rescues, gold stars and bikes won, maths
--    sets finished, days with one) and goes finished (counted at most one every 20 seconds, and NZ days with one). Only
--    the `pelico` server function writes it.
-- 2. pelico_visits: one row a maths set (five maths moments). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in pelico_saves).
-- 3. The switch (per class): app_settings.pelico_enabled (on to start).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set), the
--    Progress tab's "Other games" block, a class quest pair (goes finished), the Golden Fish Trophy. Not a season game.
-- 5. Three new stages a NZ day after the first four: the count lives in the game's own save, the server sends today's
--    allowance from settings_of (6 on a Double Turns Day, none on an Unlimited today day), so the game joins the teacher's
--    Unlimited today list and the Century Chest Bonus Turns Day list (mirrors UNLIMITED_GAMES in shared/unlimited.ts).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.pelico_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  wings integer not null default 0 check (wings >= 0),
  rescue integer not null default 0 check (rescue >= 0),
  star integer not null default 0 check (star >= 0),
  ride integer not null default 0 check (ride >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  finishes integer not null default 0 check (finishes >= 0),
  finish_days integer not null default 0 check (finish_days >= 0),
  last_finish_at timestamptz,
  last_finish_day date,
  updated_at timestamptz not null default now()
);

create table public.pelico_visits (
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
create unique index pelico_visits_seed on public.pelico_visits (player, seed);
create index pelico_visits_by_player on public.pelico_visits (player, started_at);
create index pelico_visits_open on public.pelico_visits (player) where open;

alter table public.pelico_saves enable row level security;
alter table public.pelico_visits enable row level security;
revoke all on public.pelico_saves, public.pelico_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies } or null if they've never played.
create function public.pelico_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('wings', t.wings, 'rescue', t.rescue, 'star', t.star, 'ride', t.ride,
                                                                  'visits', t.visits, 'days', t.days,
                                                                  'finishes', t.finishes, 'finishDays', t.finish_days))
          from public.pelico_saves t where t.player = pelico_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.pelico_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.pelico_visits v where v.player = pelico_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.pelico_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.pelico_visits v where v.player = pelico_start.player and v.seed = pelico_start.seed) then
    return false;
  end if;
  update public.pelico_visits v set open = false where v.player = pelico_start.player and v.open;
  delete from public.pelico_visits v
  where v.player = pelico_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.pelico_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.pelico_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('wings', 'rescue', 'star', 'ride') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.pelico_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = pelico_claim.player and t.seed = pelico_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.pelico_saves as s (player) values (pelico_claim.player) on conflict on constraint pelico_saves_pkey do nothing;
  update public.pelico_saves s
  set wings = s.wings + case when right_answer and activity = 'wings' then 1 else 0 end,
      rescue = s.rescue + case when right_answer and activity = 'rescue' then 1 else 0 end,
      star = s.star + case when right_answer and activity = 'star' then 1 else 0 end,
      ride = s.ride + case when right_answer and activity = 'ride' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = pelico_claim.player;

  if done then
    update public.pelico_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the game's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by pelico_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from pelico_load).
create function public.pelico_save(player uuid, version integer, stash jsonb)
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
    insert into public.pelico_saves (player, stash) values (player, stash)
    on conflict on constraint pelico_saves_pkey do nothing;
  else
    update public.pelico_saves t
    set stash = pelico_save.stash, version = t.version + 1, updated_at = now()
    where t.player = pelico_save.player and t.version = pelico_save.version;
  end if;
  return found;
end;
$$;

-- Counts a finished go if the last counted one was at least gap_ms ago, and the NZ day.
-- False: too soon (the server function sends 20 000 ms).
create function public.pelico_finish(player uuid, gap_ms integer)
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
  insert into public.pelico_saves as s (player) values (pelico_finish.player) on conflict on constraint pelico_saves_pkey do nothing;
  update public.pelico_saves s
  set finishes = s.finishes + 1,
      finish_days = s.finish_days + case when s.last_finish_day is distinct from today then 1 else 0 end,
      last_finish_day = today,
      last_finish_at = now(),
      updated_at = now()
  where s.player = pelico_finish.player
    and (s.last_finish_at is null or s.last_finish_at <= now() - make_interval(secs => gap_ms / 1000.0));
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column pelico_enabled boolean not null default true;

create function public.teacher_set_pelico(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Pelico Mania setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set pelico_enabled = teacher_set_pelico.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits, finishes and days are effort.
create function public.pelico_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'pelico_wings_maths_right', t.wings, 'pelico_rescue_maths_right', t.rescue, 'pelico_star_maths_right', t.star,
    'pelico_ride_maths_right', t.ride,
    'pelico_visits', t.visits, 'pelico_finishes', t.finishes, 'pelico_finish_days', t.finish_days)
    from public.pelico_saves t where t.player = who),
    jsonb_build_object('pelico_wings_maths_right', 0, 'pelico_rescue_maths_right', 0, 'pelico_star_maths_right', 0,
                       'pelico_ride_maths_right', 0,
                       'pelico_visits', 0, 'pelico_finishes', 0, 'pelico_finish_days', 0))
$$;

create function public.pelico_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.pelico_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.pelico_saves t
$$;

create function public.pelico_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select greatest(max(v.started_at), (select t.last_finish_at from public.pelico_saves t where t.player = pelico_last_played.player))
  from public.pelico_visits v where v.player = pelico_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('pelico', 'pelico_enabled', 'public.pelico_counts(uuid)', 'public.pelico_point_rules()',
  'public.pelico_players_list()', null, 'public.pelico_last_played(uuid)', true);

-- Best scores on the game's board (20261222112455_game_bests.sql), read from the game's own save.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('pelico', 'rush', 1, 'Fish Rush', '🐟', 'm', 1, 0, false, 'pelico_saves', 'stash', array['text', 'pelico.save', 'rush'], 'max', 1, 9000,
   'The furthest you have ridden in one Fish Rush.'),
  ('pelico', 'pier', 2, 'Pelican Pier', '⏱️', 'time', 1, 1, true, 'pelico_saves', 'stash', array['text', 'pelico.save', 'best', '0'], 'min', 8, 600,
   'Your fastest ride on the first stage, Pelican Pier.'),
  ('pelico', 'flips', 3, 'Flips', '🤸', 'flips', 1, 0, false, 'pelico_saves', 'stash', array['text', 'pelico.save', 'flips'], 'max', 1, 1000000,
   'All the flips you have done in the air.');

insert into public.achievement_measures (measure)
values ('pelico_wings_maths_right'), ('pelico_rescue_maths_right'), ('pelico_star_maths_right'), ('pelico_ride_maths_right'),
       ('pelico_visits'), ('pelico_finishes'), ('pelico_finish_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('pelico-first', 'pelico', 'First Ride', '🚲', 'pelico_finishes', 1, 1, 'Finish your first go on a stage.', 1),
  ('pelico-star3', 'pelico', 'Golden Rider', '⭐', 'pelico_star_maths_right', 3, 2, 'Win 3 gold stars.', 1),
  ('pelico-wings5', 'pelico', 'Super Flapper', '🪽', 'pelico_wings_maths_right', 5, 3, 'Win the super wings 5 times.', 1),
  ('pelico-rescue1', 'pelico', 'Tough Helmet', '⛑️', 'pelico_rescue_maths_right', 1, 4, 'Win more helmets with a right answer.', 1),
  ('pelico-ride3', 'pelico', 'Bike Collector', '🔧', 'pelico_ride_maths_right', 3, 5, 'Win 3 new bikes.', 2),
  ('pelico-finishes25', 'pelico', 'Fish Finder', '🐟', 'pelico_finishes', 25, 6, 'Finish 25 goes.', 2),
  ('pelico-days10', 'pelico', 'Ten Day Rider', '📅', 'pelico_finish_days', 10, 7, 'Finish a go on 10 different days.', 2),
  ('pelico-star56', 'pelico', 'All That Glitters', '🌟', 'pelico_star_maths_right', 56, 8, 'Win all 56 gold stars.', 3),
  ('pelico-ride11', 'pelico', 'Full Garage', '🏍️', 'pelico_ride_maths_right', 11, 9, 'Win all 11 new bikes.', 3);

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
  || E'      select sj.player, ''pelico'', sj.finishes, sj.updated_at\n'
  || E'        from public.pelico_saves sj join students s on s.id = sj.player\n'
]]);

-- Three new stages a day: Unlimited today (the teacher's list) and the Century Chest Bonus Turns Day list
-- (both by exact edit, so games going live the same week don't undo each other).
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'(''dragon-maths'', ',
  E'(''dragon-maths'', ''pelico'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[
  E'''dragon-maths''', E'''dragon-maths'', ''pelico'''
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_pelico_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('wings', t.wings, 'rescue', t.rescue, 'star', t.star, 'ride', t.ride,
                                    'visits', t.visits, 'days', t.days, 'finishes', t.finishes, 'finishDays', t.finish_days,
                                    'lastPlayed', t.updated_at)
          from public.pelico_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261222150504_pingpong.sql; shared/quests/kinds.ts has the same list):
--   pelico-daily  finish 2 goes on 5 of 7 days      pelico-total  finish 12 goes in the week
-- A go counts when pelico_finish counts it (finished or not, Fish Rush too; at most one every 20 seconds).
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('pelico-daily', 'pelico_enabled', 550, 'days', 'pelico_finishes', 2),
  ('pelico-total', 'pelico_enabled', 551, 'total', 'pelico_finishes', 12);

create function public.pelico_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.finishes > coalesce(old.finishes, 0) then
    perform public.quest_add(new.player, 'pelico_finishes', new.finishes - coalesce(old.finishes, 0));
  end if;
  return null;
exception when others then
  raise warning 'a Pelico Mania quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of finishes on public.pelico_saves
for each row execute function public.pelico_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Fish Trophy, for finishing a go on 20 different NZ days.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('pelico-trophy', 'pelico', 'Golden Fish Trophy', 'Finish a go on 20 different days.', 'trophy', 'once', null, 762);

create function public.pelico_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and (tg_op = 'INSERT' or old.finish_days < 20) then
    perform public.award_trophy(new.player, 'pelico-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Pelico Mania trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of finish_days on public.pelico_saves
for each row
execute function public.pelico_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.pelico_load(uuid), public.pelico_open_visit(uuid), public.pelico_start(uuid, text, jsonb),
  public.pelico_claim(uuid, text, integer, boolean, text), public.pelico_save(uuid, integer, jsonb), public.pelico_finish(uuid, integer),
  public.teacher_set_pelico(boolean, uuid), public.pelico_counts(uuid), public.pelico_point_rules(), public.pelico_players_list(),
  public.pelico_last_played(uuid), public.teacher_pelico_student(uuid), public.pelico_quest_tally(),
  public.pelico_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_pelico(boolean, uuid), public.teacher_pelico_student(uuid) to authenticated;
grant execute on function
  public.pelico_load(uuid), public.pelico_open_visit(uuid), public.pelico_start(uuid, text, jsonb),
  public.pelico_claim(uuid, text, integer, boolean, text), public.pelico_save(uuid, integer, jsonb), public.pelico_finish(uuid, integer)
to service_role;
