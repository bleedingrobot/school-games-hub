-- Cozy Island (the 3D island, id cozy): the server side and the hub (docs/COZY-PLAN.md). Built like Neon Jump
-- (20261129144003_neonjump.sql).
--
-- 1. cozy_saves: one row a pupil. The island's own save (garden beds, pantry, journal ticks: decides nothing that counts)
--    with its version, and the tallies the server keeps as it marks answers (fish landed, plants picked, dishes cooked,
--    birds snapped, visits finished, days with a visit). Only the `cozy` server function writes it.
-- 2. cozy_visits: one row a visit (one go: six maths moments). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in cozy_saves).
-- 3. The switch (per class): app_settings.cozy_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished visit),
--    the Progress tab's "Other games" block, a class quest pair. Not a season game; no daily limit (it is practice, and
--    points stop at 40 a day anyway).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.cozy_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  island jsonb not null default '{}'::jsonb check (jsonb_typeof(island) = 'object'),
  version integer not null default 1 check (version >= 1),
  fish integer not null default 0 check (fish >= 0),
  garden integer not null default 0 check (garden >= 0),
  cook integer not null default 0 check (cook >= 0),
  bird integer not null default 0 check (bird >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  updated_at timestamptz not null default now()
);

create table public.cozy_visits (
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
create unique index cozy_visits_seed on public.cozy_visits (player, seed);
create index cozy_visits_by_player on public.cozy_visits (player, started_at);
create index cozy_visits_open on public.cozy_visits (player) where open;

alter table public.cozy_saves enable row level security;
alter table public.cozy_visits enable row level security;
revoke all on public.cozy_saves, public.cozy_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { island, version, tallies } or null if they've never played.
create function public.cozy_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('island', t.island, 'version', t.version,
                                    'tallies', jsonb_build_object('fish', t.fish, 'garden', t.garden, 'cook', t.cook,
                                                                  'bird', t.bird, 'visits', t.visits, 'days', t.days))
          from public.cozy_saves t where t.player = cozy_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.cozy_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.cozy_visits v where v.player = cozy_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.cozy_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.cozy_visits v where v.player = cozy_start.player and v.seed = cozy_start.seed) then
    return false;
  end if;
  update public.cozy_visits v set open = false where v.player = cozy_start.player and v.open;
  delete from public.cozy_visits v
  where v.player = cozy_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.cozy_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.cozy_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('fish', 'garden', 'cook', 'bird') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.cozy_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = cozy_claim.player and t.seed = cozy_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.cozy_saves as s (player) values (cozy_claim.player) on conflict on constraint cozy_saves_pkey do nothing;
  update public.cozy_saves s
  set fish = s.fish + case when right_answer and activity = 'fish' then 1 else 0 end,
      garden = s.garden + case when right_answer and activity = 'garden' then 1 else 0 end,
      cook = s.cook + case when right_answer and activity = 'cook' then 1 else 0 end,
      bird = s.bird + case when right_answer and activity = 'bird' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = cozy_claim.player;

  if done then
    update public.cozy_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the island's own save if the version still matches. Version 0 means the pupil has no island save yet (a row made
-- by cozy_claim keeps version 1 with an empty island, so a first save then must send 1: the server reads it from cozy_load).
create function public.cozy_save(player uuid, version integer, island jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(island) is distinct from 'object' or version is null or version < 0 or length(island::text) > 60000 then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.cozy_saves (player, island) values (player, island)
    on conflict on constraint cozy_saves_pkey do nothing;
  else
    update public.cozy_saves t
    set island = cozy_save.island, version = t.version + 1, updated_at = now()
    where t.player = cozy_save.player and t.version = cozy_save.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column cozy_enabled boolean not null default true;

create function public.teacher_set_cozy(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Cozy Island setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set cozy_enabled = teacher_set_cozy.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits and days are effort.
create function public.cozy_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'cozy_fish_maths_right', t.fish, 'cozy_garden_maths_right', t.garden, 'cozy_cook_maths_right', t.cook,
    'cozy_bird_maths_right', t.bird, 'cozy_visits', t.visits, 'cozy_days', t.days)
    from public.cozy_saves t where t.player = who),
    jsonb_build_object('cozy_fish_maths_right', 0, 'cozy_garden_maths_right', 0, 'cozy_cook_maths_right', 0,
                       'cozy_bird_maths_right', 0, 'cozy_visits', 0, 'cozy_days', 0))
