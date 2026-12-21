-- Paper Plane (pull back, throw a paper plane out of the window, ride the warm air; from Pratyush Shivam's MIT Paper
-- Plane, id plane): the server side and the hub. Copied from Doodle Drive (20261220224048_doodle.sql with its flag check,
-- 20261221064429_doodle_flag.sql).
--
-- 1. plane_saves: one row a pupil. The game's own save ({ text }: best distances, today's best flight, papers won: decides
--    nothing that counts) with its version, the tallies the server keeps as it marks answers (tail winds, bonus throws and
--    papers won, maths sets finished, days with one) and rounds stamped in the log book (a right answer to the log book
--    question after a round of throws, counted at most one every 20 seconds, and NZ days with one).
--    Only the `plane` server function writes it.
-- 2. plane_visits: one row a maths set (five maths moments). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in plane_saves).
-- 3. The switch (per class): app_settings.plane_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set),
--    the Progress tab's "Other games" block, a class quest pair (maths sets finished), the Golden Wings Trophy. Not a season
--    game; no daily limit (it is practice, and points stop at 40 a day anyway).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.plane_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  wind integer not null default 0 check (wind >= 0),
  extra integer not null default 0 check (extra >= 0),
  paper integer not null default 0 check (paper >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  rounds integer not null default 0 check (rounds >= 0),
  round_days integer not null default 0 check (round_days >= 0),
  last_round_at timestamptz,
  last_round_day date,
  updated_at timestamptz not null default now()
);

create table public.plane_visits (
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
create unique index plane_visits_seed on public.plane_visits (player, seed);
create index plane_visits_by_player on public.plane_visits (player, started_at);
create index plane_visits_open on public.plane_visits (player) where open;

alter table public.plane_saves enable row level security;
alter table public.plane_visits enable row level security;
revoke all on public.plane_saves, public.plane_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies } or null if they've never played.
create function public.plane_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('wind', t.wind, 'extra', t.extra, 'paper', t.paper,
                                                                  'visits', t.visits, 'days', t.days,
                                                                  'rounds', t.rounds, 'roundDays', t.round_days))
          from public.plane_saves t where t.player = plane_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.plane_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.plane_visits v where v.player = plane_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (unfinished, so it doesn't count). False if the seed was used before.
create function public.plane_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.plane_visits v where v.player = plane_start.player and v.seed = plane_start.seed) then
    return false;
  end if;
  update public.plane_visits v set open = false where v.player = plane_start.player and v.open;
  delete from public.plane_visits v
  where v.player = plane_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.plane_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally (a right 'log' stamps a round). The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.plane_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('wind', 'extra', 'paper', 'log') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.plane_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = plane_claim.player and t.seed = plane_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.plane_saves as s (player) values (plane_claim.player) on conflict on constraint plane_saves_pkey do nothing;
  update public.plane_saves s
  set wind = s.wind + case when right_answer and activity = 'wind' then 1 else 0 end,
      extra = s.extra + case when right_answer and activity = 'extra' then 1 else 0 end,
      paper = s.paper + case when right_answer and activity = 'paper' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = plane_claim.player;

  -- The log book check: a right answer after a round stamps it in the log book (at most one counted every 20 seconds).
  if right_answer and activity = 'log' then
    update public.plane_saves s
    set rounds = s.rounds + 1,
        round_days = s.round_days + case when s.last_round_day is distinct from today then 1 else 0 end,
        last_round_day = today,
        last_round_at = now(),
        updated_at = now()
    where s.player = plane_claim.player
      and (s.last_round_at is null or s.last_round_at <= now() - interval '20 seconds');
  end if;

  if done then
    update public.plane_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the stash's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by plane_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from plane_load).
create function public.plane_save(player uuid, version integer, stash jsonb)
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
    insert into public.plane_saves (player, stash) values (player, stash)
    on conflict on constraint plane_saves_pkey do nothing;
  else
    update public.plane_saves t
    set stash = plane_save.stash, version = t.version + 1, updated_at = now()
    where t.player = plane_save.player and t.version = plane_save.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column plane_enabled boolean not null default true;

create function public.teacher_set_plane(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Paper Plane setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set plane_enabled = teacher_set_plane.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits, rounds and days are effort.
create function public.plane_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'plane_wind_maths_right', t.wind, 'plane_extra_maths_right', t.extra, 'plane_paper_maths_right', t.paper,
    'plane_visits', t.visits, 'plane_rounds', t.rounds, 'plane_round_days', t.round_days)
    from public.plane_saves t where t.player = who),
    jsonb_build_object('plane_wind_maths_right', 0, 'plane_extra_maths_right', 0, 'plane_paper_maths_right', 0,
                       'plane_visits', 0, 'plane_rounds', 0, 'plane_round_days', 0))
