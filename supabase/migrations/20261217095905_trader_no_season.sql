-- Star Trader has no season (James, 17 Dec 2026 NZ: "remove the season from star trader - it does not need one").
--
-- 1. The yearly New Season (teacher_new_season, Admin -> End of year) no longer touches Star Trader. It reached the game
--    through hub_games.season_fn, which ran trader_season(): clear games, days, requests, market and news, and count the
--    school's season up. With season_fn null the game is kept for good, like the Foundational games. trader_season() is
--    left in place (not dropped) but nothing calls it any more. Every school stays on trader season 1 for good, so the
--    code that still reads a season number (Bolt's memory, the Quest Log, moons) keeps working unchanged.
-- 2. Star Trader's trophies are won once, for good: the four quest trophies were 'season' (bronze, silver, gold over
--    seasons) and the Star Ring and Black Hole were 'year' (again each calendar year). Now all six are 'once', the "in one
--    season" wording goes, and the trophies already won move to season 0, year 0 (the 'once' row), so a later award call
--    is a no-op instead of a second win. Nothing is deleted.

update public.hub_games set season_fn = null where id = 'trader';

update public.trophy_types set repeat = 'once' where id in
  ('trader-quest-master', 'trader-quest-legend', 'trader-quest-hero', 'trader-quest-ace', 'trader-ring', 'trader-blackhole');

update public.trophy_types set how = case id
  when 'trader-quest-master' then 'Finish the first five Star Trader quests.'
  when 'trader-quest-legend' then 'Finish the first ten Star Trader quests.'
  when 'trader-quest-hero' then 'Finish the first fifteen Star Trader quests.'
  when 'trader-quest-ace' then 'Finish all twenty Star Trader quests.'
  else how end
where id in ('trader-quest-master', 'trader-quest-legend', 'trader-quest-hero', 'trader-quest-ace');

-- One row per pupil per trophy is kept: the earliest win, moved to the 'once' slot.
update public.trophies w set season = 0, year = 0
where w.trophy in ('trader-quest-master', 'trader-quest-legend', 'trader-quest-hero', 'trader-quest-ace', 'trader-ring', 'trader-blackhole')
  and (w.season <> 0 or w.year <> 0)
  and not exists (select 1 from public.trophies o where o.player = w.player and o.trophy = w.trophy and o.season = 0 and o.year = 0)
  and w.earned_at = (select min(x.earned_at) from public.trophies x where x.player = w.player and x.trophy = w.trophy);
