-- Harvest Hollow (3D farm maths game; id hollow): the server side and the hub (docs/HOLLOW-PLAN.md). Built like Potion Shop
-- (20261129094442_potion.sql): one saved farm a pupil, worked out by the `hollow` server function.
--
-- 1. hollow_farms: one row a pupil, as shared/hollow/handle.ts keeps it (toRow): the farm, the batch of questions made
--    from their maths focus (with the answers, which is why pupils can never read this table), the question being asked,
--    today's right answers and the guide flag. Saved only by the `hollow` function, and only if its version still matches.
-- 2. The switch (per class): app_settings.hollow_enabled (on to start; the code switch holds the game back).
-- 3. The hub: hub_games hooks, 8 achievements, the Harvest Hollow Trophy (levels 5, 10 and 20), points from the function.
--    Not a season game: the farm is kept for good.
-- 4. Class quests: hollow-daily "Daily Harvest" (10 right answers on 5 of 7 days) and hollow-total "Busy Farmer" (fill 15
--    orders in the week), counted by a watcher on hollow_farms (shared/quests/kinds.ts has the same list).
-- 5. Teacher reads: teacher_hollow_class(class) for the Games table, and one more block in teacher_progress_other_games
--    (level reached, of 20), by exact edit of its newest body. Site Pulse counts a day of answering, like Potion Shop.
-- Depends on 20261017001100_gem_keep.sql (gem_keep_check_player) and 20261020000100_game_hooks.sql.

create table public.hollow_farms (
  player uuid primary key references public.profiles (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and jsonb_typeof(data -> 'farm') = 'object'),
  version integer not null default 1 check (version >= 1),
  updated_at timestamptz not null default now()
);

alter table public.hollow_farms enable row level security;
revoke all on public.hollow_farms from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

create function public.hollow_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('data', f.data, 'version', f.version) from public.hollow_farms f where f.player = hollow_load.player);
end;
$$;

-- Saves the farm if its version still matches (0 = the first save). False if it moved on (another tab saved first).
create function public.hollow_save(player uuid, version integer, data jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(data) is distinct from 'object' or jsonb_typeof(data -> 'farm') is distinct from 'object'
     or version is null or version < 0 or octet_length(data::text) > 200000 then
    raise exception 'That farm is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.hollow_farms (player, data) values (player, data)
    on conflict on constraint hollow_farms_pkey do nothing;
  else
    update public.hollow_farms f
    set data = hollow_save.data, version = f.version + 1, updated_at = now()
    where f.player = hollow_save.player and f.version = hollow_save.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column hollow_enabled boolean not null default true;

create function public.teacher_set_hollow(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Harvest Hollow setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s
  set hollow_enabled = teacher_set_hollow.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- The measures, the same as countsOf in shared/hollow/engine.ts. They measure the farm, not maths level.
create function public.hollow_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with f as (select coalesce((select h.data -> 'farm' from public.hollow_farms h where h.player = who), '{}'::jsonb) as s)
  select jsonb_build_object(
    'hollow_level', coalesce(floor((f.s ->> 'best')::numeric)::int, 0),
    'hollow_orders', least(coalesce(floor((f.s ->> 'ordersDone')::numeric), 0), 2000000000)::bigint,
    'hollow_harvest', least(coalesce(floor((f.s ->> 'harvested')::numeric), 0), 2000000000)::bigint)
  from f
$$;

create function public.hollow_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Every 5 right answers: 1 point (up to 10 points a day).',
    'Reach a new farm level: 2 points.'))
$$;

create function public.hollow_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select f.player from public.hollow_farms f
$$;

create function public.hollow_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select f.updated_at from public.hollow_farms f where f.player = hollow_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('hollow', 'hollow_enabled', 'public.hollow_counts(uuid)', 'public.hollow_point_rules()',
  'public.hollow_players_list()', null, 'public.hollow_last_played(uuid)', true);

insert into public.achievement_measures (measure) values ('hollow_level'), ('hollow_orders'), ('hollow_harvest');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('hollow-sprout', 'hollow', 'Green Thumb', '🌱', 'hollow_harvest', 20, 1, 'Harvest 20 crops in Harvest Hollow.', 1),
  ('hollow-first-order', 'hollow', 'Happy Customer', '📦', 'hollow_orders', 1, 2, 'Fill your first order in Harvest Hollow.', 1),
  ('hollow-level-5', 'hollow', 'Busy Bee', '🐝', 'hollow_level', 5, 3, 'Reach farm level 5 in Harvest Hollow.', 1),
  ('hollow-orders-25', 'hollow', 'Town Favourite', '🧺', 'hollow_orders', 25, 4, 'Fill 25 orders in Harvest Hollow.', 2),
  ('hollow-harvest-500', 'hollow', 'Bumper Crop', '🌽', 'hollow_harvest', 500, 5, 'Harvest 500 crops in Harvest Hollow.', 2),
  ('hollow-level-10', 'hollow', 'Prize Farmer', '🎀', 'hollow_level', 10, 6, 'Reach farm level 10 in Harvest Hollow.', 2),
  ('hollow-orders-100', 'hollow', 'Hollow Hero', '🏡', 'hollow_orders', 100, 7, 'Fill 100 orders in Harvest Hollow.', 3),
  ('hollow-level-20', 'hollow', 'Master of the Hollow', '🌻', 'hollow_level', 20, 8, 'Reach farm level 20 in Harvest Hollow.', 3);

