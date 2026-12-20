-- Merry's Big Escape (a 3D watercolour dog adventure, id merry): the server side and the hub (docs/MERRY-PLAN.md). Copied
-- from Paper Boat (20261219063814_boat.sql), which was built like KleptoKitty, Snack Hole and Cozy Island.
--
-- 1. merry_saves: one row a pupil. The game's own save ({ text }: the browser save of the dog, its stars, outfits, towns,
--    pals and medals: decides nothing that counts) with its version, and the tallies the server keeps as it marks answers
--    (Double stars won, times Doug was talked round, Treat tins won, walks finished, days with one). Only the `merry`
--    server function writes it.
-- 2. merry_visits: one row a walk (five maths moments). Its seed, the questions as the server made them (way A: pupils
--    never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60 days old
--    go (the tallies stay in merry_saves).
-- 3. The switch (per class): app_settings.merry_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished walk), the
--    Progress tab's "Other games" block, a class quest pair, the Golden Bone Trophy. Not a season game; no daily limit
--    (it is practice, and points stop at 40 a day anyway).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.merry_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  bonus integer not null default 0 check (bonus >= 0),
  escape integer not null default 0 check (escape >= 0),
  tin integer not null default 0 check (tin >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  updated_at timestamptz not null default now()
);

create table public.merry_visits (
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
create unique index merry_visits_seed on public.merry_visits (player, seed);
create index merry_visits_by_player on public.merry_visits (player, started_at);
create index merry_visits_open on public.merry_visits (player) where open;

alter table public.merry_saves enable row level security;
alter table public.merry_visits enable row level security;
revoke all on public.merry_saves, public.merry_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies } or null if they've never played.
create function public.merry_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('bonus', t.bonus, 'escape', t.escape, 'tin', t.tin,
                                                                  'visits', t.visits, 'days', t.days))
          from public.merry_saves t where t.player = merry_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.merry_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.merry_visits v where v.player = merry_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.merry_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.merry_visits v where v.player = merry_start.player and v.seed = merry_start.seed) then
    return false;
  end if;
  update public.merry_visits v set open = false where v.player = merry_start.player and v.open;
  delete from public.merry_visits v
  where v.player = merry_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.merry_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.merry_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('bonus', 'escape', 'tin') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.merry_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = merry_claim.player and t.seed = merry_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.merry_saves as s (player) values (merry_claim.player) on conflict on constraint merry_saves_pkey do nothing;
  update public.merry_saves s
  set bonus = s.bonus + case when right_answer and activity = 'bonus' then 1 else 0 end,
      escape = s.escape + case when right_answer and activity = 'escape' then 1 else 0 end,
      tin = s.tin + case when right_answer and activity = 'tin' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = merry_claim.player;

  if done then
    update public.merry_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the stash's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by merry_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from merry_load).
create function public.merry_save(player uuid, version integer, stash jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(stash) is distinct from 'object' or version is null or version < 0 or length(stash::text) > 150000 or jsonb_typeof(stash -> 'text') is distinct from 'string' then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.merry_saves (player, stash) values (player, stash)
    on conflict on constraint merry_saves_pkey do nothing;
  else
    update public.merry_saves t
    set stash = merry_save.stash, version = t.version + 1, updated_at = now()
    where t.player = merry_save.player and t.version = merry_save.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column merry_enabled boolean not null default true;

create function public.teacher_set_merry(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Merry’s Big Escape setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set merry_enabled = teacher_set_merry.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits and days are effort.
create function public.merry_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'merry_bonus_maths_right', t.bonus, 'merry_escape_maths_right', t.escape, 'merry_tin_maths_right', t.tin,
    'merry_visits', t.visits, 'merry_days', t.days)
    from public.merry_saves t where t.player = who),
    jsonb_build_object('merry_bonus_maths_right', 0, 'merry_escape_maths_right', 0, 'merry_tin_maths_right', 0,
                       'merry_visits', 0, 'merry_days', 0))
$$;

