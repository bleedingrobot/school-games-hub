-- Potion Shop (maths-powered idle game; id potion): the server side and the hub (docs/POTION-PLAN.md, stages H.1 to H.4).
-- Built the same way as Star Web solo (20261125001500_starweb.sql).
--
-- 1. potion_shops: one row a pupil. Their shop as shared/potion/handle.ts keeps it (toRow): the shop itself, the batch of
--    questions the server made from their maths focus (with the answers, which is why pupils can never read this table),
--    the question being asked, today's right answers and the guide flag. Saved only by the `potion` server function, and
--    only if its version still matches.
-- 2. The switch (per class): app_settings.potion_enabled (on to start; the code switch holds the game back).
-- 3. The hub: hub_games hooks, achievements, points from the function (add_game_points). Not a season game: the shop is
--    kept for good (James, 28 Nov 2026); opening a new shop is the game's own reset.
-- 4. teacher_potion_class(class): one read for the Games table. The Progress tab's column: teacher_progress_other_games is
--    re-created from its newest body (20261127191027_bonkers.sql) plus a potion block (kinds grown, of 8).
-- Depends on 20261017001100_gem_keep.sql (gem_keep_check_player) and 20261020000100_game_hooks.sql.

create table public.potion_shops (
  player uuid primary key references public.profiles (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and jsonb_typeof(data -> 'shop') = 'object'),
  version integer not null default 1 check (version >= 1),
  updated_at timestamptz not null default now()
);

alter table public.potion_shops enable row level security;
revoke all on public.potion_shops from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- The pupil's saved shop and its version, or null if they've never played.
create function public.potion_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('data', p.data, 'version', p.version) from public.potion_shops p where p.player = potion_load.player);
end;
$$;

-- Saves the shop if its version still matches (0 = the first save). False if it moved on (another tab saved first).
create function public.potion_save(player uuid, version integer, data jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(data) is distinct from 'object' or jsonb_typeof(data -> 'shop') is distinct from 'object'
     or version is null or version < 0 or octet_length(data::text) > 200000 then
    raise exception 'That shop is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.potion_shops (player, data) values (player, data)
    on conflict on constraint potion_shops_pkey do nothing;
  else
    update public.potion_shops p
    set data = potion_save.data, version = p.version + 1, updated_at = now()
    where p.player = potion_save.player and p.version = potion_save.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column potion_enabled boolean not null default true;

create function public.teacher_set_potion(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Potion Shop setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s
  set potion_enabled = teacher_set_potion.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- The measures, the same as countsOf in shared/potion/server.ts. They measure the shop, not maths level.
create function public.potion_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with p as (select coalesce((select g.data -> 'shop' from public.potion_shops g where g.player = who), '{}'::jsonb) as s)
  select jsonb_build_object(
    'potion_kinds', coalesce(floor((p.s ->> 'kinds')::numeric)::int, 0),
    'potion_shops', coalesce(floor((p.s ->> 'shops')::numeric)::int, 0),
    'potion_best', least(coalesce(floor((p.s ->> 'best')::numeric), 0), 2000000000)::bigint)
  from p
$$;

create function public.potion_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Every 5 right answers: 1 point (up to 10 points a day).',
    'Grow a new kind of potion-maker for the first time: 3 points.',
    'Open a new shop with moonstones: 5 points.'))
$$;

create function public.potion_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select p.player from public.potion_shops p
$$;

create function public.potion_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select p.updated_at from public.potion_shops p where p.player = potion_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('potion', 'potion_enabled', 'public.potion_counts(uuid)', 'public.potion_point_rules()',
  'public.potion_players_list()', null, 'public.potion_last_played(uuid)', true);

insert into public.achievement_measures (measure) values ('potion_kinds'), ('potion_shops'), ('potion_best');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('potion-first-brew', 'potion', 'First Brew', '🧪', 'potion_kinds', 1, 1, 'Buy your first little cauldron in Potion Shop.', 1),
  ('potion-mushrooms', 'potion', 'Mushroom Picker', '🍄', 'potion_kinds', 3, 2, 'Grow a mushroom cellar in Potion Shop.', 1),
  ('potion-still', 'potion', 'Bubble Trouble', '⚗️', 'potion_kinds', 5, 3, 'Grow a bubbling still in Potion Shop.', 2),
  ('potion-million', 'potion', 'Potion Millionaire', '💰', 'potion_best', 1000000, 4, 'Make a million coins in one potion shop.', 2),
  ('potion-new-shop', 'potion', 'Moonstone Magic', '🌙', 'potion_shops', 1, 5, 'Open a new potion shop with moonstones.', 2),
  ('potion-tower', 'potion', 'Sky High', '🏰', 'potion_kinds', 8, 6, 'Build a floating tower in Potion Shop.', 3),
  ('potion-grand-wizard', 'potion', 'Grand Wizard', '🧙', 'potion_shops', 5, 7, 'Open 5 new potion shops.', 3);

