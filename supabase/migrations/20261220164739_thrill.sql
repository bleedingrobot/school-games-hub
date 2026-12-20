-- Thrill Park (the theme park builder made from OpenCoaster; id thrill): the server side and the hub (docs/THRILL-PLAN.md).
-- Built the same way as Tiny Town (20261218042235_tinytown.sql).
--
-- 1. thrill_saves: one row a pupil. Their progress as shared/thrill/progress.ts keeps it (grants, perfect grants, right
--    answers, park money given, best rides/guests/rating, scenarios won, guide), the park itself (OpenCoaster's save, gzipped,
--    base64) with its scenario, name and ride count. Saved only by the `thrill` server function, and only if its version
--    still matches.
-- 2. thrill_grants: one row a park grant started. Its questions as the server made them (way A: pupils never see the
--    answers), the answers marked so far (each once), and once finished, right answers and money. A seed is used once per
--    pupil and a grant finishes once. Grants over 60 days old go.
-- 3. The switches (per class): app_settings.thrill_enabled, thrill_maths ('off', 'choose' or 'on'), teacher_set_thrill().
-- 4. The hub: hub_games hooks, achievements, a trophy, a daily and a weekly class quest. Not a season game.
-- 5. Shared functions edited by exact match of their newest body (teacher_set_unlimited_today, teacher_progress_other_games),
--    and century_turns_games() made again with thrill.

create table public.thrill_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  progress jsonb not null check (jsonb_typeof(progress) = 'object'),
  park text check (park is null or length(park) <= 4000000),
  scenario text check (scenario is null or scenario ~ '^[a-z0-9-]{1,60}$'),
  park_name text check (park_name is null or length(park_name) <= 80),
  rides integer not null default 0 check (rides >= 0),
  version integer not null default 1 check (version >= 1),
  updated_at timestamptz not null default now()
);

create table public.thrill_grants (
  id bigint generated always as identity primary key,
  player uuid not null references public.profiles (id) on delete cascade,
  seed text not null check (seed ~ '^[0-9]{6,18}$'),
  maths boolean not null default true,
  questions jsonb not null default '[]'::jsonb check (jsonb_typeof(questions) = 'array'),
  marks jsonb not null default '{}'::jsonb check (jsonb_typeof(marks) = 'object'),
  open boolean not null default true,
  started_at timestamptz not null default now(),
  started_day date not null default (now() at time zone 'Pacific/Auckland')::date,
  finished_at timestamptz,
  finished_day date,
  right_count integer check (right_count is null or right_count >= 0),
  cash integer check (cash is null or cash >= 0)
);
create unique index thrill_grants_seed on public.thrill_grants (player, seed);
create index thrill_grants_by_player on public.thrill_grants (player, started_at);
create index thrill_grants_open on public.thrill_grants (player) where open;

alter table public.thrill_saves enable row level security;
alter table public.thrill_grants enable row level security;
revoke all on public.thrill_saves, public.thrill_grants from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

create function public.thrill_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('progress', t.progress, 'park', t.park, 'scenario', t.scenario, 'name', t.park_name,
                                    'rides', t.rides, 'version', t.version)
          from public.thrill_saves t where t.player = thrill_load.player);
end;
$$;

create function public.thrill_grants_today(player uuid, day date)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'started', (select count(*) from public.thrill_grants g where g.player = thrill_grants_today.player and g.started_day = day),
    'finished', (select count(*) from public.thrill_grants g where g.player = thrill_grants_today.player and g.finished_day = day))
$$;

