-- Paper Boat (a paper boat down a rainy neon street, id boat): the server side and the hub (docs/BOAT-PLAN.md). Copied from
-- KleptoKitty (20261218184704_klepto.sql), which was built like Snack Hole and Cozy Island.
--
-- 1. boat_saves: one row a pupil. The game's own save ({ text }: lanterns, looks, best score: decides nothing that counts)
--    with its version, and the tallies the server keeps as it marks answers (bail-outs won, lock gates won, lantern
--    bonuses won, looks bought, voyages finished, days with one). Only the `boat` server function writes it.
-- 2. boat_visits: one row a voyage (one go: five maths moments). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in boat_saves).
-- 3. The switch (per class): app_settings.boat_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished voyage),
--    the Progress tab's "Other games" block, a class quest pair, the Golden Boat Trophy. Not a season game; no daily
--    limit (it is practice, and points stop at 40 a day anyway).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.boat_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  bail integer not null default 0 check (bail >= 0),
  lock integer not null default 0 check (lock >= 0),
  bonus integer not null default 0 check (bonus >= 0),
  shop integer not null default 0 check (shop >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  updated_at timestamptz not null default now()
);

create table public.boat_visits (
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
create unique index boat_visits_seed on public.boat_visits (player, seed);
create index boat_visits_by_player on public.boat_visits (player, started_at);
create index boat_visits_open on public.boat_visits (player) where open;

alter table public.boat_saves enable row level security;
alter table public.boat_visits enable row level security;
revoke all on public.boat_saves, public.boat_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies } or null if they've never played.
create function public.boat_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('bail', t.bail, 'lock', t.lock, 'bonus', t.bonus, 'shop', t.shop,
                                                                  'visits', t.visits, 'days', t.days))
          from public.boat_saves t where t.player = boat_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.boat_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.boat_visits v where v.player = boat_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.boat_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.boat_visits v where v.player = boat_start.player and v.seed = boat_start.seed) then
    return false;
  end if;
  update public.boat_visits v set open = false where v.player = boat_start.player and v.open;
  delete from public.boat_visits v
  where v.player = boat_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.boat_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.boat_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('bail', 'lock', 'bonus', 'shop') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.boat_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = boat_claim.player and t.seed = boat_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.boat_saves as s (player) values (boat_claim.player) on conflict on constraint boat_saves_pkey do nothing;
  update public.boat_saves s
  set bail = s.bail + case when right_answer and activity = 'bail' then 1 else 0 end,
      lock = s.lock + case when right_answer and activity = 'lock' then 1 else 0 end,
      bonus = s.bonus + case when right_answer and activity = 'bonus' then 1 else 0 end,
      shop = s.shop + case when right_answer and activity = 'shop' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = boat_claim.player;

  if done then
    update public.boat_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the stash's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by boat_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from boat_load).
create function public.boat_save(player uuid, version integer, stash jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(stash) is distinct from 'object' or version is null or version < 0 or length(stash::text) > 50000 or jsonb_typeof(stash -> 'text') is distinct from 'string' then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.boat_saves (player, stash) values (player, stash)
    on conflict on constraint boat_saves_pkey do nothing;
  else
    update public.boat_saves t
    set stash = boat_save.stash, version = t.version + 1, updated_at = now()
    where t.player = boat_save.player and t.version = boat_save.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column boat_enabled boolean not null default true;

create function public.teacher_set_boat(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Paper Boat setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set boat_enabled = teacher_set_boat.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits and days are effort.
create function public.boat_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'boat_bail_maths_right', t.bail, 'boat_lock_maths_right', t.lock, 'boat_bonus_maths_right', t.bonus,
    'boat_shop_maths_right', t.shop,
    'boat_visits', t.visits, 'boat_days', t.days)
    from public.boat_saves t where t.player = who),
    jsonb_build_object('boat_bail_maths_right', 0, 'boat_lock_maths_right', 0, 'boat_bonus_maths_right', 0,
                       'boat_shop_maths_right', 0,
                       'boat_visits', 0, 'boat_days', 0))
$$;

