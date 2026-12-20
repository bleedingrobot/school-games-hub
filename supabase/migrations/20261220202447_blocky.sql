-- Blocky Survivors (a survivors-style arena game, id blocky): the server side and the hub (docs/BLOCKY-PLAN.md). Copied
-- from Merry's Big Escape (20261220170746_merry.sql), which was built like Paper Boat, KleptoKitty and Snack Hole.
--
-- 1. blocky_saves: one row a pupil. The game's own save ({ text }: best times and sound and effects settings: decides
--    nothing that counts) with its version, and the tallies the server keeps as it marks answers (Double chests won,
--    Second winds won, Power crates won, power sets finished, days with one). Only the `blocky` server function writes it.
-- 2. blocky_visits: one row a power set (five maths moments). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in blocky_saves).
-- 3. The switch (per class): app_settings.blocky_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set), the
--    Progress tab's "Other games" block, a class quest pair, the Golden Block Trophy. Not a season game; no daily limit
--    (it is practice, and points stop at 40 a day anyway).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.blocky_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  chest integer not null default 0 check (chest >= 0),
  revive integer not null default 0 check (revive >= 0),
  crate integer not null default 0 check (crate >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  updated_at timestamptz not null default now()
);

create table public.blocky_visits (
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
create unique index blocky_visits_seed on public.blocky_visits (player, seed);
create index blocky_visits_by_player on public.blocky_visits (player, started_at);
create index blocky_visits_open on public.blocky_visits (player) where open;

alter table public.blocky_saves enable row level security;
alter table public.blocky_visits enable row level security;
revoke all on public.blocky_saves, public.blocky_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies } or null if they've never played.
create function public.blocky_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('chest', t.chest, 'revive', t.revive, 'crate', t.crate,
                                                                  'visits', t.visits, 'days', t.days))
          from public.blocky_saves t where t.player = blocky_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.blocky_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.blocky_visits v where v.player = blocky_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.blocky_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.blocky_visits v where v.player = blocky_start.player and v.seed = blocky_start.seed) then
    return false;
  end if;
  update public.blocky_visits v set open = false where v.player = blocky_start.player and v.open;
  delete from public.blocky_visits v
  where v.player = blocky_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.blocky_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.blocky_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('chest', 'revive', 'crate') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.blocky_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = blocky_claim.player and t.seed = blocky_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.blocky_saves as s (player) values (blocky_claim.player) on conflict on constraint blocky_saves_pkey do nothing;
  update public.blocky_saves s
  set chest = s.chest + case when right_answer and activity = 'chest' then 1 else 0 end,
      revive = s.revive + case when right_answer and activity = 'revive' then 1 else 0 end,
      crate = s.crate + case when right_answer and activity = 'crate' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = blocky_claim.player;

  if done then
    update public.blocky_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the stash's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by blocky_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from blocky_load).
create function public.blocky_save(player uuid, version integer, stash jsonb)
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
    insert into public.blocky_saves (player, stash) values (player, stash)
    on conflict on constraint blocky_saves_pkey do nothing;
  else
    update public.blocky_saves t
    set stash = blocky_save.stash, version = t.version + 1, updated_at = now()
    where t.player = blocky_save.player and t.version = blocky_save.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column blocky_enabled boolean not null default true;

create function public.teacher_set_blocky(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Blocky Survivors setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set blocky_enabled = teacher_set_blocky.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits and days are effort.
create function public.blocky_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'blocky_chest_maths_right', t.chest, 'blocky_revive_maths_right', t.revive, 'blocky_crate_maths_right', t.crate,
    'blocky_visits', t.visits, 'blocky_days', t.days)
    from public.blocky_saves t where t.player = who),
    jsonb_build_object('blocky_chest_maths_right', 0, 'blocky_revive_maths_right', 0, 'blocky_crate_maths_right', 0,
                       'blocky_visits', 0, 'blocky_days', 0))
$$;

create function public.blocky_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a power set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.blocky_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.blocky_saves t
$$;