create function public.merry_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a walk (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.merry_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.merry_saves t
$$;

create function public.merry_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(v.started_at) from public.merry_visits v where v.player = merry_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('merry', 'merry_enabled', 'public.merry_counts(uuid)', 'public.merry_point_rules()',
  'public.merry_players_list()', null, 'public.merry_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('merry_bonus_maths_right'), ('merry_escape_maths_right'), ('merry_tin_maths_right'),
       ('merry_visits'), ('merry_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('merry-first', 'merry', 'First Walkies', '🐾', 'merry_visits', 1, 1, 'Finish your first walk (5 maths moments).', 1),
  ('merry-bonus1', 'merry', 'Double Treat', '⭐', 'merry_bonus_maths_right', 1, 2, 'Win Double stars! after a big win.', 1),
  ('merry-escape1', 'merry', 'Talked Round', '🚐', 'merry_escape_maths_right', 1, 3, 'Talk Doug the dog warden into letting you off.', 1),
  ('merry-tin10', 'merry', 'Treat Tin', '🍪', 'merry_tin_maths_right', 10, 4, 'Win 10 Treat tins.', 2),
  ('merry-bonus25', 'merry', 'Star Pup', '🌟', 'merry_bonus_maths_right', 25, 5, 'Win Double stars! 25 times.', 2),
  ('merry-escape10', 'merry', 'Smooth Talker', '😇', 'merry_escape_maths_right', 10, 6, 'Talk Doug round 10 times.', 2),
  ('merry-visits25', 'merry', 'Good Dog', '🦴', 'merry_visits', 25, 7, 'Finish 25 walks.', 3),
  ('merry-days10', 'merry', 'Daily Walkies', '📅', 'merry_days', 10, 8, 'Finish a walk on 10 different days.', 3);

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

-- The Progress tab's "Other games" column: walks finished.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select pb.player, ''merry'', pb.visits,\n'
  || E'             coalesce((select max(v.started_at) from public.merry_visits v where v.player = pb.player), pb.updated_at)\n'
  || E'        from public.merry_saves pb join students s on s.id = pb.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_merry_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('bonus', t.bonus, 'escape', t.escape, 'tin', t.tin,
                                    'visits', t.visits, 'days', t.days, 'lastPlayed', t.updated_at)
          from public.merry_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261219063814_boat.sql; shared/quests/kinds.ts has the same list):
--   merry-daily  finish 1 walk on 5 of 7 days      merry-total  finish 5 walks in the week
-- A walk counts when its last answer closes it (right or wrong); a visit left open and replaced doesn't count.
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('merry-daily', 'merry_enabled', 380, 'days', 'merry_finishes', 1),
  ('merry-total', 'merry_enabled', 381, 'total', 'merry_finishes', 5);

create function public.merry_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'merry_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Merry’s Big Escape quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.merry_visits
for each row execute function public.merry_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Bone Trophy, for finishing a walk on 20 different NZ days (right or wrong answers alike).
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('merry-trophy', 'merry', 'Golden Bone Trophy', 'Finish a Merry’s Big Escape walk on 20 different days.', 'trophy', 'once', null, 503);

create function public.merry_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.days >= 20 and (tg_op = 'INSERT' or old.days < 20) then
    perform public.award_trophy(new.player, 'merry-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Merry’s Big Escape trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of days on public.merry_saves
for each row
execute function public.merry_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.merry_load(uuid), public.merry_open_visit(uuid), public.merry_start(uuid, text, jsonb),
  public.merry_claim(uuid, text, integer, boolean, text), public.merry_save(uuid, integer, jsonb),
  public.teacher_set_merry(boolean, uuid), public.merry_counts(uuid), public.merry_point_rules(), public.merry_players_list(),
  public.merry_last_played(uuid), public.teacher_merry_student(uuid), public.merry_quest_tally(),
  public.merry_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_merry(boolean, uuid), public.teacher_merry_student(uuid) to authenticated;
grant execute on function
  public.merry_load(uuid), public.merry_open_visit(uuid), public.merry_start(uuid, text, jsonb),
  public.merry_claim(uuid, text, integer, boolean, text), public.merry_save(uuid, integer, jsonb)
to service_role;
