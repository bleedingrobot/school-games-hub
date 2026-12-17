-- Toon Flap Expansion 2, Showdowns (docs/plans/toonflap-expansions/PLAN.md; James's picks 17 Dec 2026): boss flights,
-- the Weekly Cup, the Flyer Workshop, Matariki Sky and Easter Egg Sky. (Race your ghost, Class ghost and the Daily Toon
-- Challenge were James's No.)
--
-- Boss flights, the seasonal skies and the Workshop live inside each pupil's progress and picks (shared/toonflap/
-- collection.ts, workshop.ts): progress.bosses, progress.seasonal.matariki / .easter, picks.looks. The Weekly Cup needs
-- its own tables (shared/toonflap/cup.ts):
--   1. Weekly Cup   toonflap_cup (best time per Cup level a week), toonflap_cup_medals (top 3 of each class), and the
--                   weeks already given out; save / board / awards functions for the server.
--   2. Measures     toonflap_counts() gains Expansion 2's keys (one exact replace of the function as World 2 left it).
--   3. Achievements 10, kept at New Season like the rest of Toon Flap.
--   4. Trophies     Boss Belt (steps: a boss, all 4, all 4 with no bumps) by a trigger on toonflap_progress, and the
--                   Toon Cup (steps: 3rd, 2nd, 1st in a class's Weekly Cup) from the awards.

-- ---------------------------------------------------------------------------
-- 1. Weekly Cup
-- ---------------------------------------------------------------------------
create table public.toonflap_cup (
  player uuid not null references public.profiles (id) on delete cascade,
  week date not null check (extract(isodow from week) = 1),
  level text not null check (level in ('garden', 'mesa', 'reef', 'kitchen', 'donut')),
  seconds numeric not null check (seconds >= 0 and seconds < 1000),
  at timestamptz not null default now(),
  primary key (player, week, level)
);
alter table public.toonflap_cup enable row level security;
revoke all on public.toonflap_cup from anon, authenticated;
create index toonflap_cup_week on public.toonflap_cup (week);

create table public.toonflap_cup_medals (
  player uuid not null references public.profiles (id) on delete cascade,
  week date not null,
  place integer not null check (place between 1 and 3),
  primary key (player, week)
);
alter table public.toonflap_cup_medals enable row level security;
revoke all on public.toonflap_cup_medals from anon, authenticated;

create table public.toonflap_cup_weeks (
  week date primary key,
  at timestamptz not null default now()
);
alter table public.toonflap_cup_weeks enable row level security;
revoke all on public.toonflap_cup_weeks from anon, authenticated;

-- Keeps a pupil's best time on a Cup level this week.
create function public.toonflap_cup_save(player uuid, week date, level text, seconds numeric)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.toonflap_cup (player, week, level, seconds)
  values (toonflap_cup_save.player, toonflap_cup_save.week, toonflap_cup_save.level, toonflap_cup_save.seconds)
  on conflict (player, week, level) do update
    set seconds = least(public.toonflap_cup.seconds, excluded.seconds),
        at = case when excluded.seconds < public.toonflap_cup.seconds then now() else public.toonflap_cup.at end
$$;

-- The pupil's class Cup board for a week: classmates (pupils only, not hidden) who have flown all the levels, quickest
-- total first, top ten, your own line, and your times.
create function public.toonflap_cup_board(player uuid, week date, levels text[])
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with mates as (
    select distinct m2.student_id as id
    from public.class_members m1
    join public.class_members m2 on m2.class_id = m1.class_id
    where m1.student_id = toonflap_cup_board.player
    union select toonflap_cup_board.player
  ),
  totals as (
    select c.player, round(sum(c.seconds), 1) as total, max(c.at) as at
    from public.toonflap_cup c
    join mates on mates.id = c.player
    where c.week = toonflap_cup_board.week and c.level = any(levels)
    group by c.player
    having count(*) = cardinality(levels)
  ),
  ranked as (
    select rank() over (order by t.total)::integer as place, p.display_name as name, t.total,
           (t.player = toonflap_cup_board.player) as me, t.at
    from totals t
    join public.profiles p on p.id = t.player
    where not p.hidden and p.role = 'student'
  )
  select jsonb_build_object(
    'rows', coalesce((select jsonb_agg(jsonb_build_object('place', r.place, 'name', r.name, 'total', r.total, 'me', r.me)
                                       order by r.place, r.at)
                      from (select * from ranked order by place, at limit 10) r), '[]'::jsonb),
    'mine', (select jsonb_build_object('place', r.place, 'name', r.name, 'total', r.total, 'me', true) from ranked r where r.me),
    'times', coalesce((select jsonb_object_agg(c.level, c.seconds) from public.toonflap_cup c
                       where c.player = toonflap_cup_board.player and c.week = toonflap_cup_board.week and c.level = any(levels)),
                      '{}'::jsonb))
$$;

-- Gives a closed week's Toon Cups: in every class, the top 3 pupils (not hidden) who flew all the levels. Once a week for
-- the whole school; does nothing before Friday 3 pm (NZ) of that week. A pupil in two classes keeps their best place.
create function public.toonflap_cup_awards(week date, levels text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  w record;
begin
  if week is null or extract(isodow from week) <> 1 or cardinality(levels) is distinct from 3 then
    raise exception 'That Cup week is not right.' using errcode = '22023';
  end if;
  if now() < ((week + 4)::timestamp + interval '15 hours') at time zone 'Pacific/Auckland' then
    return;
  end if;
  insert into public.toonflap_cup_weeks (week) values (toonflap_cup_awards.week) on conflict do nothing;
  if not found then
    return;
  end if;
  for w in
    with totals as (
      select c.player, sum(c.seconds) as total
      from public.toonflap_cup c
      join public.profiles p on p.id = c.player
      where c.week = toonflap_cup_awards.week and c.level = any(levels) and not p.hidden and p.role = 'student'
      group by c.player
      having count(*) = 3
    ),
    placed as (
      select m.student_id as player, rank() over (partition by m.class_id order by t.total) as place
      from totals t
      join public.class_members m on m.student_id = t.player
    )
    select player, min(place)::integer as place from placed where place <= 3 group by player
  loop
    insert into public.toonflap_cup_medals (player, week, place) values (w.player, toonflap_cup_awards.week, w.place)
    on conflict do nothing;
    begin
      for s in 1 .. 4 - w.place loop
        perform public.award_trophy(w.player, 'toonflap-cup-champion', jsonb_build_object('step', s));
      end loop;
      perform public.game_progress_changed(w.player, 'toonflap');
    exception when others then
      raise warning 'toonflap cup award for %: %', w.player, sqlerrm;
    end;
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- 2. Measures
-- ---------------------------------------------------------------------------
insert into public.achievement_measures (measure) values
  ('toonflap_bosses'), ('toonflap_bosses_clean'), ('toonflap_boss_wins'), ('toonflap_boss_flyers'), ('toonflap_cup_weeks'),
  ('toonflap_cup_podiums'), ('toonflap_dressed'), ('toonflap_matariki_all'), ('toonflap_easter_all');

-- Boss flights with at least `wins` wins (clean: wins with no bumps).
create function public.toonflap_boss_count(progress jsonb, wins integer, clean boolean)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case when jsonb_typeof(progress -> 'bosses') = 'object' then (
    select count(*)::integer from jsonb_each(progress -> 'bosses') b
    where jsonb_typeof(b.value) = 'object'
      and public.toonflap_whole(b.value ->> (case when clean then 'cleanWins' else 'wins' end)) >= wins)
  else 0 end
$$;

create or replace function public.toonflap_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'toonflap_levels', coalesce((select count(*) from public.toonflap_progress t, jsonb_each(t.progress -> 'levels') l(id, v)
                                 where t.player = who and coalesce((l.v ->> 'finishes')::int, 0) > 0), 0),
    'toonflap_clean', coalesce((select (t.progress ->> 'cleanFlights')::int from public.toonflap_progress t where t.player = who), 0),
    'toonflap_gaps', coalesce((select (t.progress ->> 'rightGaps')::int from public.toonflap_progress t where t.player = who), 0),
    'toonflap_golds', coalesce((select count(*) from public.toonflap_progress t, jsonb_each(t.progress -> 'levels') l(id, v)
                                where t.player = who and l.v ->> 'medal' = 'gold'), 0),
    'toonflap_flyers', coalesce((select count(*) from public.toonflap_progress t, jsonb_each(t.progress -> 'levels') l(id, v)
                                 where t.player = who and coalesce((l.v ->> 'finishes')::int, 0) >= 3), 0))
  -- ---- World 2, Toon Studios (20261217121022): keep these keys together when rebasing ----
  || coalesce((select jsonb_build_object(
    'toonflap2_levels', public.toonflap2_count(t.progress, 1, false),
    'toonflap2_golds', public.toonflap2_count(t.progress, 1, true),
    'toonflap2_flyers', public.toonflap2_count(t.progress, 10, false),
    'toonflap_bounces', public.toonflap_whole(t.progress ->> 'bounces'),
    'toonflap_portals', public.toonflap_whole(t.progress ->> 'portals'),
    'toonflap_popart_clean', least(1, public.toonflap_whole(t.progress #>> '{world2,popart,clean}')),
    'toonflap_woods_clean', least(1, public.toonflap_whole(t.progress #>> '{world2,woods,clean}')),
    'toonflap_all_golds', public.toonflap_golds(t.progress) + public.toonflap2_count(t.progress, 1, true))
    from public.toonflap_progress t where t.player = who), jsonb_build_object(
    'toonflap2_levels', 0, 'toonflap2_golds', 0, 'toonflap2_flyers', 0, 'toonflap_bounces', 0, 'toonflap_portals', 0,
    'toonflap_popart_clean', 0, 'toonflap_woods_clean', 0, 'toonflap_all_golds', 0))
  -- ---- end World 2 ----
  -- ---- Expansion 2, Showdowns (this migration): keep these keys together when rebasing ----
  || coalesce((select jsonb_build_object(
    'toonflap_bosses', public.toonflap_boss_count(t.progress, 1, false),
    'toonflap_bosses_clean', public.toonflap_boss_count(t.progress, 1, true),
    'toonflap_boss_wins', coalesce((select sum(public.toonflap_whole(b.value ->> 'wins'))::integer
                                    from jsonb_each(case when jsonb_typeof(t.progress -> 'bosses') = 'object' then t.progress -> 'bosses' else '{}'::jsonb end) b
                                    where jsonb_typeof(b.value) = 'object'), 0),
    'toonflap_boss_flyers', public.toonflap_boss_count(t.progress, 5, false),
    'toonflap_dressed', case when jsonb_typeof(t.picks -> 'looks') = 'object' then (
      select count(*)::integer from jsonb_each(t.picks -> 'looks') l
      where jsonb_typeof(l.value) = 'object' and l.value <> '{}'::jsonb) else 0 end,
    'toonflap_matariki_all', least(1, public.toonflap_whole(t.progress #>> '{seasonal,matariki,allPresents}')),
    'toonflap_easter_all', least(1, public.toonflap_whole(t.progress #>> '{seasonal,easter,allPresents}')))
    from public.toonflap_progress t where t.player = who), jsonb_build_object(
    'toonflap_bosses', 0, 'toonflap_bosses_clean', 0, 'toonflap_boss_wins', 0, 'toonflap_boss_flyers', 0, 'toonflap_dressed', 0,
    'toonflap_matariki_all', 0, 'toonflap_easter_all', 0))
  || jsonb_build_object(
    'toonflap_cup_weeks', (select count(*)::integer from (select c.week from public.toonflap_cup c where c.player = who
                                                          group by c.week having count(*) >= 3) x),
    'toonflap_cup_podiums', (select count(*)::integer from public.toonflap_cup_medals m where m.player = who))
  -- ---- end Expansion 2 ----
$$;

-- ---------------------------------------------------------------------------
-- 3. Achievements
-- ---------------------------------------------------------------------------
insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('toonflap-boss-buster', 'toonflap', 'Boss Buster', '💥', 'toonflap_bosses', 1, 21, 'Beat a boss in Toon Flap: fly through 3 right answers in one boss flight.', 1),
  ('toonflap-boss-hunter', 'toonflap', 'Boss Hunter', '🏹', 'toonflap_bosses', 4, 22, 'Beat all 4 Toon Flap bosses: Grumble Cloud, Robo Crow, Ink Blob and the Big Balloon Baron.', 3),
  ('toonflap-untouchable', 'toonflap', 'Untouchable', '🛡️', 'toonflap_bosses_clean', 1, 23, 'Beat a Toon Flap boss without a single bump.', 2),
  ('toonflap-boss-brawler', 'toonflap', 'Boss Brawler', '🥊', 'toonflap_boss_wins', 20, 24, 'Win 20 boss flights in Toon Flap.', 2),
  ('toonflap-boss-buddy', 'toonflap', 'Boss Buddy', '🌩️', 'toonflap_boss_flyers', 1, 25, 'Beat one Toon Flap boss 5 times to fly its little flyer.', 2),
  ('toonflap-cup-racer', 'toonflap', 'Cup Racer', '🏁', 'toonflap_cup_weeks', 1, 26, 'Fly all 3 levels of a Toon Flap Weekly Cup in one week.', 1),
  ('toonflap-cup-podium', 'toonflap', 'Cup Podium', '🏆', 'toonflap_cup_podiums', 1, 27, 'Finish in the top 3 of your class in a Toon Flap Weekly Cup.', 3),
  ('toonflap-workshop', 'toonflap', 'Workshop Wizard', '🎨', 'toonflap_dressed', 3, 28, 'Dress up 3 flyers in the Toon Flap Flyer Workshop (a colour, a hat or a sticker).', 1),
  ('toonflap-star-catcher', 'toonflap', 'Star Catcher', '⭐', 'toonflap_matariki_all', 1, 29, 'Collect every star in one flight of Matariki Sky (June and July).', 2),
  ('toonflap-egg-hunter', 'toonflap', 'Egg Hunter', '🥚', 'toonflap_easter_all', 1, 30, 'Find every egg in one flight of Easter Egg Sky (April).', 2);

-- ---------------------------------------------------------------------------
-- 4. Trophies
-- ---------------------------------------------------------------------------
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('toonflap-boss-belt', 'toonflap', 'Boss Belt', 'Beat a Toon Flap boss, then all 4, then all 4 without a bump.', 'trophy', 'steps', null, 313),
  ('toonflap-cup-champion', 'toonflap', 'Toon Cup', 'Finish 3rd, 2nd or 1st in your class in a Toon Flap Weekly Cup.', 'trophy', 'steps', null, 314);

-- What a pupil's boss flights have earned. Safe to call again: award_trophy adds nothing twice. Server only.
create function public.toonflap_boss_rewards(who uuid, progress jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.toonflap_boss_count(progress, 1, false) >= 1 then perform public.award_trophy(who, 'toonflap-boss-belt', jsonb_build_object('step', 1)); end if;
  if public.toonflap_boss_count(progress, 1, false) >= 4 then perform public.award_trophy(who, 'toonflap-boss-belt', jsonb_build_object('step', 2)); end if;
  if public.toonflap_boss_count(progress, 1, true) >= 4 then perform public.award_trophy(who, 'toonflap-boss-belt', jsonb_build_object('step', 3)); end if;
end;
$$;

create function public.toonflap_boss_after_save()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    perform public.toonflap_boss_rewards(new.player, new.progress);
  exception when others then
    raise warning 'toonflap boss rewards for %: %', new.player, sqlerrm;
  end;
  return null;
end;
$$;

create trigger toonflap_boss_rewards after insert or update of progress on public.toonflap_progress
for each row when (new.progress -> 'bosses' is not null)
execute function public.toonflap_boss_after_save();

revoke execute on function
  public.toonflap_cup_save(uuid, date, text, numeric), public.toonflap_cup_board(uuid, date, text[]),
  public.toonflap_cup_awards(date, text[]), public.toonflap_boss_count(jsonb, integer, boolean),
  public.toonflap_boss_rewards(uuid, jsonb), public.toonflap_boss_after_save()
from public, anon, authenticated;
revoke execute on function public.toonflap_counts(uuid) from public, anon, authenticated;
grant execute on function
  public.toonflap_cup_save(uuid, date, text, numeric), public.toonflap_cup_board(uuid, date, text[]),
  public.toonflap_cup_awards(date, text[])
to service_role;
