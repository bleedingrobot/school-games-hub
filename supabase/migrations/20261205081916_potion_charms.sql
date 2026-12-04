-- Potion Shop Bubble charms (docs/plans/potion-bubbles/CHARMS.md, James's pick B, 5 Dec 2026 NZ). The charms come from the
-- Bubble Book counts in the save (shop.found, shop.shiny), so the database only needs potion_speed(shop) (the Game boards'
-- coins a second) to match engine.ts's speed() again: × (1 + the shop charms) for every kind, and × (1 + the galaxy
-- charm) for Moon breweries and Galaxy cauldrons. The charm sizes are copied from CHARMS in shared/potion/config.ts
-- (a change there must change them here too). A find counts once, a shiny one SHINY_FINDS = 3 times.

create or replace function public.potion_speed(shop jsonb)
returns numeric
language sql
immutable
set search_path = ''
as $$
  with finds as (
    select c.tier, c.kind, c.each,
           coalesce(floor(case when jsonb_typeof(shop -> 'found') = 'array' then (shop -> 'found' ->> (c.tier::integer - 1))::numeric end), 0)
           + 2 * coalesce(floor(case when jsonb_typeof(shop -> 'shiny') = 'array' then (shop -> 'shiny' ->> (c.tier::integer - 1))::numeric end), 0) as n
    from unnest(array['shop', 'shop', 'shop', 'shop', 'shop', 'shop', 'crazy', 'shop', 'shop', 'lucky', 'rush', 'rare', 'wizard', 'newMakers', 'magic', 'shop', 'shop'],
                array[0.002, 0.005, 0.01, 0.02, 0.03, 0.03, 0.05, 0.1, 0.1, 0.05, 3, 0.05, 0.25, 0.25, 60, 0.5, 1]::numeric[])
         with ordinality c(kind, each, tier)
  ), charm as (
    select 1 + coalesce(sum(each * greatest(n, 0)) filter (where kind = 'shop'), 0) as shop_x,
           1 + coalesce(sum(each * greatest(n, 0)) filter (where kind = 'newMakers'), 0) as new_x
    from finds
  )
  select coalesce(sum(r.rate * o.n
           * power(2::numeric, (select count(*) from unnest(array[25, 50, 75, 100, 125, 150, 175, 200]) m where o.n >= m))
           * power(x.times, o.rec)
           * case when r.i in (9, 10) then (select new_x from charm) else 1 end), 0)
         * (1 + 0.1 * greatest(coalesce((shop ->> 'stones')::numeric, 0), 0))
         * (select shop_x from charm)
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