-- ---------------------------------------------------------------------------
-- The Harvest Hollow Trophy (bronze at level 5, silver at 10, gold at 20) and the class quests, from one watcher
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('hollow-farm', 'hollow', 'Harvest Hollow Trophy', 'Grow your farm in Harvest Hollow: level 5 for bronze, 10 for silver, 20 for gold.', 'trophy', 'steps', null, 375);

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('hollow-daily', 'hollow_enabled', 190, 'days', 'hollow_right', 10),
  ('hollow-total', 'hollow_enabled', 191, 'total', 'hollow_filled', 15);

-- Server only. Safe to call again: award_trophy adds nothing twice.
create function public.hollow_rewards(who uuid, data jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  best integer := coalesce((data -> 'farm' ->> 'best')::int, 1);
  step integer;
begin
  for step in 1..3 loop
    if best >= (array[5, 10, 20])[step] then
      perform public.award_trophy(who, 'hollow-farm', jsonb_build_object('step', step));
    end if;
  end loop;
end;
$$;

-- After each save: the trophy, and the quests (a right answer moves rightAll on; a filled order moves farm.ordersDone on).
-- A failure here never loses the save.
create function public.hollow_after_save()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  right_more integer := coalesce((new.data ->> 'rightAll')::int, 0) - coalesce((old.data ->> 'rightAll')::int, 0);
  filled_more integer := coalesce((new.data -> 'farm' ->> 'ordersDone')::int, 0) - coalesce((old.data -> 'farm' ->> 'ordersDone')::int, 0);
begin
  begin
    if coalesce((new.data -> 'farm' ->> 'best')::int, 1) is distinct from coalesce((old.data -> 'farm' ->> 'best')::int, 1) then
      perform public.hollow_rewards(new.player, new.data);
    end if;
  exception when others then
    raise warning 'hollow rewards failed (%)', sqlstate;
  end;
  begin
    if right_more between 1 and 5 then
      perform public.quest_add(new.player, 'hollow_right', right_more);
    end if;
    if filled_more between 1 and 50 then
      perform public.quest_add(new.player, 'hollow_filled', filled_more);
    end if;
  exception when others then
    raise warning 'a Harvest Hollow quest tally failed (%)', sqlstate;
  end;
  return null;
end;
$$;

create trigger hollow_after_save after update of data on public.hollow_farms
for each row execute function public.hollow_after_save();

-- ---------------------------------------------------------------------------
-- The teacher's reads
-- ---------------------------------------------------------------------------

-- One read for the Games table: pupils playing, the highest level, orders filled and right answers today.
create function public.teacher_hollow_class(target_class uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if target_class is null or not public.teaches_class(target_class) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  return (
    with students as (
      select s.id from public.my_students() s(id)
      where exists (select 1 from public.class_members m where m.student_id = s.id and m.class_id = target_class)
    ),
    farms as (select f.data from public.hollow_farms f join students s on s.id = f.player)
    select jsonb_build_object(
      'players', (select count(*) from farms),
      'level', coalesce((select max(floor((h.data -> 'farm' ->> 'best')::numeric)) from farms h), 0),
      'orders', coalesce((select sum(floor((h.data -> 'farm' ->> 'ordersDone')::numeric)) from farms h), 0),
      'rightToday', coalesce((select sum((h.data ->> 'rightToday')::int) from farms h
                              where h.data ->> 'day' = ((now() at time zone 'Pacific/Auckland')::date)::text), 0))
  );
end;
$$;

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

-- The Progress tab's "Other games" column: farm level reached. Goes after the falcon block (20261217151112_falcon.sql).
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.falcon_saves f join students s on s.id = f.player\n',
  E'        from public.falcon_saves f join students s on s.id = f.player\n'
  || E'      union all\n'
  || E'      select h.player, ''hollow'', coalesce(floor((h.data -> ''farm'' ->> ''best'')::numeric)::integer, 0), h.updated_at\n'
  || E'        from public.hollow_farms h join students s on s.id = h.player\n'
]]);

-- Site Pulse: a day with answers in Harvest Hollow is one play (like Potion Shop); its scored_games rows are left out.
select pg_temp.edit_function('public.pulse_plays(integer)', array[
  array[E'''marble'', ''potion'',', E'''marble'', ''potion'', ''hollow'','],
  array[
    E'    union all select ''potion'', q.player, min(q.at) from public.question_log q where q.game = ''potion''\n'
    || E'      group by q.player, (q.at at time zone ''Pacific/Auckland'')::date\n',
    E'    union all select ''potion'', q.player, min(q.at) from public.question_log q where q.game = ''potion''\n'
    || E'      group by q.player, (q.at at time zone ''Pacific/Auckland'')::date\n'
    || E'    union all select ''hollow'', q.player, min(q.at) from public.question_log q where q.game = ''hollow''\n'
    || E'      group by q.player, (q.at at time zone ''Pacific/Auckland'')::date\n'
  ]
]);

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.hollow_load(uuid), public.hollow_save(uuid, integer, jsonb), public.teacher_set_hollow(boolean, uuid),
  public.teacher_hollow_class(uuid), public.hollow_counts(uuid), public.hollow_point_rules(), public.hollow_players_list(),
  public.hollow_last_played(uuid), public.hollow_rewards(uuid, jsonb), public.hollow_after_save()
from public, anon, authenticated;
grant execute on function public.teacher_set_hollow(boolean, uuid), public.teacher_hollow_class(uuid) to authenticated;
grant execute on function public.hollow_load(uuid), public.hollow_save(uuid, integer, jsonb) to service_role;
