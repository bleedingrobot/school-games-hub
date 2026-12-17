-- Gem Keep World 2 extras (docs/plans/gem-keep-world2/PLAN.md, W.6-W.7): the Gem Book (every gem a pupil has made), the Keep
-- look they picked, their best Endless Depths wave and the Heroic levels they have won. One row a pupil, written only by
-- the gem-keep server function (record_gem_keep_extra), read by the pupil through my_gem_keep_extras().

create table public.gem_keep_extras (
  player uuid primary key references public.profiles (id) on delete cascade,
  -- Gem Book pages, "colours:grade" (shared/gem-keep/modes.ts BOOK_KEYS), 174 at most.
  book text[] not null default '{}' check (cardinality(book) <= 200),
  look text not null default 'castle' check (look in ('castle', 'treehouse', 'lighthouse', 'crystal', 'mushroom')),
  endless_best integer not null default 0 check (endless_best between 0 and 200),
  endless_goes integer not null default 0,
  -- Level ids won on Heroic.
  heroic text[] not null default '{}' check (cardinality(heroic) <= 40),
  updated_at timestamptz not null default now()
);
alter table public.gem_keep_extras enable row level security;
revoke all on public.gem_keep_extras from anon, authenticated;

-- One extra. item = { type: 'book', keys } | { type: 'look', look } | { type: 'endless', wave, gameSeconds }
--   | { type: 'heroic', levelId, gameSeconds }, already shape-checked by shared/gem-keep/save.ts. Returns 'saved', or why
-- not: 'locked' (World 2 not open, too few stars, level 12 not won, or the level not on 3 stars).
create function public.record_gem_keep_extra(player uuid, item jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  kind text := item ->> 'type';
  world2 boolean;
  stars integer;
  keys text[];
  need integer;
begin
  perform public.gem_keep_check_player(player);
  select exists (select 1 from public.gem_keep_progress g where g.player = record_gem_keep_extra.player
                 and g.level_id = 'level-10' and g.key_passed) into world2;
  insert into public.gem_keep_extras (player) values (record_gem_keep_extra.player) on conflict (player) do nothing;

  if kind = 'book' then
    select coalesce(array_agg(distinct k), '{}') into keys from jsonb_array_elements_text(item -> 'keys') k;
    -- Purple and grades 6-7 come from World 2 only.
    if not world2 and exists (select 1 from unnest(keys) k where k like '%purple%' or k ~ ':[67]$') then
      return 'locked';
    end if;
    update public.gem_keep_extras e
    set book = (select array_agg(distinct k order by k) from unnest(e.book || keys) k), updated_at = now()
    where e.player = record_gem_keep_extra.player;
    perform public.game_progress_changed(record_gem_keep_extra.player, 'gem-keep');
    return 'saved';
  elsif kind = 'look' then
    need := case item ->> 'look' when 'treehouse' then 20 when 'lighthouse' then 40 when 'crystal' then 60
                                  when 'mushroom' then 80 else 0 end;
    select coalesce(sum(g.best_stars), 0) into stars from public.gem_keep_progress g where g.player = record_gem_keep_extra.player;
    if stars < need then
      return 'locked';
    end if;
    update public.gem_keep_extras e set look = item ->> 'look', updated_at = now() where e.player = record_gem_keep_extra.player;
    return 'saved';
  elsif kind = 'endless' then
    if not exists (select 1 from public.gem_keep_progress g where g.player = record_gem_keep_extra.player
                   and g.level_id = 'level-12' and g.wins > 0) then
      return 'locked';
    end if;
    update public.gem_keep_extras e
    set endless_best = greatest(e.endless_best, (item ->> 'wave')::integer), endless_goes = e.endless_goes + 1, updated_at = now()
    where e.player = record_gem_keep_extra.player;
    perform public.game_progress_changed(record_gem_keep_extra.player, 'gem-keep');
    return 'saved';
  elsif kind = 'heroic' then
    if not exists (select 1 from public.gem_keep_progress g where g.player = record_gem_keep_extra.player
                   and g.level_id = item ->> 'levelId' and g.best_stars = 3) then
      return 'locked';
    end if;
    update public.gem_keep_extras e
    set heroic = (select array_agg(distinct h order by h) from unnest(e.heroic || array[item ->> 'levelId']) h), updated_at = now()
    where e.player = record_gem_keep_extra.player;
    perform public.game_progress_changed(record_gem_keep_extra.player, 'gem-keep');
    return 'saved';
  end if;
  raise exception 'Unknown extra.' using errcode = '22023';
end;
$$;

-- The pupil's own extras, for the game.
create function public.my_gem_keep_extras()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select jsonb_build_object('book', to_jsonb(e.book), 'look', e.look, 'endlessBest', e.endless_best, 'heroic', to_jsonb(e.heroic))
    from public.gem_keep_extras e where e.player = auth.uid() and public.is_school_user()
  ), jsonb_build_object('book', '[]'::jsonb, 'look', 'castle', 'endlessBest', 0, 'heroic', '[]'::jsonb))
$$;

revoke execute on function public.record_gem_keep_extra(uuid, jsonb) from public, anon, authenticated;
revoke execute on function public.my_gem_keep_extras() from public, anon;
grant execute on function public.my_gem_keep_extras() to authenticated;