-- ---------------------------------------------------------------------------
-- The teacher's reads
-- ---------------------------------------------------------------------------

-- One read for the Games table: pupils playing, how many grew each kind, new shops opened, and right answers today.
create function public.teacher_potion_class(target_class uuid)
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
    shops as (select p.data from public.potion_shops p join students s on s.id = p.player)
    select jsonb_build_object(
      'players', (select count(*) from shops),
      'kinds', coalesce((select max(floor((h.data -> 'shop' ->> 'kinds')::numeric)) from shops h), 0),
      'newShops', coalesce((select sum(floor((h.data -> 'shop' ->> 'shops')::numeric)) from shops h), 0),
      'rightToday', coalesce((select sum((h.data ->> 'rightToday')::int) from shops h
                              where h.data ->> 'day' = ((now() at time zone 'Pacific/Auckland')::date)::text), 0))
  );
end;
$$;

create or replace function public.teacher_progress_other_games(target_class uuid)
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
    rows as (
      select g.player as student, 'gem-keep' as game,
             coalesce(max(g.level_number) filter (where g.result = 'won'), 0) as value, max(g.finished_at) as at
        from public.gem_keep_runs g join students s on s.id = g.player group by g.player
      union all
      select d.player, 'diamond', coalesce((d.state ->> 'deepest')::integer, 0), d.updated_at
        from public.diamond_players d join students s on s.id = d.player
      union all
      select h.player, 'dragon-maths', coalesce((h.hero ->> 'level')::integer, 0), h.saved_at
        from public.lord_heroes h join students s on s.id = h.player
      union all
      select b.player, 'bond-match', sum(b.best_stars)::integer, max(b.updated_at)
        from public.bond_match_bests b join students s on s.id = b.player group by b.player
      union all
      select t.player, 'toonflap',
             (select count(*) from jsonb_each(t.progress -> 'levels') l(id, rec) where (l.rec ->> 'finishes')::int > 0)::integer, t.updated_at
        from public.toonflap_progress t join students s on s.id = t.player
      union all
      select o.player, 'orderup', o.passed, o.updated_at
        from public.orderup_progress o join students s on s.id = o.player
      union all
      select p.player, 'glyph', coalesce((p.progress ->> 'passed')::integer, 0),
             (select max(g.started_at) from public.glyph_goes g where g.player = p.player)
        from public.glyph_progress p join students s on s.id = p.player
      union all
      select gs.player, 'goblinstorm', cardinality(gs.bosses),
             (select max(r.started_at) from public.goblinstorm_runs r where r.player = gs.player)
        from public.goblinstorm_saves gs join students s on s.id = gs.player
      union all
      select c.player, 'circuit', (count(*) filter (where c.finishes > 0))::integer, max(c.updated_at)
        from public.circuit_progress c join students s on s.id = c.player group by c.player
      union all
      select w.player, 'starweb',
             (select count(*) from jsonb_each_text(coalesce(w.progress -> 'tables', '{}'::jsonb)) t(k, m) where t.m::int >= 1)::integer,
             (select max(k.saved_at) from public.starweb_skies k where k.player = w.player)
        from public.starweb_progress w join students s on s.id = w.player
      union all
      select bq.player, 'bonkers', coalesce((bq.progress ->> 'level')::integer, 1), bq.updated_at
        from public.bonkers_progress bq join students s on s.id = bq.player
      union all
      select ps.player, 'potion', coalesce(floor((ps.data -> 'shop' ->> 'kinds')::numeric)::integer, 0), ps.updated_at
        from public.potion_shops ps join students s on s.id = ps.player
    )
    select coalesce(jsonb_agg(jsonb_build_object('student', r.student, 'game', r.game, 'value', r.value, 'at', r.at)
                              order by r.game, r.student), '[]'::jsonb)
    from rows r
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- Who can call what (create or replace keeps teacher_progress_other_games' grants)
-- ---------------------------------------------------------------------------

revoke execute on function
  public.potion_load(uuid), public.potion_save(uuid, integer, jsonb),
  public.potion_counts(uuid), public.potion_point_rules(), public.potion_players_list(), public.potion_last_played(uuid),
  public.teacher_set_potion(boolean, uuid), public.teacher_potion_class(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_potion(boolean, uuid), public.teacher_potion_class(uuid) to authenticated;
grant execute on function public.potion_load(uuid), public.potion_save(uuid, integer, jsonb) to service_role;
