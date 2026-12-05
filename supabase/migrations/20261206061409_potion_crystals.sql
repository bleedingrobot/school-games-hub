-- Potion Shop Crystals (James, 6 Dec 2026 NZ): from shop 10, a kind's Crystals (0 to 5, kept through new shops) make it
-- 2^n times as much. potion_speed() must match speed() in shared/potion/engine.ts, so the coins-a-second board agrees.
create or replace function public.potion_speed(shop jsonb)
returns numeric
language sql
immutable
set search_path = ''
as $$
  select coalesce(sum(r.rate * o.n
           * power(2::numeric, (select count(*) from unnest(array[25, 50, 75, 100, 125, 150, 175, 200]) m where o.n >= m))
           * power(x.times, o.rec)
           * power(2::numeric, o.cry)), 0)
         * (1 + 0.1 * greatest(coalesce((shop ->> 'stones')::numeric, 0), 0))
  from unnest(array[0.3, 3, 24, 160, 1100, 8000, 55000, 400000, 3000000, 20000000]::numeric[]) with ordinality r(rate, i)
  join unnest(array[8, 6, 5, 4, 3, 2, 2, 2, 2, 2]::numeric[]) with ordinality x(times, i) on x.i = r.i
  join lateral (
    select least(greatest(coalesce((shop -> 'owned' ->> (r.i::integer - 1))::numeric, 0), 0), 500) as n,
           case when jsonb_typeof(shop -> 'recipes') = 'array'
             then least(greatest(coalesce(floor((shop -> 'recipes' ->> (r.i::integer - 1))::numeric), 0), 0), 5) else 0 end as rec,
           case when jsonb_typeof(shop -> 'crystals') = 'array'
             then least(greatest(coalesce(floor((shop -> 'crystals' ->> (r.i::integer - 1))::numeric), 0), 0), 5) else 0 end as cry
  ) o on true
  where jsonb_typeof(shop -> 'owned') = 'array';
$$;
revoke execute on function public.potion_speed(jsonb) from public, anon, authenticated;
