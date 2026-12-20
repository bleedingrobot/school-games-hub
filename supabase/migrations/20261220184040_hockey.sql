-- Atelier Air Hockey (air hockey vs the computer or two players on one screen, id hockey): the server side and the hub.
-- Copied from CatDuck Pinball (20261220180725_catduck.sql), which was copied from Squirm.
--
-- 1. hockey_saves: one row a pupil. The game's own save ({ text }: wins, tables, mallet colours: decides nothing that
--    counts) with its version, and the tallies the server keeps as it marks answers (second chances won, head starts
--    won, tables opened, new mallet colours tried, maths sets finished, days with one). Only the `hockey` server
--    function writes it.
-- 2. hockey_visits: one row a maths set (five maths moments). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in hockey_saves).
-- 3. The switch (per class): app_settings.hockey_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set),
--    the Progress tab's "Other games" block, a class quest pair, the Golden Puck Trophy. Not a season game; no daily
--    limit (it is practice, and points stop at 40 a day anyway).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.hockey_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  saved integer not null default 0 check (saved >= 0),
  room integer not null default 0 check (room >= 0),
  head integer not null default 0 check (head >= 0),
  mallet integer not null default 0 check (mallet >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  updated_at timestamptz not null default now()
);

create table public.hockey_visits (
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
create unique index hockey_visits_seed on public.hockey_visits (player, seed);
create index hockey_visits_by_player on public.hockey_visits (player, started_at);
create index hockey_visits_open on public.hockey_visits (player) where open;

alter table public.hockey_saves enable row level security;
alter table public.hockey_visits enable row level security;
revoke all on public.hockey_saves, public.hockey_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies } or null if they've never played.
create function public.hockey_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('saved', t.saved, 'room', t.room, 'head', t.head, 'mallet', t.mallet,
                                                                  'visits', t.visits, 'days', t.days))
          from public.hockey_saves t where t.player = hockey_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.hockey_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.hockey_visits v where v.player = hockey_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.hockey_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.hockey_visits v where v.player = hockey_start.player and v.seed = hockey_start.seed) then
    return false;
  end if;
  update public.hockey_visits v set open = false where v.player = hockey_start.player and v.open;
  delete from public.hockey_visits v
  where v.player = hockey_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.hockey_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.hockey_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('saved', 'room', 'head', 'mallet') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.hockey_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = hockey_claim.player and t.seed = hockey_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.hockey_saves as s (player) values (hockey_claim.player) on conflict on constraint hockey_saves_pkey do nothing;
  update public.hockey_saves s
  set saved = s.saved + case when right_answer and activity = 'saved' then 1 else 0 end,
      room = s.room + case when right_answer and activity = 'room' then 1 else 0 end,
      head = s.head + case when right_answer and activity = 'head' then 1 else 0 end,
      mallet = s.mallet + case when right_answer and activity = 'mallet' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = hockey_claim.player;

  if done then
    update public.hockey_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the stash's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by hockey_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from hockey_load).
create function public.hockey_save(player uuid, version integer, stash jsonb)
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
    insert into public.hockey_saves (player, stash) values (player, stash)
    on conflict on constraint hockey_saves_pkey do nothing;
  else
    update public.hockey_saves t
    set stash = hockey_save.stash, version = t.version + 1, updated_at = now()
    where t.player = hockey_save.player and t.version = hockey_save.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column hockey_enabled boolean not null default true;

create function public.teacher_set_hockey(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Atelier Air Hockey setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set hockey_enabled = teacher_set_hockey.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits and days are effort.
create function public.hockey_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'hockey_saved_maths_right', t.saved, 'hockey_room_maths_right', t.room, 'hockey_head_maths_right', t.head,
    'hockey_mallet_maths_right', t.mallet,
    'hockey_visits', t.visits, 'hockey_days', t.days)
    from public.hockey_saves t where t.player = who),
    jsonb_build_object('hockey_saved_maths_right', 0, 'hockey_room_maths_right', 0, 'hockey_head_maths_right', 0,
                       'hockey_mallet_maths_right', 0,
                       'hockey_visits', 0, 'hockey_days', 0))
$$;

create function public.hockey_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.hockey_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.hockey_saves t
$$;

