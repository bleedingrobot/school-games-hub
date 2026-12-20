-- Doodle Drive (draw a machine, physics drives it to the flag; from Pratyush Shivam's MIT Doodle Drive, id doodle): the
-- server side and the hub. Copied from Mini Golf (20261220183439_golf.sql).
--
-- 1. doodle_saves: one row a pupil. The game's own save ({ text }: best times, paints won, the drawing: decides nothing
--    that counts) with its version, the tallies the server keeps as it marks answers (turbos, tow trucks and magic paints
--    won, maths sets finished, days with one) and courses finished (counted at most one every 15 seconds, and NZ days with one).
--    Only the `doodle` server function writes it.
-- 2. doodle_visits: one row a maths set (five maths moments). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in doodle_saves).
-- 3. The switch (per class): app_settings.doodle_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set),
--    the Progress tab's "Other games" block, a class quest pair (finishes), the Golden Crayon Trophy. Not a season game; no
--    daily limit (it is practice, and points stop at 40 a day anyway).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.doodle_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  turbo integer not null default 0 check (turbo >= 0),
  tow integer not null default 0 check (tow >= 0),
  paint integer not null default 0 check (paint >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  finishes integer not null default 0 check (finishes >= 0),
  finish_days integer not null default 0 check (finish_days >= 0),
  last_finish_at timestamptz,
  last_finish_day date,
  updated_at timestamptz not null default now()
);

create table public.doodle_visits (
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
create unique index doodle_visits_seed on public.doodle_visits (player, seed);
create index doodle_visits_by_player on public.doodle_visits (player, started_at);
create index doodle_visits_open on public.doodle_visits (player) where open;

alter table public.doodle_saves enable row level security;
alter table public.doodle_visits enable row level security;
revoke all on public.doodle_saves, public.doodle_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies } or null if they've never played.
create function public.doodle_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('turbo', t.turbo, 'tow', t.tow, 'paint', t.paint,
                                                                  'visits', t.visits, 'days', t.days,
                                                                  'finishes', t.finishes, 'finishDays', t.finish_days))
          from public.doodle_saves t where t.player = doodle_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.doodle_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.doodle_visits v where v.player = doodle_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.doodle_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.doodle_visits v where v.player = doodle_start.player and v.seed = doodle_start.seed) then
    return false;
  end if;
  update public.doodle_visits v set open = false where v.player = doodle_start.player and v.open;
  delete from public.doodle_visits v
  where v.player = doodle_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.doodle_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.doodle_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('turbo', 'tow', 'paint') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.doodle_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = doodle_claim.player and t.seed = doodle_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.doodle_saves as s (player) values (doodle_claim.player) on conflict on constraint doodle_saves_pkey do nothing;
  update public.doodle_saves s
  set turbo = s.turbo + case when right_answer and activity = 'turbo' then 1 else 0 end,
      tow = s.tow + case when right_answer and activity = 'tow' then 1 else 0 end,
      paint = s.paint + case when right_answer and activity = 'paint' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = doodle_claim.player;

  if done then
    update public.doodle_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the stash's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by doodle_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from doodle_load).
create function public.doodle_save(player uuid, version integer, stash jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(stash) is distinct from 'object' or version is null or version < 0 or length(stash::text) > 60000 or jsonb_typeof(stash -> 'text') is distinct from 'string' then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.doodle_saves (player, stash) values (player, stash)
    on conflict on constraint doodle_saves_pkey do nothing;
  else
    update public.doodle_saves t
    set stash = doodle_save.stash, version = t.version + 1, updated_at = now()
    where t.player = doodle_save.player and t.version = doodle_save.version;
  end if;
  return found;
end;
$$;

-- Counts a finished course (the machine reached the flag) if the last counted one was at least gap_ms ago, and the NZ day.
-- False: too soon (the server function sends 15 000 ms).
create function public.doodle_finish(player uuid, gap_ms integer)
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
  insert into public.doodle_saves as s (player) values (doodle_finish.player) on conflict on constraint doodle_saves_pkey do nothing;
  update public.doodle_saves s
  set finishes = s.finishes + 1,
      finish_days = s.finish_days + case when s.last_finish_day is distinct from today then 1 else 0 end,
      last_finish_day = today,
      last_finish_at = now(),
      updated_at = now()
  where s.player = doodle_finish.player
    and (s.last_finish_at is null or s.last_finish_at <= now() - make_interval(secs => gap_ms / 1000.0));
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column doodle_enabled boolean not null default true;

create function public.teacher_set_doodle(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Doodle Drive setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set doodle_enabled = teacher_set_doodle.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits, finishes and days are effort.
create function public.doodle_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'doodle_turbo_maths_right', t.turbo, 'doodle_tow_maths_right', t.tow, 'doodle_paint_maths_right', t.paint,
    'doodle_visits', t.visits, 'doodle_finishes', t.finishes, 'doodle_finish_days', t.finish_days)
    from public.doodle_saves t where t.player = who),
    jsonb_build_object('doodle_turbo_maths_right', 0, 'doodle_tow_maths_right', 0, 'doodle_paint_maths_right', 0,
                       'doodle_visits', 0, 'doodle_finishes', 0, 'doodle_finish_days', 0))
