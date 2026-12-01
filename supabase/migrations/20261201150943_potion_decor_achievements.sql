-- Potion Shop decorations and shop fronts (docs/POTION-DECOR-PLAN.md, D.3 and D.4): two new achievement measures and four
-- achievements. Decorations and shop fronts are bought with moonstones; spending never slows the shop (James, 1 Dec 2026).
-- The measures match countsOf in shared/potion/server.ts: decorations owned, and shop fronts bought (the free workshop
-- doesn't count). Older saves have neither list, so they count 0.

create or replace function public.potion_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with p as (select coalesce((select g.data -> 'shop' from public.potion_shops g where g.player = who), '{}'::jsonb) as s)
  select jsonb_build_object(
    'potion_kinds', coalesce(floor((p.s ->> 'kinds')::numeric)::int, 0),
    'potion_shops', coalesce(floor((p.s ->> 'shops')::numeric)::int, 0),
    'potion_best', least(coalesce(floor((p.s ->> 'best')::numeric), 0), 2000000000)::bigint,
    'potion_decor', case when jsonb_typeof(p.s -> 'decor') = 'array' then jsonb_array_length(p.s -> 'decor') else 0 end,
    'potion_fronts', case when jsonb_typeof(p.s -> 'fronts') = 'array' then jsonb_array_length(p.s -> 'fronts') else 0 end)
  from p
$$;

insert into public.achievement_measures (measure) values ('potion_decor'), ('potion_fronts');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('potion-home-sweet', 'potion', 'Home Sweet Shop', '🏡', 'potion_decor', 5, 8, 'Put 5 decorations in your potion shop.', 2),
  ('potion-grand-workshop', 'potion', 'Grand Workshop', '✨', 'potion_decor', 16, 9, 'Own every decoration in Potion Shop.', 3),
  ('potion-on-the-move', 'potion', 'On the Move', '🧳', 'potion_fronts', 1, 10, 'Buy your first new shop front in Potion Shop.', 2),
  ('potion-among-stars', 'potion', 'Shop Among the Stars', '🌌', 'potion_fronts', 7, 11, 'Buy every shop front in Potion Shop.', 3);
