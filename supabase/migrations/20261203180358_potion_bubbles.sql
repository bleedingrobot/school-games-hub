-- Potion Shop rare bubbles and the Bubble Book (docs/plans/potion-bubbles/PLAN.md, James 3 Dec 2026). The bubbles live in
-- the shop save (shop.found: how many of each, RARE_BUBBLES order), so this only adds an achievement measure and three
-- achievements. potion_book matches countsOf in shared/potion/server.ts: how many different rare bubbles were found.
-- Older saves have no list, so they count 0.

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
    'potion_fronts', case when jsonb_typeof(p.s -> 'fronts') = 'array' then jsonb_array_length(p.s -> 'fronts') else 0 end,
    'potion_book', case when jsonb_typeof(p.s -> 'found') = 'array'
      then (select count(*)::int from jsonb_array_elements(p.s -> 'found') as f(v) where jsonb_typeof(f.v) = 'number' and (f.v #>> '{}')::numeric > 0)
      else 0 end)
  from p
$$;

insert into public.achievement_measures (measure) values ('potion_book');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('potion-bubble-spotter', 'potion', 'Bubble Spotter', '🫧', 'potion_book', 1, 12, 'Pop your first rare bubble in Potion Shop.', 1),
  ('potion-bubble-collector', 'potion', 'Bubble Collector', '📖', 'potion_book', 8, 13, 'Find 8 different rare bubbles for your Bubble Book.', 2),
  ('potion-bubble-book', 'potion', 'Complete Bubble Book', '🌟', 'potion_book', 17, 14, 'Fill every page of the Bubble Book, even the Wish bubble.', 3);
