-- Reel Bay expansion (docs/plans/reel-expansion/PLAN.md, James's picks 18 Dec 2026 NZ). Nothing is taken away from anyone.
-- 1. reel_trips.spot also takes the new spots: the River Mouth, the Shipwreck and the Rock Pools.
-- 2. reel_clean_bay: one row a class. Trash pupils recycle fills the class's Clean Bay meter; when it reaches 60 it empties and
--    rare catches bite twice as often for that class for the rest of that NZ day (shared/reel/server.ts CleanBay).
--    reel_clean_bay(player) reads the pupil's class's meter; reel_add_trash(player, n, once) adds to it once per trip.
-- 3. 13 achievements read from reel_saves.progress (shared/reel/collection.ts field names) and 4 trophies.
--    Master Angler now means the first 22 fish (the catch book has 84 kinds; a crab or a jandal doesn't count).

alter table public.reel_trips drop constraint reel_trips_spot_check;
alter table public.reel_trips add constraint reel_trips_spot_check
  check (spot in ('wharf', 'beach', 'rocks', 'harbour', 'deep', 'river', 'wreck', 'pools'));

-- ---------------------------------------------------------------------------
-- 2. The Clean Bay meter
-- ---------------------------------------------------------------------------

create table public.reel_clean_bay (
  class_id uuid primary key references public.classes (id) on delete cascade,
  n integer not null default 0 check (n >= 0),
  full_day date,
  -- The last few trips counted (so a trip sent twice counts once).
  recent text[] not null default '{}',
  updated_at timestamptz not null default now()
);
alter table public.reel_clean_bay enable row level security;
revoke all on public.reel_clean_bay from anon, authenticated;

create function public.reel_clean_bay(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('n', coalesce(b.n, 0), 'goal', 60, 'fullDay', coalesce(b.full_day::text, ''))
  from public.class_members m
  left join public.reel_clean_bay b on b.class_id = m.class_id
  where m.student_id = reel_clean_bay.player
$$;

create function public.reel_add_trash(player uuid, n integer, once text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  cls uuid;
  row_now public.reel_clean_bay;
begin
  if n is null or n <= 0 or n > 20 then return; end if;
  select m.class_id into cls from public.class_members m where m.student_id = reel_add_trash.player;
  if cls is null then return; end if;
  insert into public.reel_clean_bay (class_id) values (cls) on conflict (class_id) do nothing;
  select * into row_now from public.reel_clean_bay b where b.class_id = cls for update;
  if once = any(row_now.recent) then return; end if;
  update public.reel_clean_bay b
  set n = case when b.n + reel_add_trash.n >= 60 then 0 else b.n + reel_add_trash.n end,
      full_day = case when b.n + reel_add_trash.n >= 60 then (now() at time zone 'Pacific/Auckland')::date else b.full_day end,
      recent = (array_append(b.recent, once))[greatest(1, cardinality(b.recent) - 48):],
      updated_at = now()
  where b.class_id = cls;
end;
$$;

revoke execute on function public.reel_clean_bay(uuid), public.reel_add_trash(uuid, integer, text) from public, anon, authenticated;
grant execute on function public.reel_clean_bay(uuid), public.reel_add_trash(uuid, integer, text) to service_role;

-- ---------------------------------------------------------------------------
-- 3. Achievements and trophies
-- ---------------------------------------------------------------------------

create or replace function public.reel_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with s as (select t.progress as p from public.reel_saves t where t.player = who),
  kinds as (
    select l.id from s, jsonb_each(case when jsonb_typeof(s.p -> 'log') = 'object' then s.p -> 'log' else '{}'::jsonb end) l(id, v)
    where jsonb_typeof(l.v) = 'object' and coalesce((l.v ->> 'n')::int, 0) > 0
  ),
  num as (select key, coalesce((select (s.p ->> key)::int from s), 0) as v
          from unnest(array['fish', 'night', 'gumboot', 'big', 'golds', 'shinies', 'rareLooks', 'legends', 'trash', 'serpent',
                            'chests', 'mermaid']) key)
  select jsonb_build_object(
    'reel_fish', (select v from num where key = 'fish'),
    'reel_species', (select count(*) from kinds),
    'reel_night', (select v from num where key = 'night'),
    'reel_gumboot', (select v from num where key = 'gumboot'),
    'reel_big', (select v from num where key = 'big'),
    'reel_launch', coalesce((select case when coalesce((s.p -> 'gear' ->> 'boat')::int, 0) >= 2 then 1 else 0 end from s), 0),
    'reel_golds', (select v from num where key = 'golds'),
    'reel_pools', coalesce((select case when coalesce(s.p ->> 'pools', '') <> '' then 1 else 0 end from s), 0),
    'reel_crabs', (select count(*) from kinds where id in ('hermit', 'paddlecrab', 'purplecrab', 'hairycrab', 'halfcrab', 'spidercrab', 'mudcrab', 'redcrab', 'pumpkincrab')),
    'reel_critters', (select count(*) from kinds where id in ('starfish', 'cushionstar', 'kina', 'paua', 'catseye', 'anemone', 'seaslug', 'seahorse', 'babyoctopus')),
    'reel_shinies', (select v from num where key = 'shinies'),
    'reel_rare_looks', (select v from num where key = 'rareLooks'),
    'reel_legends', (select v from num where key = 'legends'),
    'reel_trash', (select v from num where key = 'trash'),
    'reel_serpent', (select v from num where key = 'serpent'),
    'reel_chests', (select v from num where key = 'chests'),
    'reel_mermaid', (select v from num where key = 'mermaid'),
    'reel_notes', coalesce((select case when jsonb_typeof(s.p -> 'notes') = 'array' then jsonb_array_length(s.p -> 'notes') else 0 end from s), 0),
    'reel_sets', coalesce((select case when jsonb_typeof(s.p -> 'sets') = 'array' then jsonb_array_length(s.p -> 'sets') else 0 end from s), 0))
$$;
revoke execute on function public.reel_counts(uuid) from public, anon, authenticated;

insert into public.achievement_measures (measure)
values ('reel_pools'), ('reel_crabs'), ('reel_critters'), ('reel_shinies'), ('reel_rare_looks'), ('reel_legends'), ('reel_trash'),
  ('reel_serpent'), ('reel_chests'), ('reel_mermaid'), ('reel_notes'), ('reel_sets');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('reel-pools', 'reel', 'Rock Pool Explorer', '🪨', 'reel_pools', 1, 11, 'Open the Rock Pools in Reel Bay.', 1),
  ('reel-crabs', 'reel', 'Crab Collector', '🦀', 'reel_crabs', 5, 12, 'Get 5 kinds of crab in your catch book.', 2),
  ('reel-critters', 'reel', 'Rock Pool Friend', '⭐', 'reel_critters', 5, 13, 'Get 5 kinds of rock pool critter in your catch book.', 2),
  ('reel-shiny', 'reel', 'Shiny!', '✨', 'reel_shinies', 1, 14, 'Catch a shiny in Reel Bay.', 2),
  ('reel-odd-one', 'reel', 'Odd One Out', '🤍', 'reel_rare_looks', 1, 15, 'Catch an albino, a colour morph or a monster-sized catch.', 2),
  ('reel-legend', 'reel', 'Legend Hunter', '👑', 'reel_legends', 1, 16, 'Land one of the five legends of Reel Bay.', 3),
  ('reel-cleaner', 'reel', 'Beach Cleaner', '♻️', 'reel_trash', 25, 17, 'Recycle 25 bits of rubbish from the bay.', 2),
  ('reel-serpent', 'reel', 'Serpent Spotter', '🐉', 'reel_serpent', 3, 18, 'See the friendly sea serpent 3 times.', 2),
  ('reel-treasure', 'reel', 'Treasure Hunter', '💰', 'reel_chests', 1, 19, 'Find the 4 map pieces and fish up the treasure chest.', 2),
  ('reel-mermaid', 'reel', 'Mermaid''s Friend', '🧜', 'reel_mermaid', 1, 20, 'Meet Marina the mermaid and get a pearl.', 2),
  ('reel-notes', 'reel', 'Message Reader', '🍾', 'reel_notes', 10, 21, 'Find 10 different notes in bottles.', 2),
  ('reel-sets', 'reel', 'Set Collector', '📚', 'reel_sets', 3, 22, 'Finish 3 collection sets in your catch book.', 2),
  ('reel-catch-book', 'reel', 'Catch Book Champion', '📖', 'reel_species', 40, 23, 'Get 40 kinds of catch in your catch book.', 3);

update public.trophy_types set how = 'Catch all 22 kinds of fish from the first Reel Bay fish log.' where id = 'reel-master';

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('reel-pool-ranger', 'reel', 'Rock Pool Ranger', 'Find every crab and critter in the Reel Bay rock pools.', 'trophy', 'once', null, 494),
  ('reel-legends', 'reel', 'Legend of the Bay', 'Land all five legends of Reel Bay.', 'trophy', 'once', null, 495),
  ('reel-shinies', 'reel', 'Shiny Collector', 'Catch 5 shinies in Reel Bay.', 'trophy', 'once', null, 496),
  ('reel-guardian', 'reel', 'Guardian of the Bay', 'Recycle 100 bits of rubbish from Reel Bay.', 'trophy', 'once', null, 497);

-- The watcher: Master Angler counts only the first 22 fish now; the four new trophies come true from the saved progress.
create or replace function public.reel_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  first_fish constant text[] := array['sprat', 'spotty', 'mullet', 'kahawai', 'snapper', 'gurnard', 'flounder', 'trevally', 'kingfish',
    'bluecod', 'parore', 'moki', 'wrasse', 'butterfish', 'johndory', 'tarakihi', 'hapuku', 'bluenose', 'conger', 'octopus', 'albacore', 'gumboot'];
  now_kinds integer;
  was_kinds integer := 0;
  num_now integer;
  num_was integer;
begin
  select count(*) into now_kinds
  from jsonb_each(case when jsonb_typeof(new.progress -> 'log') = 'object' then new.progress -> 'log' else '{}'::jsonb end) l(id, v)
  where l.id = any(first_fish) and jsonb_typeof(l.v) = 'object' and coalesce((l.v ->> 'n')::int, 0) > 0;
  if now_kinds >= 22 then
    if tg_op = 'UPDATE' then
      select count(*) into was_kinds
      from jsonb_each(case when jsonb_typeof(old.progress -> 'log') = 'object' then old.progress -> 'log' else '{}'::jsonb end) l(id, v)
      where l.id = any(first_fish) and jsonb_typeof(l.v) = 'object' and coalesce((l.v ->> 'n')::int, 0) > 0;
    end if;
    if was_kinds < 22 then
      perform public.award_trophy(new.player, 'reel-master', '{}'::jsonb);
    end if;
  end if;
  if coalesce((new.progress ->> 'giant')::int, 0) >= 1
     and (tg_op = 'INSERT' or coalesce((old.progress ->> 'giant')::int, 0) < 1) then
    perform public.award_trophy(new.player, 'reel-giant', '{}'::jsonb);
  end if;
  if coalesce(new.progress -> 'sets', '[]'::jsonb) ? 'pool'
     and (tg_op = 'INSERT' or not coalesce(old.progress -> 'sets', '[]'::jsonb) ? 'pool') then
    perform public.award_trophy(new.player, 'reel-pool-ranger', '{}'::jsonb);
  end if;
  num_now := coalesce((new.progress ->> 'legends')::int, 0);
  num_was := case when tg_op = 'UPDATE' then coalesce((old.progress ->> 'legends')::int, 0) else 0 end;
  if num_now >= 5 and num_was < 5 then perform public.award_trophy(new.player, 'reel-legends', '{}'::jsonb); end if;
  num_now := coalesce((new.progress ->> 'shinies')::int, 0);
  num_was := case when tg_op = 'UPDATE' then coalesce((old.progress ->> 'shinies')::int, 0) else 0 end;
  if num_now >= 5 and num_was < 5 then perform public.award_trophy(new.player, 'reel-shinies', '{}'::jsonb); end if;
  num_now := coalesce((new.progress ->> 'trash')::int, 0);
  num_was := case when tg_op = 'UPDATE' then coalesce((old.progress ->> 'trash')::int, 0) else 0 end;
  if num_now >= 100 and num_was < 100 then perform public.award_trophy(new.player, 'reel-guardian', '{}'::jsonb); end if;
  return null;
exception when others then
  raise warning 'a Reel Bay trophy failed (%)', sqlstate;
  return null;
end;
$$;
revoke execute on function public.reel_save_trophies() from public, anon, authenticated;