-- The pupil's open grant (at most one), or null.
create function public.thrill_open_grant(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', g.seed, 'grant', jsonb_build_object('maths', g.maths, 'questions', g.questions, 'marks', g.marks, 'open', g.open))
  from public.thrill_grants g where g.player = thrill_open_grant.player and g.open
  order by g.started_at desc limit 1
$$;

-- Keeps a new grant. False if the pupil has used this seed before. (The server function finishes any open grant first.)
create function public.thrill_start_grant(player uuid, seed text, maths boolean, questions jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(questions) is distinct from 'array' or maths is null then
    raise exception 'That grant is not right.' using errcode = '22023';
  end if;
  if exists (select 1 from public.thrill_grants g where g.player = thrill_start_grant.player and g.seed = thrill_start_grant.seed) then
    return false;
  end if;
  update public.thrill_grants g set open = false where g.player = thrill_start_grant.player and g.open;
  delete from public.thrill_grants g
  where g.player = thrill_start_grant.player and not g.open and g.started_at < now() - interval '60 days';
  insert into public.thrill_grants (player, seed, maths, questions) values (player, seed, maths, questions);
  return true;
end;
$$;

create function public.thrill_grant(player uuid, seed text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('maths', g.maths, 'questions', g.questions, 'marks', g.marks, 'open', g.open)
  from public.thrill_grants g where g.player = thrill_grant.player and g.seed = thrill_grant.seed
$$;

create function public.thrill_claim(player uuid, seed text, slot integer, right_answer boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if slot is null or slot < 0 or slot > 20 or right_answer is null then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.thrill_grants g
  set marks = g.marks || jsonb_build_object(slot::text, right_answer)
  where g.player = thrill_claim.player and g.seed = thrill_claim.seed and g.open and not (g.marks ? slot::text);
  return found;
end;
$$;

-- Finishes an open grant and saves the pupil's new progress, together. False if the grant had already finished or the
-- version moved on. Version 0 means the pupil has no save yet.
create function public.thrill_finish_grant(player uuid, seed text, version integer, progress jsonb, right_count integer, cash integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if jsonb_typeof(progress) is distinct from 'object' or right_count is null or right_count < 0 or cash is null or cash < 0
     or version is null or version < 0 then
    raise exception 'That grant is not right.' using errcode = '22023';
  end if;
  perform 1 from public.thrill_grants g where g.player = thrill_finish_grant.player and g.seed = thrill_finish_grant.seed and g.open for update;
  if not found then
    return false;
  end if;
  if version = 0 then
    insert into public.thrill_saves (player, progress) values (player, progress)
    on conflict on constraint thrill_saves_pkey do nothing;
  else
    update public.thrill_saves t
    set progress = thrill_finish_grant.progress, version = t.version + 1, updated_at = now()
    where t.player = thrill_finish_grant.player and t.version = thrill_finish_grant.version;
  end if;
  if not found then
    return false;
  end if;
  update public.thrill_grants g
  set open = false, finished_at = now(), finished_day = (now() at time zone 'Pacific/Auckland')::date,
      right_count = thrill_finish_grant.right_count, cash = thrill_finish_grant.cash
  where g.player = thrill_finish_grant.player and g.seed = thrill_finish_grant.seed;
  return true;
end;
$$;

create function public.thrill_save_progress(player uuid, version integer, progress jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(progress) is distinct from 'object' or version is null or version < 0 then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.thrill_saves (player, progress) values (player, progress)
    on conflict on constraint thrill_saves_pkey do nothing;
  else
    update public.thrill_saves t
    set progress = thrill_save_progress.progress, version = t.version + 1, updated_at = now()
    where t.player = thrill_save_progress.player and t.version = thrill_save_progress.version;
  end if;
  return found;
end;
$$;

-- Saves the park (the server function has read its header back) with the progress. False if the version moved on.
create function public.thrill_save_park(player uuid, version integer, progress jsonb, park text, scenario text, park_name text, rides integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(progress) is distinct from 'object' or version is null or version < 0 or park is null or length(park) > 4000000
     or scenario is null or scenario !~ '^[a-z0-9-]{1,60}$' or park_name is null or length(park_name) > 80
     or rides is null or rides < 0 then
    raise exception 'That park is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.thrill_saves (player, progress, park, scenario, park_name, rides)
    values (player, progress, park, scenario, park_name, rides)
    on conflict on constraint thrill_saves_pkey do nothing;
  else
    update public.thrill_saves t
    set progress = thrill_save_park.progress, park = thrill_save_park.park, scenario = thrill_save_park.scenario,
        park_name = thrill_save_park.park_name, rides = thrill_save_park.rides, version = t.version + 1, updated_at = now()
    where t.player = thrill_save_park.player and t.version = thrill_save_park.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switches
-- ---------------------------------------------------------------------------

alter table public.app_settings add column thrill_enabled boolean not null default true;
alter table public.app_settings add column thrill_maths text not null default 'on' check (thrill_maths in ('off', 'choose', 'on'));

create function public.teacher_set_thrill(enabled boolean default null, maths text default null, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if (enabled is null and maths is null) or (maths is not null and maths not in ('off', 'choose', 'on')) then
    raise exception 'Unknown Thrill Park setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s
  set thrill_enabled = coalesce(teacher_set_thrill.enabled, s.thrill_enabled),
      thrill_maths = coalesce(teacher_set_thrill.maths, s.thrill_maths)
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- From thrill_saves.progress: best rides and guests in a saved park, scenarios won, grants finished, perfect grants (a maths
-- measure: its name ends in maths_right, so the main Leaderboard board leaves it out).
create function public.thrill_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'thrill_rides', coalesce((select (t.progress ->> 'ridesBest')::int from public.thrill_saves t where t.player = who), 0),
    'thrill_guests', coalesce((select (t.progress ->> 'guestsBest')::int from public.thrill_saves t where t.player = who), 0),
    'thrill_wins', coalesce((select jsonb_array_length(coalesce(t.progress -> 'wins', '[]'::jsonb)) from public.thrill_saves t where t.player = who), 0),
    'thrill_grants', coalesce((select (t.progress ->> 'grants')::int from public.thrill_saves t where t.player = who), 0),
    'thrill_perfect_maths_right', coalesce((select (t.progress ->> 'perfect')::int from public.thrill_saves t where t.player = who), 0))
$$;

-- The lines on How points work (shared/thrill/config.ts POINTS and POINT_GRANTS_A_DAY).
create function public.thrill_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a park grant: 3 points.',
    'All 5 answers right: 2 more.',
    'Only your first 5 park grants each day earn points.'))
$$;

create function public.thrill_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.thrill_saves t
$$;

create function public.thrill_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.thrill_saves t where t.player = thrill_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('thrill', 'thrill_enabled', 'public.thrill_counts(uuid)', 'public.thrill_point_rules()',
  'public.thrill_players_list()', null, 'public.thrill_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('thrill_rides'), ('thrill_guests'), ('thrill_wins'), ('thrill_grants'), ('thrill_perfect_maths_right');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('thrill-first-ride', 'thrill', 'Opening Day', '🎠', 'thrill_rides', 1, 1, 'Have a park with its first ride in Thrill Park.', 1),
  ('thrill-fun-fair', 'thrill', 'Fun Fair', '🎡', 'thrill_rides', 5, 2, 'Have a park with 5 rides.', 1),
  ('thrill-tycoon', 'thrill', 'Theme Park Tycoon', '🎢', 'thrill_rides', 15, 3, 'Have a park with 15 rides.', 3),
  ('thrill-crowd', 'thrill', 'Big Crowd', '🎟️', 'thrill_guests', 100, 4, 'Have 100 guests in your park.', 1),
  ('thrill-packed', 'thrill', 'Packed Park', '🎪', 'thrill_guests', 500, 5, 'Have 500 guests in your park.', 2),
  ('thrill-champion', 'thrill', 'Park Champion', '🏅', 'thrill_wins', 1, 6, 'Reach a park’s goal before its deadline.', 2),
  ('thrill-grants', 'thrill', 'Grant Winner', '💰', 'thrill_grants', 10, 7, 'Finish 10 park grants.', 1),
  ('thrill-perfect', 'thrill', 'Top Marks', '⭐', 'thrill_perfect_maths_right', 10, 8, 'Get all 5 right in 10 park grants.', 2);

-- ---------------------------------------------------------------------------
-- Shared functions: one more line each, by exact edit of the newest body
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

-- Unlimited today: the newest list has 'cinderwatch', 'snack' once (20261220120822_snack_rounds.sql).
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'''snack'', ''spout''',
  E'''snack'', ''spout'', ''thrill'''
]]);

-- The Progress tab's "Other games" column: park grants finished. Anchored on the newest block (Spout Town's, 20261220163512_spout.sql).
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.spout_saves sp join students s on s.id = sp.player\n',
  E'        from public.spout_saves sp join students s on s.id = sp.player\n'
  || E'      union all\n'
  || E'      select th.player, ''thrill'', coalesce((th.progress ->> ''grants'')::int, 0), th.updated_at\n'
  || E'        from public.thrill_saves th join students s on s.id = th.player\n'
]]);

