-- Mini Golf (nine holes of 3D mini golf from Pocket Links, id golf): the server side and the hub. Copied from Squirm
-- (20261220162021_squirm.sql).
--
-- 1. golf_saves: one row a pupil. The game's own save ({ text }: best round, balls tried: decides nothing that counts)
--    with its version, the tallies the server keeps as it marks answers (putt lines, mulligans and golf balls won, maths
--    sets finished, days with one) and rounds finished (counted at most one every 90 seconds, and NZ days with one).
--    Only the `golf` server function writes it.
-- 2. golf_visits: one row a maths set (five maths moments). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in golf_saves).
-- 3. The switch (per class): app_settings.golf_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set),
--    the Progress tab's "Other games" block, a class quest pair (rounds), the Golden Putter Trophy. Not a season game; no
--    daily limit (it is practice, and points stop at 40 a day anyway).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.golf_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  line integer not null default 0 check (line >= 0),
  mulligan integer not null default 0 check (mulligan >= 0),
  ball integer not null default 0 check (ball >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  rounds integer not null default 0 check (rounds >= 0),
  round_days integer not null default 0 check (round_days >= 0),
  last_round_at timestamptz,
  last_round_day date,
  updated_at timestamptz not null default now()
);

create table public.golf_visits (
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
create unique index golf_visits_seed on public.golf_visits (player, seed);
create index golf_visits_by_player on public.golf_visits (player, started_at);
create index golf_visits_open on public.golf_visits (player) where open;

alter table public.golf_saves enable row level security;
alter table public.golf_visits enable row level security;
revoke all on public.golf_saves, public.golf_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies } or null if they've never played.
create function public.golf_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('line', t.line, 'mulligan', t.mulligan, 'ball', t.ball,
                                                                  'visits', t.visits, 'days', t.days,
                                                                  'rounds', t.rounds, 'roundDays', t.round_days))
          from public.golf_saves t where t.player = golf_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.golf_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.golf_visits v where v.player = golf_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.golf_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.golf_visits v where v.player = golf_start.player and v.seed = golf_start.seed) then
    return false;
  end if;
  update public.golf_visits v set open = false where v.player = golf_start.player and v.open;
  delete from public.golf_visits v
  where v.player = golf_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.golf_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.golf_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('line', 'mulligan', 'ball') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.golf_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = golf_claim.player and t.seed = golf_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.golf_saves as s (player) values (golf_claim.player) on conflict on constraint golf_saves_pkey do nothing;
  update public.golf_saves s
  set line = s.line + case when right_answer and activity = 'line' then 1 else 0 end,
      mulligan = s.mulligan + case when right_answer and activity = 'mulligan' then 1 else 0 end,
      ball = s.ball + case when right_answer and activity = 'ball' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = golf_claim.player;

  if done then
    update public.golf_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the stash's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by golf_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from golf_load).
create function public.golf_save(player uuid, version integer, stash jsonb)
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
    insert into public.golf_saves (player, stash) values (player, stash)
    on conflict on constraint golf_saves_pkey do nothing;
  else
    update public.golf_saves t
    set stash = golf_save.stash, version = t.version + 1, updated_at = now()
    where t.player = golf_save.player and t.version = golf_save.version;
  end if;
  return found;
end;
$$;

-- Counts a finished round (all nine holes) if the last counted one was at least gap_ms ago, and the NZ day. False: too
-- soon (the server function sends 90 000 ms).
create function public.golf_round(player uuid, gap_ms integer)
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
    raise exception 'That round is not right.' using errcode = '22023';
  end if;
  insert into public.golf_saves as s (player) values (golf_round.player) on conflict on constraint golf_saves_pkey do nothing;
  update public.golf_saves s
  set rounds = s.rounds + 1,
      round_days = s.round_days + case when s.last_round_day is distinct from today then 1 else 0 end,
      last_round_day = today,
      last_round_at = now(),
      updated_at = now()
  where s.player = golf_round.player
    and (s.last_round_at is null or s.last_round_at <= now() - make_interval(secs => gap_ms / 1000.0));
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column golf_enabled boolean not null default true;

create function public.teacher_set_golf(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Mini Golf setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set golf_enabled = teacher_set_golf.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits, rounds and days are effort.
create function public.golf_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'golf_line_maths_right', t.line, 'golf_mulligan_maths_right', t.mulligan, 'golf_ball_maths_right', t.ball,
    'golf_visits', t.visits, 'golf_rounds', t.rounds, 'golf_round_days', t.round_days)
    from public.golf_saves t where t.player = who),
    jsonb_build_object('golf_line_maths_right', 0, 'golf_mulligan_maths_right', 0, 'golf_ball_maths_right', 0,
                       'golf_visits', 0, 'golf_rounds', 0, 'golf_round_days', 0))
