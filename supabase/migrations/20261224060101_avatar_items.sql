-- The avatar maker's big update (docs/AVATAR-PLAN.md): painted pieces that achievements and trophies unlock.
--
--   1. avatar_items          every painted piece and what unlocks it (a copy of shared/avatar/items.ts; a test checks it)
--      avatar_unlocks        the locked pieces each pupil has unlocked. Kept for ever: a New Season never takes one back.
--      avatar_days           how many days a pupil saved a new look, for two achievements
--   2. avatar_sync           gives a pupil every piece their achievements and trophies have earned (server only)
--   3. my_avatar_items, mark_my_avatar_items_seen    what the browser reads
--   4. save_my_avatar        now refuses a locked piece the pupil hasn't unlocked. Everything else as before.
--   5. 9 achievements and the Style Star trophy
--
-- Nothing is dropped. save_my_avatar keeps its name, arguments and grants (last written in 20261119000800).

-- ---------------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------------

create table public.avatar_items (
  part text not null check (part in ('kind', 'hat', 'face', 'neck', 'buddy', 'scene')),
  id text not null check (id ~ '^[a-z0-9-]{1,24}$'),
  need_by text not null check (need_by in ('free', 'achievements', 'games', 'trophies', 'trophy', 'achievement')),
  need_n integer check (need_n > 0),
  need_id text,
  primary key (part, id),
  check ((need_by in ('achievements', 'games', 'trophies')) = (need_n is not null)),
  check ((need_by in ('trophy', 'achievement')) = (need_id is not null))
);
comment on table public.avatar_items is 'The avatar maker''s painted pieces and what unlocks each. A copy of shared/avatar/items.ts.';

