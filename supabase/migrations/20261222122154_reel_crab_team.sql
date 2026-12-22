-- Reel Bay's crab team and beat races (docs/plans/reel-crab-team/PLAN.md). Everything is kept in reel_saves.progress (team, races),
-- so there is no new table and nothing is taken away. Adds five achievements, the Golden Claw trophy and two best-score boards.

-- The newest body (20261218154655_reel_expansion.sql) with the five crab counts added at the end.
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
    'reel_sets', coalesce((select case when jsonb_typeof(s.p -> 'sets') = 'array' then jsonb_array_length(s.p -> 'sets') else 0 end from s), 0),
    'reel_race_wins', coalesce((select (s.p -> 'races' ->> 'wins')::int from s), 0),
    'reel_race_streak', coalesce((select (s.p -> 'team' ->> 'streak')::int from s), 0),
    'reel_race_coach', coalesce((select (s.p -> 'team' ->> 'coach')::int from s), 0),
    'reel_race_hats', coalesce((select case when jsonb_typeof(s.p -> 'team' -> 'hats') = 'array' then jsonb_array_length(s.p -> 'team' -> 'hats') else 0 end from s), 0),
    'reel_race_cups', coalesce((select count(*) from s, jsonb_array_elements(case when jsonb_typeof(s.p -> 'team' -> 'stars') = 'array' then s.p -> 'team' -> 'stars' else '[]'::jsonb end) c(v) where c.v = '3'::jsonb), 0))
$$;
revoke execute on function public.reel_counts(uuid) from public, anon, authenticated;

insert into public.achievement_measures (measure)
values ('reel_race_wins'), ('reel_race_streak'), ('reel_race_coach'), ('reel_race_hats'), ('reel_race_cups');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('reel-race-first', 'reel', 'Quick Claws', '🏁', 'reel_race_wins', 1, 24, 'Win a crab race in Reel Bay.', 1),
  ('reel-race-beat', 'reel', 'In the Groove', '🥁', 'reel_race_streak', 25, 25, 'Hit 25 beats in a row in a crab race.', 2),
  ('reel-race-coach', 'reel', 'Crab Coach', '💪', 'reel_race_coach', 8, 26, 'Train one crab up to 8 skill levels.', 2),
  ('reel-race-hats', 'reel', 'Hat Collector', '🎩', 'reel_race_hats', 6, 27, 'Own 6 hats for your crabs.', 2),
  ('reel-race-cups', 'reel', 'Cup Champion', '🏆', 'reel_race_cups', 5, 28, 'Win all five crab race cups.', 3);

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('reel-golden-claw', 'reel', 'The Golden Claw', 'Win the Golden Claw cup in Reel Bay''s crab races.', 'trophy', 'once', null, 661);

-- Its own watcher, so the fishing trophies' one stays as it is. A failure never stops a save.
create function public.reel_claw_trophy()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (new.progress -> 'team' -> 'stars' -> 4) = '3'::jsonb
     and (tg_op = 'INSERT' or (old.progress -> 'team' -> 'stars' -> 4) is distinct from '3'::jsonb) then
    perform public.award_trophy(new.player, 'reel-golden-claw', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'the Golden Claw trophy failed (%)', sqlstate;
  return null;
end;
$$;
revoke execute on function public.reel_claw_trophy() from public, anon, authenticated;
create trigger reel_claw_trophy after insert or update of progress on public.reel_saves
  for each row execute function public.reel_claw_trophy();

insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('reel', 'race-streak', 5, 'Crab race beats', '🥁', 'in a row', 1, 0, false, 'reel_saves', 'progress', array['team', 'streak'], 'max', 1, 1000,
   'The most beats hit in a row in one crab race.'),
  ('reel', 'race-wins', 6, 'Crab races won', '🦀', 'wins', 1, 0, false, 'reel_saves', 'progress', array['races', 'wins'], 'max', 1, 1000000,
   'All the crab races you have won.');
