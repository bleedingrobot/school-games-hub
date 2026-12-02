-- A lighter home page (2 Dec 2026: the database froze three times at lunch, and every request that ran out of time was the
-- home page's one request, my_home_page). Nothing a pupil or teacher sees changes; the same answers come back faster.
--
-- 1. Power Clash's read rule asked "is this one of my pupils?" once for every game in the school, and each ask looked up the
--    teacher's whole class list again (can_manage_student -> my_students). A teacher's home page spent about half a second on
--    that. Now the class list is looked up once per request (my_student_ids, an empty list for anyone but a teacher).
--
-- 2. my_progress worked out each game's achievement counts with progress_counts, which also worked out the same 20 or so counts
--    that don't depend on the game (Maths Monsters, Dragon Maths, Clan Quest, Gem Keep) once for every game: 45 times per home
--    page. Those are now worked out once (progress_counts_shared) and added to each game's own counts (progress_counts_game).
--    progress_counts itself gives exactly the same answer as before, for everything else that uses it.

-- 1. Power Clash: the teacher's class list once per request.

-- The pupils a teacher looks after, as one list; empty for anyone who isn't a teacher. For read rules, which can't call
-- my_students() themselves (it isn't granted to pupils and teachers) and should only look it up once.
create or replace function public.my_student_ids()
returns uuid[]
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(array_agg(s), '{}') from public.my_students() s where public.is_teacher()
$$;

revoke all on function public.my_student_ids() from public, anon;
grant execute on function public.my_student_ids() to authenticated;

drop policy "Players and their own teachers see Power Clash games" on public.power_games;
create policy "Players and their own teachers see Power Clash games" on public.power_games
  for select to authenticated
  using (
    (select public.is_school_user())
    and (
      (select auth.uid()) = seat1
      or (select auth.uid()) = seat2
      or ((select public.is_teacher()) and (seat1 = any ((select public.my_student_ids())::uuid[]) or seat2 = any ((select public.my_student_ids())::uuid[])))
    )
  );

-- 2. Achievement counts: the counts that don't depend on the game, once.

-- The counts that are the same whatever the game (they come from each game's own save, not from scored_games).
create or replace function public.progress_counts_shared(who uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'levels_won', (select count(*) from public.gem_keep_progress g where g.player = who and g.wins > 0),
    'level_keys', (select count(*) from public.gem_keep_progress g where g.player = who and g.key_passed),
    'three_star_levels', (select count(*) from public.gem_keep_progress g where g.player = who and g.best_stars = 3),
    'stars', (select coalesce(sum(g.best_stars), 0) from public.gem_keep_progress g where g.player = who),
    'monster_catches', (select coalesce(sum(m.catches), 0) from public.monster_saves m where m.player = who),
    'monster_owned', (select coalesce(sum(m.owned_count), 0) from public.monster_saves m where m.player = who),
    'monster_badges', (select coalesce(sum(m.badges_count), 0) from public.monster_saves m where m.player = who),
    'monster_finals', (select coalesce(sum(m.final_in_team), 0) from public.monster_saves m where m.player = who),
    'lord_masters', (select coalesce(sum((h.extra -> 'stats' ->> 'masterWins')::integer), 0) from public.lord_heroes h where h.player = who),
    'lord_best_level', (select coalesce(max((h.extra -> 'stats' ->> 'bestLevel')::integer), 0) from public.lord_heroes h where h.player = who),
    'lord_arena_wins', (select coalesce(sum((h.extra -> 'stats' ->> 'arenaWins')::integer), 0) from public.lord_heroes h where h.player = who),
    'lord_riddles', (select coalesce(sum((h.extra -> 'stats' ->> 'riddles')::integer), 0) from public.lord_heroes h where h.player = who),
    'lord_forest_wins', (select coalesce(sum((h.extra -> 'stats' ->> 'forestWins')::integer), 0) from public.lord_heroes h where h.player = who),
    'lord_dragons', (select coalesce(sum((h.extra -> 'stats' ->> 'dragons')::integer), 0) from public.lord_heroes h where h.player = who),
    'clan_wins', (select coalesce((c.stats ->> 'mineWins')::integer, 0) + coalesce((c.stats ->> 'bossWins')::integer, 0) from public.clans c where c.player = who),
    'clan_bosses', (select coalesce((c.stats ->> 'bossWins')::integer, 0) from public.clans c where c.player = who),
    'clan_level', (select coalesce(max((m.member ->> 'level')::integer), 0) from public.clan_members m where m.player = who),
    'clan_buildings', (select coalesce(public.clan_buildings_of(e.empire), 0) from public.clan_empires e where e.player = who),
    'clan_wars', (select coalesce((c.stats ->> 'warWins')::integer, 0) from public.clans c where c.player = who),
    'clan_village', (select coalesce((c.stats ->> 'villageBuilt')::integer, 0) from public.clans c where c.player = who),
    'clan_cries', (select coalesce((c.stats ->> 'cries')::integer, 0) from public.clans c where c.player = who)
  )
$$;

-- One game's own counts: its scored games, its rank, and whatever its hub_games counts function adds.
create or replace function public.progress_counts_game(who uuid, which_game text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select public.hub_games_counts(who, which_game) || jsonb_build_object(
    'games', count(*),
    'wins', count(*) filter (where s.result = 'won'),
    'beat_very_easy', count(*) filter (where s.result = 'won' and s.bot_level = 'very-easy'),
    'beat_easy', count(*) filter (where s.result = 'won' and s.bot_level = 'easy'),
    'beat_medium', count(*) filter (where s.result = 'won' and s.bot_level = 'medium'),
    'friend_wins', count(*) filter (where s.result = 'won' and s.kind = 'friend'),
    'checkmates', count(*) filter (where s.result = 'won' and s.reason = 'checkmate'),
    'crowns', coalesce(sum(s.crowns), 0),
    'rank', coalesce((select r.best_rank from public.ratings r where r.player = who and r.game = which_game), 0),
    'friend_games', count(*) filter (where s.kind = 'friend'),
    'wormholes', coalesce(sum((s.space ->> 'wormholes')::integer), 0),
    'blocks', coalesce(sum((s.space ->> 'blocks')::integer), 0),
    'docks', count(*) filter (where (s.space ->> 'docked')::boolean),
    'star_kinds', (select count(distinct star) from public.scored_games s2,
                     jsonb_array_elements_text(coalesce(s2.space -> 'stars', '[]')) as star
                   where s2.player = who and s2.game = which_game),
    'maths_right', coalesce(sum((s.space ->> 'mathsRight')::integer), 0),
    'boosts', coalesce(sum((s.space ->> 'boosts')::integer), 0),
    'escapes', coalesce(sum((s.space ->> 'escapes')::integer), 0),
    'zero_hands', coalesce(sum((s.card101 ->> 'zeroHands')::integer), 0),
    'triples', coalesce(sum((s.card101 ->> 'triples')::integer), 0),
    'knock_wins', coalesce(sum((s.card101 ->> 'knockWins')::integer), 0),
    'saved_by_three', coalesce(sum((s.card101 ->> 'savedByThree')::integer), 0),
    'all_three_powers', count(*) filter (where (s.power_clash ->> 'powersUsed')::integer >= 3),
    'body_swap_wins', coalesce(sum((s.power_clash ->> 'bodySwapWins')::integer), 0),
    'no_power_wins', count(*) filter (where (s.power_clash ->> 'noPowerWin')::boolean)
  )
  from public.scored_games s
  where s.player = who and s.game = which_game
$$;

revoke all on function public.progress_counts_shared(uuid) from public, anon, authenticated;
revoke all on function public.progress_counts_game(uuid, text) from public, anon, authenticated;

-- The same answer as before (the shared counts are added last, as they were part of the same object before), for everything
-- else that asks for one game's counts.
create or replace function public.progress_counts(who uuid, which_game text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select public.progress_counts_game(who, which_game) || public.progress_counts_shared(who)
$$;

-- my_progress as before, but the shared counts are worked out once rather than once per game.
create or replace function public.my_progress()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with me as (select auth.uid() as id where public.is_school_user()),
  totals as (select public.points_total(me.id) as points from me),
  week as (select public.nz_week_start(now()) as start),
  -- The counts that don't depend on the game, once.
  shared as materialized (select public.progress_counts_shared(me.id) as c from me),
  -- Each game's own counts depend only on the game, so they are worked out once per game, not once per achievement.
  counts as materialized (select g.game, public.progress_counts_game(me.id, g.game) || shared.c as c
                          from me, shared, (select distinct at0.game from public.achievement_types at0) g),
  sw as materialized (select s.monsters_enabled, s.lord_enabled, s.clans_enabled from public.settings_of(auth.uid()) s),
  -- New games switched off for this class (hub_games.switch_column), looked up once.
  off as materialized (select public.hub_games_off() as games)
  select jsonb_build_object(
    'points', t.points,
    'level', public.level_for(t.points),
    'levelStart', public.level_start(public.level_for(t.points)),
    'nextLevelAt', public.level_start(public.level_for(t.points) + 1),
    'weekPoints', (select coalesce(sum(s.points), 0) from public.scored_games s, week
                   where s.player = me.id and s.finished_at >= week.start)
                + public.achievement_points() * (select count(*) from public.achievements a, week
                   where a.player = me.id and a.earned_at >= week.start),
    'games', (select jsonb_agg(jsonb_build_object(
                'game', g,
                'rank', public.rank_progress(coalesce(r.rating, public.start_rating()), coalesce(r.rated_games, 0)),
                'weekRatingChange', (select sum(s.rating_change) from public.scored_games s, week
                   where s.player = me.id and s.game = g and s.rated and s.finished_at >= week.start)
              ) order by g)
              from unnest(array['chess', 'checkers']) as g
              left join public.ratings r on r.player = me.id and r.game = g),
    'achievements', (select jsonb_agg(jsonb_build_object(
                'id', at.id, 'game', at.game, 'name', at.name, 'emoji', at.emoji, 'how', at.how, 'tier', at.tier, 'measure', at.measure,
                'goal', at.goal,
                'progress', least((pc.c ->> at.measure)::integer, at.goal),
                'earnedAt', a.earned_at
              ) order by at.game, at.sort)
              from public.achievement_types at
              left join public.achievements a on a.player = me.id and a.achievement = at.id
              left join counts pc on pc.game = at.game
              -- Maths Monsters', Dragon Maths' and Clan Quest's achievements are hidden while the game is switched off.
              where (at.game <> 'monsters' or (select sw.monsters_enabled from sw))
                and (at.game <> 'dragon-maths' or (select sw.lord_enabled from sw))
                and (at.game <> 'clan-quest' or (select sw.clans_enabled from sw))
                and at.game <> all ((select off.games from off)::text[])),
    'recent', (select coalesce(jsonb_agg(jsonb_build_object(
                 'id', coalesce(x.game_points, x.bot_game, x.mp_game, x.space_game, x.card_game, x.gem_keep_run, x.power_game, x.monster_save, x.lord_score, x.clan_score, x.bond_match_game),
                 'points', x.points)), '[]')
               from (select s.game_points, s.bot_game, s.mp_game, s.space_game, s.card_game, s.gem_keep_run, s.power_game, s.monster_save, s.lord_score, s.clan_score, s.bond_match_game, s.points
                     from public.scored_games s
                     where s.player = me.id order by s.finished_at desc limit 20) x)
  )
  from me, totals t
$$;