-- avatar-items:start
insert into public.avatar_items (part, id, need_by, need_n, need_id) values
  ('kind', 'tiger', 'free', null, null),
  ('kind', 'red-panda', 'free', null, null),
  ('kind', 'owl', 'free', null, null),
  ('kind', 'kiwi', 'free', null, null),
  ('kind', 'fox', 'free', null, null),
  ('kind', 'bunny', 'free', null, null),
  ('kind', 'shark', 'achievements', 3, null),
  ('kind', 'dino', 'games', 3, null),
  ('kind', 'penguin', 'achievements', 8, null),
  ('kind', 'lion', 'games', 5, null),
  ('kind', 'unicorn', 'achievements', 15, null),
  ('kind', 'wolf', 'trophies', 1, null),
  ('kind', 'robo-hero', 'achievements', 25, null),
  ('kind', 'ninja-cat', 'games', 10, null),
  ('kind', 'astro-cat', 'trophies', 3, null),
  ('kind', 'yeti', 'achievements', 40, null),
  ('kind', 'goblin', 'trophy', null, 'goblinstorm-crown'),
  ('kind', 'dragon', 'trophy', null, 'dm-veteran'),
  ('kind', 'ginger', 'trophy', null, 'xmas-spirit'),
  ('kind', 'phoenix', 'achievements', 60, null),
  ('kind', 'galaxy-fox', 'achievements', 80, null),
  ('kind', 'gold-dragon', 'trophies', 10, null),
  ('hat', 'party', 'free', null, null),
  ('hat', 'sunhat', 'free', null, null),
  ('hat', 'flowers', 'free', null, null),
  ('hat', 'chef', 'achievements', 2, null),
  ('hat', 'pirate', 'achievements', 5, null),
  ('hat', 'frog-hat', 'achievements', 7, null),
  ('hat', 'cowboy', 'achievements', 10, null),
  ('hat', 'viking', 'games', 4, null),
  ('hat', 'wizard', 'achievements', 12, null),
  ('hat', 'detective', 'games', 6, null),
  ('hat', 'cat-ears', 'achievements', 18, null),
  ('hat', 'propeller', 'achievement', null, 'quest-1'),
  ('hat', 'jester', 'achievements', 20, null),
  ('hat', 'top-hat', 'achievements', 30, null),
  ('hat', 'uni-horn', 'achievements', 35, null),
  ('hat', 'halo', 'achievement', null, 'century-days-5'),
  ('hat', 'graduate', 'trophy', null, 'training-shield'),
  ('hat', 'miner', 'trophy', null, 'diamond-rare-collection'),
  ('hat', 'laurel', 'trophy', null, 'archery-feather'),
  ('hat', 'mushroom', 'trophy', null, 'potion-shops'),
  ('hat', 'santa', 'trophy', null, 'xmas-spirit'),
  ('hat', 'dragon-horns', 'trophy', null, 'dm-slayer'),
  ('hat', 'ice-crown', 'achievements', 50, null),
  ('hat', 'gold-crown', 'trophies', 5, null),
  ('face', 'shades', 'free', null, null),
  ('face', 'hearts', 'free', null, null),
  ('face', 'stars', 'achievements', 4, null),
  ('face', 'clown-nose', 'achievements', 6, null),
  ('face', 'eyepatch', 'achievements', 9, null),
  ('face', 'hero-mask', 'achievements', 14, null),
  ('face', 'goggles', 'games', 7, null),
  ('face', 'snorkel', 'achievements', 22, null),
  ('face', 'moustache', 'trophies', 2, null),
  ('face', 'cyber', 'achievements', 45, null),
  ('face', 'gold-shades', 'trophies', 8, null),
  ('neck', 'bow-tie', 'free', null, null),
  ('neck', 'scarf', 'free', null, null),
  ('neck', 'lei', 'achievements', 11, null),
  ('neck', 'medal', 'trophies', 1, null),
  ('neck', 'cape', 'achievements', 16, null),
  ('neck', 'gem', 'achievement', null, 'century-first'),
  ('neck', 'chain', 'achievements', 28, null),
  ('neck', 'fur-cloak', 'trophy', null, 'clan-veteran'),
  ('buddy', 'duckling', 'free', null, null),
  ('buddy', 'ladybird', 'free', null, null),
  ('buddy', 'slime', 'achievements', 1, null),
  ('buddy', 'turtle', 'games', 2, null),
  ('buddy', 'kitten', 'achievements', 6, null),
  ('buddy', 'bee', 'games', 8, null),
  ('buddy', 'hedgehog', 'achievements', 13, null),
  ('buddy', 'robo-pal', 'achievements', 24, null),
  ('buddy', 'ghost', 'achievements', 33, null),
  ('buddy', 'axolotl', 'achievements', 38, null),
  ('buddy', 'parrot', 'trophy', null, 'hub-regular'),
  ('buddy', 'owlet', 'trophy', null, 'quick-looks-gate'),
  ('buddy', 'star-sprite', 'trophy', null, 'mm-shiny'),
  ('buddy', 'baby-dragon', 'trophy', null, 'dm-slayer'),
  ('buddy', 'fire-fox', 'trophies', 6, null),
  ('buddy', 'phoenix-chick', 'achievements', 70, null),
  ('buddy', 'gold-dragon-pet', 'trophies', 12, null),
  ('scene', 'beach', 'free', null, null),
  ('scene', 'rainbow', 'free', null, null),
  ('scene', 'forest', 'free', null, null),
  ('scene', 'clouds', 'achievements', 2, null),
  ('scene', 'candy', 'achievements', 4, null),
  ('scene', 'underwater', 'achievements', 8, null),
  ('scene', 'space', 'achievements', 10, null),
  ('scene', 'jungle', 'games', 3, null),
  ('scene', 'city', 'games', 5, null),
  ('scene', 'castle', 'achievements', 17, null),
  ('scene', 'volcano', 'achievements', 26, null),
  ('scene', 'stage', 'games', 12, null),
  ('scene', 'storm', 'trophy', null, 'goblinstorm-crown'),
  ('scene', 'crystal-cave', 'trophy', null, 'diamond-rare-collection'),
  ('scene', 'dragon-lair', 'trophy', null, 'dm-veteran'),
  ('scene', 'aurora', 'achievements', 36, null),
  ('scene', 'treasure', 'trophies', 4, null),
  ('scene', 'portal', 'achievements', 55, null),
  ('scene', 'golden-hall', 'trophies', 7, null);
-- avatar-items:end

create table public.avatar_unlocks (
  player uuid not null references public.profiles (id) on delete cascade,
  part text not null,
  item text not null,
  got_at timestamptz not null default now(),
  -- When the pupil was shown it as new. Null = not yet.
  seen_at timestamptz,
  primary key (player, part, item),
  foreign key (part, item) references public.avatar_items (part, id)
);
comment on table public.avatar_unlocks is 'Avatar pieces each pupil has unlocked, given only by avatar_sync. Kept through New Season; removed with the account.';

create table public.avatar_days (
  player uuid primary key references public.profiles (id) on delete cascade,
  days integer not null default 0,
  last_day date,
  -- Once wore a hat, face wear, neck wear, a pet and a scene all together.
  dressed_up boolean not null default false
);
comment on table public.avatar_days is 'How many days a pupil saved a new look (two avatar achievements).';

