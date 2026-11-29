-- "Reset my turns in every game" covers the newer games, and every future one (James, 29 Nov 2026).
-- teacher_reset_my_turns (20261123000300) had a fixed list, so Potion Shop, Circuit Racer, Mine Runner and later games
-- were left out. Now:
--
-- 1. Bonus Turns Days for every game. bonus_turns.game takes any game id (the quest rewards still only give the games
--    quest_turns_game names), and the reset gives the teacher a Bonus Turns Day for today in every hub_games game as well
--    as the older games that aren't in hub_games. A game that reads its turns through settings_of (isUnlimitedFor or
--    unlimited_today, as the game guide asks) is unlimited for the teacher until NZ midnight, with no change to it.
-- 2. A hook for games that keep a "done today" count in their save: hub_games.turns_reset_fn, fn(who uuid) returns text
--    (the game's name if it reset something, else null). Potion Shop is the first: today's right answers go back to 0.
-- 3. Mine Runner's 20 runs a day (record_mine_run) now lets an Unlimited day or Bonus Turns Day through, like every other
--    game with a daily limit. It is re-created from its only body (20261021000100_mine.sql) with that one change.

-- ---------------------------------------------------------------------------
-- 1. Any game id in bonus_turns
-- ---------------------------------------------------------------------------

alter table public.bonus_turns drop constraint bonus_turns_game_check;
alter table public.bonus_turns add constraint bonus_turns_game_check check (game ~ '^[a-z0-9][a-z0-9-]{0,39}$');

-- ---------------------------------------------------------------------------
-- 2. The reset hook, and Potion Shop's
-- ---------------------------------------------------------------------------

alter table public.hub_games add column turns_reset_fn regprocedure;
comment on column public.hub_games.turns_reset_fn is
  'fn(who uuid) returns text: gives back today''s turns kept in the game''s own save (teacher''s Reset my turns). Returns the game''s name, or null if nothing was reset.';

create function public.potion_reset_turns(who uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.potion_shops p
  set data = p.data || '{"rightToday": 0}'::jsonb, version = p.version + 1, updated_at = now()
  where p.player = who;
  return case when found then 'Potion Shop' end;
end;
$$;
revoke all on function public.potion_reset_turns(uuid) from public, anon, authenticated;

update public.hub_games set turns_reset_fn = 'public.potion_reset_turns(uuid)'::regprocedure where id = 'potion';

-- ---------------------------------------------------------------------------
-- 3. The reset
-- ---------------------------------------------------------------------------

-- As 20261123000300, plus the hook games and a Bonus Turns Day in every game.
create or replace function public.teacher_reset_my_turns()
returns text[]
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  s public.app_settings;
  today_date date := (now() at time zone 'Pacific/Auckland')::date;
  done text[] := '{}';
  game record;
  reset_name text;
begin
  if me is null or not public.is_teacher() then
    raise exception 'Only teachers can reset their turns.' using errcode = '42501';
  end if;
  select * into s from public.settings_of(me);

  -- Clan Quest
  update public.clans c
  set fights_left = greatest(c.fights_left, public.clan_fights_per_day(me)), wakes_today = 0, version = c.version + 1
  where c.player = me;
  if found then done := done || 'Clan Quest'::text; end if;

  -- Dragon Maths
  update public.lord_heroes h
  set hero = h.hero || jsonb_build_object(
        'forestLeft', greatest(coalesce((h.hero ->> 'forestLeft')::integer, 0), coalesce(s.lord_forest_per_day, 10)),
        'arenaLeft', 3, 'skillLeft', 3, 'masterTried', false, 'hp', coalesce(h.hero -> 'maxHp', h.hero -> 'hp')),
      version = h.version + 1
  where h.player = me and h.hero is not null;
  if found then done := done || 'Dragon Maths'::text; end if;

  -- Star Trader
  update public.trader_games g
  set game = jsonb_set(g.game, '{t,jumpsLeft}',
        to_jsonb(greatest(coalesce((g.game -> 't' ->> 'jumpsLeft')::integer, 0), coalesce(s.trader_jumps, 10)))),
      version = g.version + 1
  where g.player = me and g.game -> 't' is not null;
  if found then done := done || 'Star Trader'::text; end if;

  -- Sky Isles
  update public.isles_islands i
  set island = i.island || jsonb_build_object(
        'turnsLeft', greatest(coalesce((i.island ->> 'turnsLeft')::integer, 0), 6),
        'racesToday', 0, 'winsToday', 0, 'challengedToday', 0, 'racedWith', '[]'::jsonb),
      version = i.version + 1
  where i.player = me and i.island is not null;
  if found then done := done || 'Sky Isles'::text; end if;

  -- Diamond Drop: today's new level opens again.
  update public.diamond_players d
  set state = d.state || '{"newLevelDate": null}'::jsonb, version = d.version + 1
  where d.player = me;
  if found then done := done || 'Diamond Drop'::text; end if;

  -- Toon Flap: today's new level opens again (wins and Sky Dashes get the bonus day below).
  update public.toonflap_progress t
  set progress = t.progress || '{"openedDay": null}'::jsonb, version = t.version + 1
  where t.player = me;

  -- Games with their own reset (hub_games.turns_reset_fn).
  for game in select h.turns_reset_fn from public.hub_games h where h.turns_reset_fn is not null order by h.id loop
    execute format('select %s($1)', game.turns_reset_fn::regproc) using me into reset_name;
    if reset_name is not null then done := done || reset_name; end if;
  end loop;

  -- A Bonus Turns Day for today in every game: the older games by their Unlimited-today ids, and every hub_games game.
  insert into public.bonus_turns (player, game, day)
  select me, g, today_date
  from (select unnest(array['dragon-maths', 'clan-quest', 'monsters', 'diamond', 'trader', 'isles']) as g
        union select h.id from public.hub_games h) games
  on conflict do nothing;
  done := done || array['Maths Monsters', 'Toon Flap', 'Goblin Storm', 'Marble Rush', 'Circuit Racer', 'Mine Runner', 'Smash Quest'];

  return done;
end;
$$;

revoke all on function public.teacher_reset_my_turns() from public, anon;
grant execute on function public.teacher_reset_my_turns() to authenticated;

-- ---------------------------------------------------------------------------
-- 4. Mine Runner: an Unlimited day lets runs past the daily limit through
-- ---------------------------------------------------------------------------

-- As 20261021000100, but past `daily_limit` runs the pupil is only stopped when the game isn't unlimited for them today.
create or replace function public.record_mine_run(
  player uuid,
  seed text,
  level text,
  mode text,
  maths boolean,
  steps integer,
  grants integer,
  wrong integer,
  inputs text,
  daily_limit integer,
  medal text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  old_steps integer;
  is_first boolean;
begin
  perform public.gem_keep_check_player(player);
  if (select count(*) from public.mine_runs r
      where r.player = record_mine_run.player and r.created_at > now() - interval '1 day') >= daily_limit
     and not public.unlimited_today(record_mine_run.player, 'mine') then
    raise exception 'That''s a lot of mining today! Have a break and come back tomorrow.' using errcode = '54000';
  end if;
  -- Recorded inputs older than a week are not needed any more (the best run's copy is in mine_bests).
  update public.mine_runs r set inputs = null where r.inputs is not null and r.created_at < now() - interval '7 days';
  insert into public.mine_runs (player, level, mode, maths, seed, steps, grants, wrong, medal, inputs)
  values (player, level, mode, maths, seed, steps, grants, wrong, medal, inputs)
  on conflict on constraint mine_runs_seed_key do nothing;
  if not found then
    return 'duplicate';
  end if;
  select b.steps into old_steps from public.mine_bests b
  where b.player = record_mine_run.player and b.level = record_mine_run.level and b.maths = record_mine_run.maths;
  if old_steps is not null and old_steps <= steps then
    return 'saved';
  end if;
  is_first := not exists (select 1 from public.mine_bests b where b.player = record_mine_run.player and b.level = record_mine_run.level);
  insert into public.mine_bests as b (player, level, maths, mode, steps, medal, inputs)
  values (player, level, maths, mode, steps, medal, inputs)
  on conflict on constraint mine_bests_pkey do update set
    mode = excluded.mode, steps = excluded.steps, medal = excluded.medal, inputs = excluded.inputs, achieved_at = now();
  return case when is_first then 'first' else 'best' end;
end;
$$;
