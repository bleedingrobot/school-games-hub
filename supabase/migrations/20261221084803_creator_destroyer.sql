-- Two legendary gold Hero Titles (James, 21 Dec 2026 NZ: "if someone hits 10 in sprout town to snack hole they get
-- 'the creator' and 'the destroyer' respectively"):
--
--   Spout Town  Whole New Universe (spout-tier10, Big Bang tier 10)   -> "The Creator"
--   Snack Hole  End of Everything  (snack-tier10, Singularity tier 10) -> "The Destroyer"
--
-- The title comes with the game's own Tier 10 achievement: one watcher on public.achievements, so neither game's
-- functions change (as far_rewards does with public.trophies). Achievements can be cleared by New Season; titles are
-- kept, and earning the achievement again just finds the title owned. Anyone who already has either achievement, or a
-- save at tier 10 or more, gets theirs now. Nothing is dropped or deleted.

-- As 20261218112603_new_games_far_rewards.sql, plus the two tier-10 titles.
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
    'falcon-sky-ace',
    'the-creator',
    'the-destroyer'
  ]::text[]
$$;

revoke execute on function public.special_title_ids() from public, anon, authenticated;

-- Tier-10 achievement -> title.
create function public.tier_titles()
returns table (achievement text, title text)
language sql
immutable
set search_path = ''
as $$
  select * from (values
    ('spout-tier10', 'the-creator'),
    ('snack-tier10', 'the-destroyer')
  ) v (achievement, title)
$$;

-- After an achievement is earned. A failure here never stops the achievement.
create function public.tier_titles_when_earned()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    insert into public.owned_titles (player, title)
    select new.player, t.title from public.tier_titles() t where t.achievement = new.achievement
    on conflict do nothing;
  exception when others then
    raise warning 'a tier-10 title failed (%)', sqlstate;
  end;
  return null;
end;
$$;

create trigger tier_titles_when_earned
after insert on public.achievements
for each row
execute function public.tier_titles_when_earned();

revoke execute on function public.tier_titles(), public.tier_titles_when_earned() from public, anon, authenticated;

-- Anyone already there: the achievement, or a save at tier 10 or more.
insert into public.owned_titles (player, title)
select a.player, t.title from public.achievements a join public.tier_titles() t on t.achievement = a.achievement
union
select s.player, 'the-creator' from public.spout_saves s where s.tier >= 10
union
select s.player, 'the-destroyer' from public.snack_saves s where s.tier >= 10
on conflict do nothing;