alter table public.avatar_items enable row level security;
alter table public.avatar_unlocks enable row level security;
alter table public.avatar_days enable row level security;
revoke all on public.avatar_items, public.avatar_unlocks, public.avatar_days from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Achievements, the trophy, and giving pieces
-- ---------------------------------------------------------------------------

create function public.avatar_counts(who uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'avatar_unlocked', (select count(*) from public.avatar_unlocks u where u.player = who),
    'avatar_look_days', coalesce((select d.days from public.avatar_days d where d.player = who), 0),
    'avatar_dressed_up', coalesce((select d.dressed_up::integer from public.avatar_days d where d.player = who), 0))
$$;

create function public.avatar_players_list()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select u.player from public.avatar_unlocks u union select d.player from public.avatar_days d
$$;

insert into public.hub_games (id, counts_fn, players_fn, keep_achievements)
values ('avatar', 'public.avatar_counts(uuid)', 'public.avatar_players_list()', true);

insert into public.achievement_measures (measure) values ('avatar_unlocked'), ('avatar_look_days'), ('avatar_dressed_up');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('avatar-first', 'avatar', 'Fresh Face', '😀', 'avatar_look_days', 1, 1, 'Make a look in the avatar maker and save it.', 1),
  ('avatar-days-5', 'avatar', 'Quick Change', '👕', 'avatar_look_days', 5, 2, 'Save a new look on 5 different days.', 2),
  ('avatar-days-20', 'avatar', 'Fashion Star', '🕶️', 'avatar_look_days', 20, 3, 'Save a new look on 20 different days.', 3),
  ('avatar-dressed-up', 'avatar', 'Dressed to Impress', '🎩', 'avatar_dressed_up', 1, 4, 'Wear a hat, face wear, neck wear, a pet and a scene all at once.', 1),
  ('avatar-unlock-5', 'avatar', 'Dress-up Box', '🎁', 'avatar_unlocked', 5, 5, 'Unlock 5 avatar pieces.', 1),
  ('avatar-unlock-15', 'avatar', 'Full Wardrobe', '🧳', 'avatar_unlocked', 15, 6, 'Unlock 15 avatar pieces.', 2),
  ('avatar-unlock-30', 'avatar', 'Costume Collector', '🎭', 'avatar_unlocked', 30, 7, 'Unlock 30 avatar pieces.', 2),
  ('avatar-unlock-50', 'avatar', 'Master of Disguise', '🥸', 'avatar_unlocked', 50, 8, 'Unlock 50 avatar pieces.', 3),
  ('avatar-unlock-70', 'avatar', 'Legend of Style', '👑', 'avatar_unlocked', 70, 9, 'Unlock 70 avatar pieces.', 3);

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('style-star', 'hub', 'Style Star', 'Unlock 10, 30 or 55 pieces for your avatar.', 'trophy', 'steps', null, 1200);

-- What a pupil has done so far, for the pieces that need a number.
create function public.avatar_progress(who uuid)
returns table (achievements integer, games integer, trophies integer)
language sql
stable
security definer
set search_path = ''
as $$
  select
    (select count(*)::integer from public.achievements a where a.player = who),
    (select count(distinct t.game)::integer from public.achievements a join public.achievement_types t on t.id = a.achievement where a.player = who),
    (select count(distinct w.trophy)::integer from public.trophies w where w.player = who)
$$;

