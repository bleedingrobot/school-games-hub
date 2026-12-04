-- Potion Shop late game (docs/plans/potion-late-game/PLAN.md, James 5 Dec 2026 NZ): two new maker kinds (Moon brewery,
-- Galaxy cauldron), doublings at 75, 125 and 175 owned too, and more Quick brew ranks. The shop lives in the save, so the
-- database only needs:
--   1. potion_speed(shop) (the Game boards' coins-a-second) to match engine.ts's speed() again: the new kinds, the new
--      milestones, and Recipes (left out since they came in, PR #1126). Rates, milestones and Recipe sizes are copied from
--      shared/potion/config.ts (MAKERS, MILESTONES, RECIPE_X): a change there must change them here too.
--   2. an achievement for growing the 10th kind.

create or replace function public.potion_speed(shop jsonb)
returns numeric
language sql
immutable
set search_path = ''
as $$
  select coalesce(sum(r.rate * o.n
           * power(2::numeric, (select count(*) from unnest(array[25, 50, 75, 100, 125, 150, 175, 200]) m where o.n >= m))
           * power(x.times, o.rec)), 0)
         * (1 + 0.1 * greatest(coalesce((shop ->> 'stones')::numeric, 0), 0))
  from unnest(array[0.3, 3, 24, 160, 1100, 8000, 55000, 400000, 3000000, 20000000]::numeric[]) with ordinality r(rate, i)
  join unnest(array[8, 6, 5, 4, 3, 2, 2, 2, 2, 2]::numeric[]) with ordinality x(times, i) on x.i = r.i
  join lateral (
    select least(greatest(coalesce((shop -> 'owned' ->> (r.i::integer - 1))::numeric, 0), 0), 500) as n,
           case when jsonb_typeof(shop -> 'recipes') = 'array'
             then least(greatest(coalesce(floor((shop -> 'recipes' ->> (r.i::integer - 1))::numeric), 0), 0), 5) else 0 end as rec
  ) o on true
  where jsonb_typeof(shop -> 'owned') = 'array';
$$;
revoke execute on function public.potion_speed(jsonb) from public, anon, authenticated;

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('potion-galaxy', 'potion', 'Star Stirrer', '🌠', 'potion_kinds', 10, 15, 'Build a galaxy cauldron in Potion Shop.', 3)
on conflict (id) do nothing;