$$;

create function public.golf_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.golf_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.golf_saves t
$$;

create function public.golf_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select greatest(max(v.started_at), (select t.last_round_at from public.golf_saves t where t.player = golf_last_played.player))
  from public.golf_visits v where v.player = golf_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('golf', 'golf_enabled', 'public.golf_counts(uuid)', 'public.golf_point_rules()',
  'public.golf_players_list()', null, 'public.golf_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('golf_line_maths_right'), ('golf_mulligan_maths_right'), ('golf_ball_maths_right'),
       ('golf_visits'), ('golf_rounds'), ('golf_round_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('golf-first', 'golf', 'First Round', '⛳', 'golf_rounds', 1, 1, 'Play all nine holes of Mini Golf.', 1),
  ('golf-line1', 'golf', 'Read the Green', '🔭', 'golf_line_maths_right', 1, 2, 'Answer right to see a putt line.', 1),
  ('golf-mulligan3', 'golf', 'Second Chance', '🔄', 'golf_mulligan_maths_right', 3, 3, 'Take back 3 strokes with a mulligan.', 1),
  ('golf-ball4', 'golf', 'Ball Collector', '🟠', 'golf_ball_maths_right', 4, 4, 'Win 4 new golf balls.', 2),
  ('golf-rounds10', 'golf', 'Club Regular', '🏌️', 'golf_rounds', 10, 5, 'Play 10 rounds of Mini Golf.', 2),
  ('golf-line25', 'golf', 'Eagle Eye', '🦅', 'golf_line_maths_right', 25, 6, 'See 25 putt lines.', 2),
  ('golf-visits25', 'golf', 'Golf Scholar', '🎓', 'golf_visits', 25, 7, 'Finish 25 maths sets.', 3),
  ('golf-days10', 'golf', 'Golf Days', '☀️', 'golf_round_days', 10, 8, 'Play a round on 10 different days.', 3);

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

-- The Progress tab's "Other games" column: rounds played.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select pb.player, ''golf'', pb.rounds, pb.updated_at\n'
  || E'        from public.golf_saves pb join students s on s.id = pb.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_golf_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('line', t.line, 'mulligan', t.mulligan, 'ball', t.ball,
                                    'visits', t.visits, 'days', t.days, 'rounds', t.rounds, 'roundDays', t.round_days,
                                    'lastPlayed', t.updated_at)
          from public.golf_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261220162021_squirm.sql; shared/quests/kinds.ts has the same list):
--   golf-daily  play 1 round on 5 of 7 days      golf-total  play 5 rounds in the week
-- A round counts when golf_round counts it (any score; at most one every 90 seconds).
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('golf-daily', 'golf_enabled', 392, 'days', 'golf_rounds', 1),
  ('golf-total', 'golf_enabled', 393, 'total', 'golf_rounds', 5);

create function public.golf_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.rounds > coalesce(old.rounds, 0) then
    perform public.quest_add(new.player, 'golf_rounds', new.rounds - coalesce(old.rounds, 0));
  end if;
  return null;
exception when others then
  raise warning 'a Mini Golf quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of rounds on public.golf_saves
for each row execute function public.golf_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Putter Trophy, for playing a round on 20 different NZ days.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('golf-trophy', 'golf', 'Golden Putter Trophy', 'Play a round of Mini Golf on 20 different days.', 'trophy', 'once', null, 499);

create function public.golf_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.round_days >= 20 and (tg_op = 'INSERT' or old.round_days < 20) then
    perform public.award_trophy(new.player, 'golf-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Mini Golf trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of round_days on public.golf_saves
for each row
execute function public.golf_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.golf_load(uuid), public.golf_open_visit(uuid), public.golf_start(uuid, text, jsonb),
  public.golf_claim(uuid, text, integer, boolean, text), public.golf_save(uuid, integer, jsonb), public.golf_round(uuid, integer),
  public.teacher_set_golf(boolean, uuid), public.golf_counts(uuid), public.golf_point_rules(), public.golf_players_list(),
  public.golf_last_played(uuid), public.teacher_golf_student(uuid), public.golf_quest_tally(),
  public.golf_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_golf(boolean, uuid), public.teacher_golf_student(uuid) to authenticated;
grant execute on function
  public.golf_load(uuid), public.golf_open_visit(uuid), public.golf_start(uuid, text, jsonb),
  public.golf_claim(uuid, text, integer, boolean, text), public.golf_save(uuid, integer, jsonb), public.golf_round(uuid, integer)
to service_role;