create function public.blocky_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(v.started_at) from public.blocky_visits v where v.player = blocky_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('blocky', 'blocky_enabled', 'public.blocky_counts(uuid)', 'public.blocky_point_rules()',
  'public.blocky_players_list()', null, 'public.blocky_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('blocky_chest_maths_right'), ('blocky_revive_maths_right'), ('blocky_crate_maths_right'),
       ('blocky_visits'), ('blocky_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('blocky-first', 'blocky', 'First Power Set', '🟦', 'blocky_visits', 1, 1, 'Finish your first power set (5 maths moments).', 1),
  ('blocky-crate1', 'blocky', 'Crate Cracker', '📦', 'blocky_crate_maths_right', 1, 2, 'Win a Power crate.', 1),
  ('blocky-revive1', 'blocky', 'Second Wind', '💨', 'blocky_revive_maths_right', 1, 3, 'Jump back up with a Second wind.', 1),
  ('blocky-chest1', 'blocky', 'Double Chest', '🎁', 'blocky_chest_maths_right', 1, 4, 'Open a boss chest twice with Double chest!', 1),
  ('blocky-crate10', 'blocky', 'Crate Collector', '🧰', 'blocky_crate_maths_right', 10, 5, 'Win 10 Power crates.', 2),
  ('blocky-revive10', 'blocky', 'Never Give Up', '💪', 'blocky_revive_maths_right', 10, 6, 'Win 10 Second winds.', 2),
  ('blocky-visits25', 'blocky', 'Block Buster', '🧱', 'blocky_visits', 25, 7, 'Finish 25 power sets.', 3),
  ('blocky-days10', 'blocky', 'Daily Survivor', '📅', 'blocky_days', 10, 8, 'Finish a power set on 10 different days.', 3);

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

-- The Progress tab's "Other games" column: power sets finished.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select pb.player, ''blocky'', pb.visits,\n'
  || E'             coalesce((select max(v.started_at) from public.blocky_visits v where v.player = pb.player), pb.updated_at)\n'
  || E'        from public.blocky_saves pb join students s on s.id = pb.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_blocky_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('chest', t.chest, 'revive', t.revive, 'crate', t.crate,
                                    'visits', t.visits, 'days', t.days, 'lastPlayed', t.updated_at)
          from public.blocky_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261219063814_boat.sql; shared/quests/kinds.ts has the same list):
--   blocky-daily  finish 1 power set on 5 of 7 days      blocky-total  finish 5 power sets in the week
-- A set counts when its last answer closes it (right or wrong); a visit left open and replaced doesn't count.
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('blocky-daily', 'blocky_enabled', 400, 'days', 'blocky_finishes', 1),
  ('blocky-total', 'blocky_enabled', 401, 'total', 'blocky_finishes', 5);

create function public.blocky_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'blocky_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Blocky Survivors quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.blocky_visits
for each row execute function public.blocky_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Block Trophy, for finishing a power set on 20 different NZ days (right or wrong answers alike).
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('blocky-trophy', 'blocky', 'Golden Block Trophy', 'Finish a Blocky Survivors power set on 20 different days.', 'trophy', 'once', null, 520);

create function public.blocky_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.days >= 20 and (tg_op = 'INSERT' or old.days < 20) then
    perform public.award_trophy(new.player, 'blocky-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Blocky Survivors trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of days on public.blocky_saves
for each row
execute function public.blocky_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.blocky_load(uuid), public.blocky_open_visit(uuid), public.blocky_start(uuid, text, jsonb),
  public.blocky_claim(uuid, text, integer, boolean, text), public.blocky_save(uuid, integer, jsonb),
  public.teacher_set_blocky(boolean, uuid), public.blocky_counts(uuid), public.blocky_point_rules(), public.blocky_players_list(),
  public.blocky_last_played(uuid), public.teacher_blocky_student(uuid), public.blocky_quest_tally(),
  public.blocky_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_blocky(boolean, uuid), public.teacher_blocky_student(uuid) to authenticated;
grant execute on function
  public.blocky_load(uuid), public.blocky_open_visit(uuid), public.blocky_start(uuid, text, jsonb),
  public.blocky_claim(uuid, text, integer, boolean, text), public.blocky_save(uuid, integer, jsonb)
to service_role;