$$;

create function public.cozy_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a visit (six maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.cozy_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.cozy_saves t
$$;

create function public.cozy_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(v.started_at) from public.cozy_visits v where v.player = cozy_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('cozy', 'cozy_enabled', 'public.cozy_counts(uuid)', 'public.cozy_point_rules()',
  'public.cozy_players_list()', null, 'public.cozy_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('cozy_fish_maths_right'), ('cozy_garden_maths_right'), ('cozy_cook_maths_right'), ('cozy_bird_maths_right'),
       ('cozy_visits'), ('cozy_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('cozy-first', 'cozy', 'Island Visitor', '🏝️', 'cozy_visits', 1, 1, 'Finish your first visit to Cozy Island.', 1),
  ('cozy-fish1', 'cozy', 'First Catch', '🎣', 'cozy_fish_maths_right', 1, 2, 'Land your first fish.', 1),
  ('cozy-garden10', 'cozy', 'Green Thumb', '🌻', 'cozy_garden_maths_right', 10, 3, 'Pick 10 plants from your garden.', 1),
  ('cozy-cook10', 'cozy', 'Campfire Cook', '🍲', 'cozy_cook_maths_right', 10, 4, 'Cook 10 dishes at the campfire.', 2),
  ('cozy-bird12', 'cozy', 'Bird Spotter', '🐦', 'cozy_bird_maths_right', 12, 5, 'Snap 12 bird photos.', 2),
  ('cozy-fish50', 'cozy', 'Master Angler', '🐟', 'cozy_fish_maths_right', 50, 6, 'Land 50 fish.', 3),
  ('cozy-visits25', 'cozy', 'Island Regular', '🛶', 'cozy_visits', 25, 7, 'Finish 25 visits.', 2),
  ('cozy-days10', 'cozy', 'Mochi''s Friend', '🐱', 'cozy_days', 10, 8, 'Visit the island on 10 different days.', 3);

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

-- The Progress tab's "Other games" column: visits finished.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.falcon_saves f join students s on s.id = f.player\n',
  E'        from public.falcon_saves f join students s on s.id = f.player\n'
  || E'      union all\n'
  || E'      select c.player, ''cozy'', c.visits,\n'
  || E'             coalesce((select max(v.started_at) from public.cozy_visits v where v.player = c.player), c.updated_at)\n'
  || E'        from public.cozy_saves c join students s on s.id = c.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_cozy_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('fish', t.fish, 'garden', t.garden, 'cook', t.cook, 'bird', t.bird,
                                    'visits', t.visits, 'days', t.days, 'lastPlayed', t.updated_at)
          from public.cozy_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261217234604_falcon_iron_more_quests.sql; shared/quests/kinds.ts has the same list):
--   cozy-daily  finish 1 visit on 5 of 7 days      cozy-total  finish 5 visits in the week
-- A visit counts when its last answer closes it (right or wrong); a visit left open and replaced doesn't count.
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('cozy-daily', 'cozy_enabled', 330, 'days', 'cozy_finishes', 1),
  ('cozy-total', 'cozy_enabled', 331, 'total', 'cozy_finishes', 5);

create function public.cozy_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'cozy_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Cozy Island quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.cozy_visits
for each row execute function public.cozy_quest_tally();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.cozy_load(uuid), public.cozy_open_visit(uuid), public.cozy_start(uuid, text, jsonb),
  public.cozy_claim(uuid, text, integer, boolean, text), public.cozy_save(uuid, integer, jsonb),
  public.teacher_set_cozy(boolean, uuid), public.cozy_counts(uuid), public.cozy_point_rules(), public.cozy_players_list(),
  public.cozy_last_played(uuid), public.teacher_cozy_student(uuid), public.cozy_quest_tally()
from public, anon, authenticated;
grant execute on function public.teacher_set_cozy(boolean, uuid), public.teacher_cozy_student(uuid) to authenticated;
grant execute on function
  public.cozy_load(uuid), public.cozy_open_visit(uuid), public.cozy_start(uuid, text, jsonb),
  public.cozy_claim(uuid, text, integer, boolean, text), public.cozy_save(uuid, integer, jsonb)
to service_role;
