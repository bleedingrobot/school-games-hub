-- Tiny Town's five maps (James, 17 Dec 2026 NZ: "up to 5 different maps, each new one unlocked by doing something in a previous
-- map"; shared/tinytown/maps.ts). Map 1 stays in tinytown_saves.town; maps 2 to 5 get their own rows here. The bricks are
-- shared: the server function counts every map's pieces against the bricks earned. progress.maps is the highest map open.
--
-- 1. tinytown_towns: one row a pupil a map (2 to 5).
-- 2. tinytown_load made again with every map's piece count ('maps': {"2": 40, ...}); tinytown_map_town reads one map's town;
--    tinytown_save_map saves any map's town with the progress, together, only if the version still matches.
-- 3. Three achievements (maps open) and the Five Towns Trophy (all five open).

create table public.tinytown_towns (
  player uuid not null references public.profiles (id) on delete cascade,
  map smallint not null check (map between 2 and 5),
  town text not null check (length(town) <= 180000),
  pieces integer not null default 0 check (pieces >= 0),
  updated_at timestamptz not null default now(),
  primary key (player, map)
);
alter table public.tinytown_towns enable row level security;
revoke all on public.tinytown_towns from anon, authenticated;

create or replace function public.tinytown_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('progress', t.progress, 'town', t.town, 'version', t.version,
                   'maps', coalesce((select jsonb_object_agg(w.map::text, w.pieces) from public.tinytown_towns w
                                     where w.player = tinytown_load.player), '{}'::jsonb))
          from public.tinytown_saves t where t.player = tinytown_load.player);
end;
$$;

create function public.tinytown_map_town(player uuid, map integer)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select w.town from public.tinytown_towns w where w.player = tinytown_map_town.player and w.map = tinytown_map_town.map);
end;
$$;

-- Saves map `map`'s town (read back and counted by the server function) with the progress. Map 1 goes in tinytown_saves as
-- tinytown_save_town does; maps 2 to 5 move the save's version on and keep the town in tinytown_towns. False if the version moved on.
create function public.tinytown_save_map(player uuid, version integer, progress jsonb, town text, pieces integer, map integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(progress) is distinct from 'object' or version is null or version < 0 or town is null or length(town) > 180000
     or pieces is null or pieces < 0 or map is null or map < 1 or map > 5 then
    raise exception 'That town is not right.' using errcode = '22023';
  end if;
  if map = 1 then
    return public.tinytown_save_town(player, version, progress, town, pieces);
  end if;
  if version = 0 then
    insert into public.tinytown_saves (player, progress) values (player, progress)
    on conflict on constraint tinytown_saves_pkey do nothing;
  else
    update public.tinytown_saves t
    set progress = tinytown_save_map.progress, version = t.version + 1, updated_at = now()
    where t.player = tinytown_save_map.player and t.version = tinytown_save_map.version;
  end if;
  if not found then
    return false;
  end if;
  insert into public.tinytown_towns (player, map, town, pieces) values (tinytown_save_map.player, tinytown_save_map.map, tinytown_save_map.town, tinytown_save_map.pieces)
  on conflict on constraint tinytown_towns_pkey do update set town = excluded.town, pieces = excluded.pieces, updated_at = now();
  return true;
end;
$$;

-- ---------------------------------------------------------------------------
-- Achievements: maps open (progress.maps). The other measures as 20261218042235_tinytown.sql made them.
-- ---------------------------------------------------------------------------

create or replace function public.tinytown_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'tinytown_pieces', coalesce((select (t.progress ->> 'piecesBest')::int from public.tinytown_saves t where t.player = who), 0),
    'tinytown_carts', coalesce((select (t.progress ->> 'carts')::int from public.tinytown_saves t where t.player = who), 0),
    'tinytown_bricks', coalesce((select (t.progress ->> 'bricksEarned')::int from public.tinytown_saves t where t.player = who), 0),
    'tinytown_perfect_maths_right', coalesce((select (t.progress ->> 'perfect')::int from public.tinytown_saves t where t.player = who), 0),
    'tinytown_maps', coalesce((select (t.progress ->> 'maps')::int from public.tinytown_saves t where t.player = who), 1))
$$;

insert into public.achievement_measures (measure) values ('tinytown_maps');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('tinytown-explorer', 'tinytown', 'Explorer', '🧭', 'tinytown_maps', 2, 9, 'Open a second map in Tiny Town.', 1),
  ('tinytown-voyager', 'tinytown', 'Voyager', '⛵', 'tinytown_maps', 4, 10, 'Open four maps in Tiny Town.', 2),
  ('tinytown-five-towns', 'tinytown', 'Five Towns', '🗺️', 'tinytown_maps', 5, 11, 'Open all five maps in Tiny Town.', 3);

-- ---------------------------------------------------------------------------
-- Trophy: Five Towns Trophy, all five maps open. Never for maths.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('tinytown-five', 'tinytown', 'Five Towns Trophy', 'Open all five maps in Tiny Town.', 'trophy', 'once', null, 461);

create or replace function public.tinytown_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce((new.progress ->> 'piecesBest')::int, 0) >= 500
     and (tg_op = 'INSERT' or coalesce((old.progress ->> 'piecesBest')::int, 0) < 500) then
    perform public.award_trophy(new.player, 'tinytown-trophy', '{}'::jsonb);
  end if;
  if coalesce((new.progress ->> 'maps')::int, 1) >= 5
     and (tg_op = 'INSERT' or coalesce((old.progress ->> 'maps')::int, 1) < 5) then
    perform public.award_trophy(new.player, 'tinytown-five', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Tiny Town trophy failed (%)', sqlstate;
  return null;
end;
$$;

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.tinytown_load(uuid), public.tinytown_map_town(uuid, integer),
  public.tinytown_save_map(uuid, integer, jsonb, text, integer, integer), public.tinytown_counts(uuid), public.tinytown_save_trophies()
from public, anon, authenticated;
grant execute on function
  public.tinytown_load(uuid), public.tinytown_map_town(uuid, integer), public.tinytown_save_map(uuid, integer, jsonb, text, integer, integer)
to service_role;
