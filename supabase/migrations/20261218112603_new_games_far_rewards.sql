-- Far-point rewards for the new games (James, 18 Dec 2026 NZ: "special titles and profile images for all the new games for
-- reaching a far point in them"). Each game's far trophy, when won, also gives a gold-ringed profile picture and a gold
-- special Hero Title (shared/quests/titles.ts SPECIAL_TITLES; src/avatar/earnedPictures.ts; art docs/far-rewards-art/).
--
--   Cinderwatch      Beacon of Twenty (all 20 lands)            -> Flame Warden picture + "Flame Warden"
--   Reel Bay         Master Angler (all 22 fish)                -> Legend of the Bay + "Legend of the Bay"
--   Tiny Town        Five Towns Trophy (all 5 maps open)        -> Mayor of Five Towns + "Mayor of Five Towns"
--   Harvest Hollow   Harvest Hollow Trophy gold (farm level 20) -> Harvest Legend + "Harvest Legend"
--   Cozy Island      Cozy Island Cup (20 days)                  -> Island Keeper + "Island Keeper"
--   Deepglow         Deep Delver gold (all 12 deeper floors)    -> Lantern of the Deep + "Lantern of the Deep"
--   Bolt Brawlers    Champion Crown (all 12 Champion rematches) -> Bolt Champion + "Bolt Champion"
--   Boost Ball       Champions Cup (all four cups)              -> Rocket Superstar + "Rocket Superstar"
--   Falcon Flight    Swarm Queen's Crown (wave 40)              -> Sky Ace + "Sky Ace"
--
-- One watcher on public.trophies does it all, so no game's own functions change. The pictures are 'steps' trophies given
-- only at step 3, so they always wear the gold ring. Anyone who already holds a far trophy gets theirs now.
-- Nothing is dropped or deleted.

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('cw-flame-warden', 'cinderwatch', 'Flame Warden', 'Win all twenty lands of Cinderwatch.', 'picture', 'steps', null, 480),
  ('reel-legend-pic', 'reel', 'Legend of the Bay', 'Catch all 22 kinds of fish in Reel Bay.', 'picture', 'steps', null, 481),
  ('tinytown-mayor-pic', 'tinytown', 'Mayor of Five Towns', 'Open all five maps in Tiny Town.', 'picture', 'steps', null, 482),
  ('hollow-legend-pic', 'hollow', 'Harvest Legend', 'Grow your farm to level 20 in Harvest Hollow.', 'picture', 'steps', null, 483),
  ('cozy-keeper-pic', 'cozy', 'Island Keeper', 'Finish a Cozy Island visit on 20 different days.', 'picture', 'steps', null, 484),
  ('deepglow-diver-pic', 'deepglow', 'Lantern of the Deep', 'Clear all 12 deeper floors of Deepglow.', 'picture', 'steps', null, 485),
  ('brawl-champ-pic', 'brawl', 'Bolt Champion', 'Win all 12 Champion rematches in Bolt Brawlers.', 'picture', 'steps', null, 486),
  ('boostball-star-pic', 'boostball', 'Rocket Superstar', 'Win all four cups in Boost Ball.', 'picture', 'steps', null, 487),
  ('falcon-ace-pic', 'falcon', 'Sky Ace', 'Beat the Swarm Queen on wave 40 of Falcon Flight.', 'picture', 'steps', null, 488);

-- As 20261217124659_monsters_alien_rewards.sql, plus the nine far-point titles.
create or replace function public.special_title_ids()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array[
    'ultimate-dragon-slayer',
    'tess-the-best',
    'the-famous',
    'the-gem-lord',
    'sky-isle-queen',
    'century-hero',
    'century-climber',
    'century-ninja',
    'century-brain',
    'century-rung-runner',
    'century-unstoppable',
    'century-crusher',
    'century-speed-spark',
    'century-calm',
    'century-centurion',
    'xmas-elf',
    'xmas-snow-wizard',
    'xmas-reindeer',
    'xmas-legend',
    'ny-spark',
    'ny-legend',
    'waitangi-team',
    'waitangi-legend',
    'easter-hunter',
    'easter-legend',
    'anzac-planter',
    'anzac-keeper',
    'kings-helper',
    'kings-legend',
    'matariki-gazer',
    'matariki-legend',
    'labour-builder',
    'labour-legend',
    'space-ranger',
    'cinder-warden',
    'reel-legend',
    'tinytown-mayor',
    'hollow-legend',
    'cozy-keeper',
    'deepglow-diver',
    'brawl-champion',
    'boostball-star',
    'falcon-sky-ace'
  ]::text[]
$$;

revoke execute on function public.special_title_ids() from public, anon, authenticated;

-- far trophy (and its step, null = any) -> picture, title.
create function public.far_rewards()
returns table (source text, step integer, picture text, title text)
language sql
immutable
set search_path = ''
as $$
  select * from (values
    ('cinderwatch-twenty', null, 'cw-flame-warden', 'cinder-warden'),
    ('reel-master', null, 'reel-legend-pic', 'reel-legend'),
    ('tinytown-five', null, 'tinytown-mayor-pic', 'tinytown-mayor'),
    ('hollow-farm', 3, 'hollow-legend-pic', 'hollow-legend'),
    ('cozy-island-cup', null, 'cozy-keeper-pic', 'cozy-keeper'),
    ('deep-delver', 3, 'deepglow-diver-pic', 'deepglow-diver'),
    ('champion-crown', null, 'brawl-champ-pic', 'brawl-champion'),
    ('boostball-champions', null, 'boostball-star-pic', 'boostball-star'),
    ('falcon-queen', null, 'falcon-ace-pic', 'falcon-sky-ace')
  ) v (source, step, picture, title)
$$;

create function public.far_rewards_give(who uuid, won text, won_step integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare r record;
begin
  for r in select * from public.far_rewards() f where f.source = won and (f.step is null or f.step = won_step) loop
    perform public.award_trophy(who, r.picture, jsonb_build_object('step', 3));
    insert into public.owned_titles (player, title) values (who, r.title) on conflict do nothing;
  end loop;
end;
$$;

-- After a trophy is won. A failure here never stops the trophy.
create function public.far_rewards_when_won()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    if new.trophy in (select f.source from public.far_rewards() f) then
      perform public.far_rewards_give(new.player, new.trophy, new.season);
    end if;
  exception when others then
    raise warning 'a far-point reward failed (%)', sqlstate;
  end;
  return null;
end;
$$;

create trigger far_rewards_when_won
after insert on public.trophies
for each row
execute function public.far_rewards_when_won();

revoke execute on function public.far_rewards(), public.far_rewards_give(uuid, text, integer), public.far_rewards_when_won()
from public, anon, authenticated;

-- Anyone who already holds a far trophy.
do $$
declare r record;
begin
  for r in select t.player, t.trophy, t.season from public.trophies t
           where t.trophy in (select f.source from public.far_rewards() f) loop
    perform public.far_rewards_give(r.player, r.trophy, r.season);
  end loop;
end;
$$;