$$;

create function public.doodle_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.doodle_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.doodle_saves t
$$;

create function public.doodle_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select greatest(max(v.started_at), (select t.last_finish_at from public.doodle_saves t where t.player = doodle_last_played.player))
  from public.doodle_visits v where v.player = doodle_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('doodle', 'doodle_enabled', 'public.doodle_counts(uuid)', 'public.doodle_point_rules()',
  'public.doodle_players_list()', null, 'public.doodle_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('doodle_turbo_maths_right'), ('doodle_tow_maths_right'), ('doodle_paint_maths_right'),
       ('doodle_visits'), ('doodle_finishes'), ('doodle_finish_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('doodle-first', 'doodle', 'It Works!', '🏁', 'doodle_finishes', 1, 1, 'Drive a doodle to the flag.', 1),
  ('doodle-turbo1', 'doodle', 'Turbo Time', '🔥', 'doodle_turbo_maths_right', 1, 2, 'Win a turbo with a right answer.', 1),
  ('doodle-tow3', 'doodle', 'Tow Truck Friend', '🛻', 'doodle_tow_maths_right', 3, 3, 'Get towed out of trouble 3 times.', 1),
  ('doodle-paint4', 'doodle', 'Paint Box', '🎨', 'doodle_paint_maths_right', 4, 4, 'Win 4 magic paints.', 2),
  ('doodle-finishes25', 'doodle', 'Flag Chaser', '🚩', 'doodle_finishes', 25, 5, 'Reach the flag 25 times.', 2),
  ('doodle-turbo25', 'doodle', 'Full Throttle', '🚀', 'doodle_turbo_maths_right', 25, 6, 'Win 25 turbos.', 2),
  ('doodle-visits25', 'doodle', 'Doodle Scholar', '🎓', 'doodle_visits', 25, 7, 'Finish 25 maths sets.', 3),
  ('doodle-days10', 'doodle', 'Doodle Days', '☀️', 'doodle_finish_days', 10, 8, 'Reach the flag on 10 different days.', 3);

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

-- The Progress tab's "Other games" column: courses finished.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select pb.player, ''doodle'', pb.finishes, pb.updated_at\n'
  || E'        from public.doodle_saves pb join students s on s.id = pb.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_doodle_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('turbo', t.turbo, 'tow', t.tow, 'paint', t.paint,
                                    'visits', t.visits, 'days', t.days, 'finishes', t.finishes, 'finishDays', t.finish_days,
                                    'lastPlayed', t.updated_at)
          from public.doodle_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261220162021_squirm.sql; shared/quests/kinds.ts has the same list):
--   doodle-daily  reach the flag 3 times on 5 of 7 days      doodle-total  reach the flag 10 times in the week
-- A finish counts when doodle_finish counts it (any time or stars; at most one every 15 seconds).
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('doodle-daily', 'doodle_enabled', 436, 'days', 'doodle_finishes', 3),
  ('doodle-total', 'doodle_enabled', 437, 'total', 'doodle_finishes', 10);

create function public.doodle_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.finishes > coalesce(old.finishes, 0) then
    perform public.quest_add(new.player, 'doodle_finishes', new.finishes - coalesce(old.finishes, 0));
  end if;
  return null;
exception when others then
  raise warning 'a Doodle Drive quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of finishes on public.doodle_saves
for each row execute function public.doodle_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Crayon Trophy, for reaching the flag on 20 different NZ days.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('doodle-trophy', 'doodle', 'Golden Crayon Trophy', 'Drive a doodle to the flag on 20 different days.', 'trophy', 'once', null, 566);

create function public.doodle_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and (tg_op = 'INSERT' or old.finish_days < 20) then
    perform public.award_trophy(new.player, 'doodle-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Doodle Drive trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of finish_days on public.doodle_saves
for each row
execute function public.doodle_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.doodle_load(uuid), public.doodle_open_visit(uuid), public.doodle_start(uuid, text, jsonb),
  public.doodle_claim(uuid, text, integer, boolean, text), public.doodle_save(uuid, integer, jsonb), public.doodle_finish(uuid, integer),
  public.teacher_set_doodle(boolean, uuid), public.doodle_counts(uuid), public.doodle_point_rules(), public.doodle_players_list(),
  public.doodle_last_played(uuid), public.teacher_doodle_student(uuid), public.doodle_quest_tally(),
  public.doodle_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_doodle(boolean, uuid), public.teacher_doodle_student(uuid) to authenticated;
grant execute on function
  public.doodle_load(uuid), public.doodle_open_visit(uuid), public.doodle_start(uuid, text, jsonb),
  public.doodle_claim(uuid, text, integer, boolean, text), public.doodle_save(uuid, integer, jsonb), public.doodle_finish(uuid, integer)
to service_role;