create function public.boat_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a voyage (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.boat_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.boat_saves t
$$;

create function public.boat_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(v.started_at) from public.boat_visits v where v.player = boat_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('boat', 'boat_enabled', 'public.boat_counts(uuid)', 'public.boat_point_rules()',
  'public.boat_players_list()', null, 'public.boat_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('boat_bail_maths_right'), ('boat_lock_maths_right'), ('boat_bonus_maths_right'), ('boat_shop_maths_right'),
       ('boat_visits'), ('boat_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('boat-first', 'boat', 'First Voyage', '⛵', 'boat_visits', 1, 1, 'Finish your first voyage (5 maths moments).', 1),
  ('boat-bail1', 'boat', 'Bail Out', '🪣', 'boat_bail_maths_right', 1, 2, 'Bail out a soaked boat and keep sailing.', 1),
  ('boat-lock5', 'boat', 'Lock Keeper', '🚪', 'boat_lock_maths_right', 5, 3, 'Win the lock keeper''s lanterns 5 times.', 1),
  ('boat-bonus10', 'boat', 'Lantern Bonus', '🏮', 'boat_bonus_maths_right', 10, 4, 'Win 10 lantern bonuses after a sail.', 2),
  ('boat-shop5', 'boat', 'Boat Builder', '🎨', 'boat_shop_maths_right', 5, 5, 'Buy 5 looks in the Boat Shed.', 2),
  ('boat-bail25', 'boat', 'Unsinkable', '🛟', 'boat_bail_maths_right', 25, 6, 'Bail out 25 times.', 2),
  ('boat-visits25', 'boat', 'Old Salt', '⚓', 'boat_visits', 25, 7, 'Finish 25 voyages.', 3),
  ('boat-days10', 'boat', 'Rainy Days', '🌧️', 'boat_days', 10, 8, 'Finish a voyage on 10 different days.', 3);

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

-- The Progress tab's "Other games" column: voyages finished.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select pb.player, ''boat'', pb.visits,\n'
  || E'             coalesce((select max(v.started_at) from public.boat_visits v where v.player = pb.player), pb.updated_at)\n'
  || E'        from public.boat_saves pb join students s on s.id = pb.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_boat_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('bail', t.bail, 'lock', t.lock, 'bonus', t.bonus, 'shop', t.shop,
                                    'visits', t.visits, 'days', t.days, 'lastPlayed', t.updated_at)
          from public.boat_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261218184704_klepto.sql; shared/quests/kinds.ts has the same list):
--   boat-daily  finish 1 voyage on 5 of 7 days      boat-total  finish 5 voyages in the week
-- A voyage counts when its last answer closes it (right or wrong); a visit left open and replaced doesn't count.
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('boat-daily', 'boat_enabled', 362, 'days', 'boat_finishes', 1),
  ('boat-total', 'boat_enabled', 363, 'total', 'boat_finishes', 5);

create function public.boat_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'boat_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Paper Boat quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.boat_visits
for each row execute function public.boat_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Boat Trophy, for finishing a voyage on 20 different NZ days (right or wrong answers alike).
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('boat-trophy', 'boat', 'Golden Boat Trophy', 'Finish a Paper Boat voyage on 20 different days.', 'trophy', 'once', null, 499);

create function public.boat_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.days >= 20 and (tg_op = 'INSERT' or old.days < 20) then
    perform public.award_trophy(new.player, 'boat-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Paper Boat trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of days on public.boat_saves
for each row
execute function public.boat_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.boat_load(uuid), public.boat_open_visit(uuid), public.boat_start(uuid, text, jsonb),
  public.boat_claim(uuid, text, integer, boolean, text), public.boat_save(uuid, integer, jsonb),
  public.teacher_set_boat(boolean, uuid), public.boat_counts(uuid), public.boat_point_rules(), public.boat_players_list(),
  public.boat_last_played(uuid), public.teacher_boat_student(uuid), public.boat_quest_tally(),
  public.boat_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_boat(boolean, uuid), public.teacher_boat_student(uuid) to authenticated;
grant execute on function
  public.boat_load(uuid), public.boat_open_visit(uuid), public.boat_start(uuid, text, jsonb),
  public.boat_claim(uuid, text, integer, boolean, text), public.boat_save(uuid, integer, jsonb)
to service_role;