$$;

create function public.plane_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.plane_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.plane_saves t
$$;

create function public.plane_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select greatest(max(v.started_at), (select t.last_round_at from public.plane_saves t where t.player = plane_last_played.player))
  from public.plane_visits v where v.player = plane_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('plane', 'plane_enabled', 'public.plane_counts(uuid)', 'public.plane_point_rules()',
  'public.plane_players_list()', null, 'public.plane_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('plane_wind_maths_right'), ('plane_extra_maths_right'), ('plane_paper_maths_right'),
       ('plane_visits'), ('plane_rounds'), ('plane_round_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('plane-first', 'plane', 'First Flight', '✈️', 'plane_rounds', 1, 1, 'Stamp a round of throws in your log book.', 1),
  ('plane-wind1', 'plane', 'Tail Wind', '🌬️', 'plane_wind_maths_right', 1, 2, 'Win a tail wind with a right answer.', 1),
  ('plane-extra3', 'plane', 'One More Go', '🎯', 'plane_extra_maths_right', 3, 3, 'Win 3 bonus throws.', 1),
  ('plane-paper4', 'plane', 'Paper Box', '🎨', 'plane_paper_maths_right', 4, 4, 'Win 4 new papers.', 2),
  ('plane-rounds25', 'plane', 'Frequent Flyer', '📒', 'plane_rounds', 25, 5, 'Stamp 25 rounds in your log book.', 2),
  ('plane-wind25', 'plane', 'Wind Rider', '🪁', 'plane_wind_maths_right', 25, 6, 'Win 25 tail winds.', 2),
  ('plane-visits25', 'plane', 'Plane Scholar', '🎓', 'plane_visits', 25, 7, 'Finish 25 maths sets.', 3),
  ('plane-days10', 'plane', 'Sky Days', '☀️', 'plane_round_days', 10, 8, 'Stamp a round in your log book on 10 different days.', 3);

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

-- The Progress tab's "Other games" column: rounds logged.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select pb.player, ''plane'', pb.rounds, pb.updated_at\n'
  || E'        from public.plane_saves pb join students s on s.id = pb.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_plane_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('wind', t.wind, 'extra', t.extra, 'paper', t.paper,
                                    'visits', t.visits, 'days', t.days, 'rounds', t.rounds, 'roundDays', t.round_days,
                                    'lastPlayed', t.updated_at)
          from public.plane_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261220215254_fruit.sql; shared/quests/kinds.ts has the same list):
--   plane-daily  finish 1 maths set on 5 of 7 days      plane-total  finish 5 maths sets in the week
-- A maths set counts when its last answer closes it (right or wrong); a visit left open and replaced doesn't count.
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('plane-daily', 'plane_enabled', 480, 'days', 'plane_sets', 1),
  ('plane-total', 'plane_enabled', 481, 'total', 'plane_sets', 5);

create function public.plane_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'plane_sets', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Paper Plane quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.plane_visits
for each row execute function public.plane_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Wings Trophy, for logging a round on 20 different NZ days.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('plane-trophy', 'plane', 'Golden Wings Trophy', 'Stamp a round in your Paper Plane log book on 20 different days.', 'trophy', 'once', null, 610);

create function public.plane_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.round_days >= 20 and (tg_op = 'INSERT' or old.round_days < 20) then
    perform public.award_trophy(new.player, 'plane-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Paper Plane trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of round_days on public.plane_saves
for each row
execute function public.plane_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.plane_load(uuid), public.plane_open_visit(uuid), public.plane_start(uuid, text, jsonb),
  public.plane_claim(uuid, text, integer, boolean, text), public.plane_save(uuid, integer, jsonb),
  public.teacher_set_plane(boolean, uuid), public.plane_counts(uuid), public.plane_point_rules(), public.plane_players_list(),
  public.plane_last_played(uuid), public.teacher_plane_student(uuid), public.plane_quest_tally(),
  public.plane_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_plane(boolean, uuid), public.teacher_plane_student(uuid) to authenticated;
grant execute on function
  public.plane_load(uuid), public.plane_open_visit(uuid), public.plane_start(uuid, text, jsonb),
  public.plane_claim(uuid, text, integer, boolean, text), public.plane_save(uuid, integer, jsonb)
to service_role;