-- Gives a pupil every piece they have earned and don't have yet, then the avatar achievements and trophy that brings.
-- Safe to call again. Server only: my_avatar_items and save_my_avatar call it.
create function public.avatar_sync(who uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  p record;
  added integer;
  total integer;
  step integer;
begin
  -- The achievements won here count too, so look again until nothing new comes (twice is nearly always enough).
  for turn in 1..4 loop
    select * into p from public.avatar_progress(who);
    insert into public.avatar_unlocks (player, part, item)
    select who, i.part, i.id from public.avatar_items i
    where (case i.need_by
        when 'achievements' then p.achievements >= i.need_n
        when 'games' then p.games >= i.need_n
        when 'trophies' then p.trophies >= i.need_n
        when 'trophy' then exists (select 1 from public.trophies w where w.player = who and w.trophy = i.need_id)
        when 'achievement' then exists (select 1 from public.achievements a where a.player = who and a.achievement = i.need_id)
        else false end)
    on conflict do nothing;
    get diagnostics added = row_count;
    exit when added = 0;
    select count(*) into total from public.avatar_unlocks u where u.player = who;
    for step in 1..3 loop
      if total >= (array[10, 30, 55])[step] then
        perform public.award_trophy(who, 'style-star', jsonb_build_object('step', step));
      end if;
    end loop;
    perform public.game_progress_changed(who, 'avatar');
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. What the browser reads
-- ---------------------------------------------------------------------------

-- { all, owned: ["hat:wizard", ...], fresh: [...], achievements, games, trophies }
--   all: a teacher, who can wear everything. fresh: unlocked and not shown as new yet.
create function public.my_avatar_items()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  perform public.require_school_user();
  perform public.avatar_sync(me);
  return (
    select jsonb_build_object(
      'all', exists (select 1 from public.profiles t where t.id = me and t.role = 'teacher'),
      'owned', coalesce((select jsonb_agg(u.part || ':' || u.item order by u.got_at, u.part, u.item) from public.avatar_unlocks u where u.player = me), '[]'::jsonb),
      'fresh', coalesce((select jsonb_agg(u.part || ':' || u.item order by u.got_at desc, u.part, u.item) from public.avatar_unlocks u where u.player = me and u.seen_at is null), '[]'::jsonb),
      'achievements', p.achievements, 'games', p.games, 'trophies', p.trophies)
    from public.avatar_progress(me) p);
end;
$$;

create function public.mark_my_avatar_items_seen()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_school_user();
  update public.avatar_unlocks u set seen_at = now() where u.player = auth.uid() and u.seen_at is null;
end;
$$;

-- ---------------------------------------------------------------------------
-- 4. Saving
-- ---------------------------------------------------------------------------

create or replace function public.save_my_avatar(avatar jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  clean jsonb;
  lvl integer;
  old jsonb;
  is_teacher boolean;
  today date := public.nz_day(now());
begin
  perform public.require_school_user();
  if not public.is_valid_avatar(avatar) then
    raise exception 'That avatar isn''t valid.' using errcode = '22023';
  end if;
  clean := save_my_avatar.avatar - 'picTier' - 'title' - 'frame';
  if clean ? 'pic' then
    select c.level into lvl
    from public.trophy_counts(me) c join public.trophy_types t on t.id = c.trophy
    where c.trophy = clean ->> 'pic' and t.kind = 'picture';
    if lvl is null then
      raise exception 'You haven''t won that picture yet.' using errcode = '22023';
    end if;
    clean := clean || jsonb_build_object('picTier', public.trophy_tier(lvl));
  end if;

  select p.avatar, p.role = 'teacher' into old, is_teacher from public.profiles p where p.id = me;

  -- Locked pieces: only looked up when the look has one (most saves change a theme or a free part).
  if not is_teacher and exists (
    select 1 from public.avatar_items i where i.need_by <> 'free' and clean ->> i.part = i.id
      and not exists (select 1 from public.avatar_unlocks u where u.player = me and u.part = i.part and u.item = i.id)) then
    perform public.avatar_sync(me);
    if exists (
      select 1 from public.avatar_items i where i.need_by <> 'free' and clean ->> i.part = i.id
        and not exists (select 1 from public.avatar_unlocks u where u.player = me and u.part = i.part and u.item = i.id)) then
      raise exception 'You haven''t unlocked that piece yet.' using errcode = '22023';
    end if;
  end if;

  update public.profiles p set avatar = clean || jsonb_strip_nulls(jsonb_build_object('title', old ->> 'title', 'frame', old ->> 'frame'))
  where p.id = me;

  -- A new look (not just a new page theme) counts once a day.
  if not is_teacher and clean ? 'kind' and (clean - 'theme' - 'picTier') is distinct from (old - 'theme' - 'picTier' - 'title' - 'frame') then
    insert into public.avatar_days as d (player, days, last_day, dressed_up)
    values (me, 1, today, clean ?& array['hat', 'face', 'neck', 'buddy', 'scene'])
    on conflict (player) do update set
      days = d.days + (d.last_day is distinct from excluded.last_day)::integer,
      last_day = excluded.last_day,
      dressed_up = d.dressed_up or excluded.dressed_up;
    perform public.game_progress_changed(me, 'avatar');
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- 5. Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function public.avatar_counts(uuid), public.avatar_players_list(), public.avatar_progress(uuid), public.avatar_sync(uuid),
  public.my_avatar_items(), public.mark_my_avatar_items_seen() from public, anon, authenticated;
grant execute on function public.my_avatar_items(), public.mark_my_avatar_items_seen() to authenticated;