create function public.teacher_thrill_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('progress', t.progress, 'rides', t.rides, 'park', t.park_name, 'lastPlayed', t.updated_at)
          from public.thrill_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Trophy: Golden Coaster Trophy, reach the goal of 3 different parks (scenarios won). Never for maths.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('thrill-trophy', 'thrill', 'Golden Coaster Trophy', 'Reach the goal of 3 different parks in Thrill Park.', 'trophy', 'once', null, 515);

create function public.thrill_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if jsonb_array_length(coalesce(new.progress -> 'wins', '[]'::jsonb)) >= 3
     and (tg_op = 'INSERT' or jsonb_array_length(coalesce(old.progress -> 'wins', '[]'::jsonb)) < 3) then
    perform public.award_trophy(new.player, 'thrill-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Thrill Park trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of progress on public.thrill_saves
for each row
execute function public.thrill_save_trophies();

-- ---------------------------------------------------------------------------
-- Class quests (20261217234604_falcon_iron_more_quests.sql's pattern; shared/quests/kinds.ts has the same rows):
--   thrill-daily  finish 1 park grant on 5 of 7 days     thrill-total  finish 8 park grants in the week   (6 grants a day)
-- Any result counts: quests reward playing, never right answers.
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('thrill-daily', 'thrill_enabled', 372, 'days', 'thrill_grants', 1),
  ('thrill-total', 'thrill_enabled', 373, 'total', 'thrill_grants', 8);

create function public.thrill_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'thrill_grants', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Thrill Park quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.thrill_grants
for each row execute function public.thrill_quest_tally();

-- ---------------------------------------------------------------------------
-- Century Chests can give a Bonus Turns Day in Thrill Park too (mirrors UNLIMITED_GAMES; shared/century/choices.test.ts checks):
-- the newest body (20261220120822_snack_rounds.sql) plus thrill, made whole.
-- ---------------------------------------------------------------------------

create or replace function public.century_turns_games()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array[
    'dragon-maths',
    'clan-quest',
    'monsters',
    'diamond',
    'trader',
    'isles',
    'goblinstorm',
    'toonflap',
    'marble',
    'circuit',
    'bonkers',
    'neonjump',
    'iron',
    'falcon',
    'boostball',
    'brawl',
    'deepglow',
    'tinytown',
    'cinderwatch',
    'snack',
    'spout',
    'thrill'
  ]::text[]
$$;
revoke execute on function public.century_turns_games() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.thrill_load(uuid), public.thrill_grants_today(uuid, date), public.thrill_open_grant(uuid),
  public.thrill_start_grant(uuid, text, boolean, jsonb), public.thrill_grant(uuid, text),
  public.thrill_claim(uuid, text, integer, boolean), public.thrill_finish_grant(uuid, text, integer, jsonb, integer, integer),
  public.thrill_save_progress(uuid, integer, jsonb), public.thrill_save_park(uuid, integer, jsonb, text, text, text, integer),
  public.teacher_set_thrill(boolean, text, uuid), public.teacher_thrill_student(uuid), public.thrill_save_trophies(),
  public.thrill_quest_tally(), public.thrill_counts(uuid), public.thrill_point_rules(), public.thrill_players_list(),
  public.thrill_last_played(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_thrill(boolean, text, uuid), public.teacher_thrill_student(uuid) to authenticated;
grant execute on function
  public.thrill_load(uuid), public.thrill_grants_today(uuid, date), public.thrill_open_grant(uuid),
  public.thrill_start_grant(uuid, text, boolean, jsonb), public.thrill_grant(uuid, text),
  public.thrill_claim(uuid, text, integer, boolean), public.thrill_finish_grant(uuid, text, integer, jsonb, integer, integer),
  public.thrill_save_progress(uuid, integer, jsonb), public.thrill_save_park(uuid, integer, jsonb, text, text, text, integer)
to service_role;