create function public.hockey_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(v.started_at) from public.hockey_visits v where v.player = hockey_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('hockey', 'hockey_enabled', 'public.hockey_counts(uuid)', 'public.hockey_point_rules()',
  'public.hockey_players_list()', null, 'public.hockey_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('hockey_saved_maths_right'), ('hockey_room_maths_right'), ('hockey_head_maths_right'), ('hockey_mallet_maths_right'),
       ('hockey_visits'), ('hockey_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('hockey-first', 'hockey', 'First Face-off', '🏒', 'hockey_visits', 1, 1, 'Finish your first maths set (5 maths moments).', 1),
  ('hockey-saved1', 'hockey', 'Second Chance', '🛟', 'hockey_saved_maths_right', 1, 2, 'Answer right to stop the computer''s winning goal.', 1),
  ('hockey-head5', 'hockey', 'Quick Start', '⚡', 'hockey_head_maths_right', 5, 3, 'Win 5 head starts.', 1),
  ('hockey-room3', 'hockey', 'Room Explorer', '🚪', 'hockey_room_maths_right', 3, 4, 'Open 3 tables with a maths answer.', 2),
  ('hockey-mallet5', 'hockey', 'Mallet Collector', '🎨', 'hockey_mallet_maths_right', 5, 5, 'Play with 5 new mallet colours.', 2),
  ('hockey-saved10', 'hockey', 'Never Give Up', '💪', 'hockey_saved_maths_right', 10, 6, 'Win 10 second chances.', 2),
  ('hockey-visits25', 'hockey', 'Table Champion', '🎓', 'hockey_visits', 25, 7, 'Finish 25 maths sets.', 3),
  ('hockey-days10', 'hockey', 'Hockey Days', '☀️', 'hockey_days', 10, 8, 'Finish a maths set on 10 different days.', 3);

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

-- The Progress tab's "Other games" column: maths sets finished.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select pb.player, ''hockey'', pb.visits,\n'
  || E'             coalesce((select max(v.started_at) from public.hockey_visits v where v.player = pb.player), pb.updated_at)\n'
  || E'        from public.hockey_saves pb join students s on s.id = pb.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_hockey_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('saved', t.saved, 'room', t.room, 'head', t.head, 'mallet', t.mallet,
                                    'visits', t.visits, 'days', t.days, 'lastPlayed', t.updated_at)
          from public.hockey_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261218184704_klepto.sql; shared/quests/kinds.ts has the same list):
--   hockey-daily  finish 1 maths set on 5 of 7 days      hockey-total  finish 5 maths sets in the week
-- A maths set counts when its last answer closes it (right or wrong); a visit left open and replaced doesn't count.
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('hockey-daily', 'hockey_enabled', 396, 'days', 'hockey_finishes', 1),
  ('hockey-total', 'hockey_enabled', 397, 'total', 'hockey_finishes', 5);

create function public.hockey_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'hockey_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'an Atelier Air Hockey quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.hockey_visits
for each row execute function public.hockey_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Puck Trophy, for finishing a maths set on 20 different NZ days (right or wrong answers alike).
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('hockey-trophy', 'hockey', 'Golden Puck Trophy', 'Finish an Atelier Air Hockey maths set on 20 different days.', 'trophy', 'once', null, 536);

create function public.hockey_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.days >= 20 and (tg_op = 'INSERT' or old.days < 20) then
    perform public.award_trophy(new.player, 'hockey-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'an Atelier Air Hockey trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of days on public.hockey_saves
for each row
execute function public.hockey_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.hockey_load(uuid), public.hockey_open_visit(uuid), public.hockey_start(uuid, text, jsonb),
  public.hockey_claim(uuid, text, integer, boolean, text), public.hockey_save(uuid, integer, jsonb),
  public.teacher_set_hockey(boolean, uuid), public.hockey_counts(uuid), public.hockey_point_rules(), public.hockey_players_list(),
  public.hockey_last_played(uuid), public.teacher_hockey_student(uuid), public.hockey_quest_tally(),
  public.hockey_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_hockey(boolean, uuid), public.teacher_hockey_student(uuid) to authenticated;
grant execute on function
  public.hockey_load(uuid), public.hockey_open_visit(uuid), public.hockey_start(uuid, text, jsonb),
  public.hockey_claim(uuid, text, integer, boolean, text), public.hockey_save(uuid, integer, jsonb)
to service_role;
