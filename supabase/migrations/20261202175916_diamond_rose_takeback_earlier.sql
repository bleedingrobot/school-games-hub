-- Diamond Drop: take the Fablet Rose back from three pupils who used the Leave reroll before 2 Dec 2026 (James chose
-- them on a card in the project thread, 2 Dec 2026). Same as 20261202174730: the rose page, the picture and the Finder
-- achievement go, and a one-time Gem Book note says how many times they reset (all their quick Leaves so far).
-- live-ok: destructive
create temp table rose_takeback on commit drop as
select * from (values
  ('e5a9c240-1a5e-4d35-b72a-b8fe7a27c8dc'::uuid, 192),
  ('0888e30b-258d-480e-8474-b6da7f6693b9'::uuid, 63),
  ('6c649e5c-02e4-44a1-91c2-61e3faf9034d'::uuid, 31)
) as t(player, resets);

update public.diamond_players d
set state = jsonb_set(d.state #- '{lifetime,rare,phoenixGem}', '{note}', jsonb_build_object('kind', 'roseRemoved', 'resets', r.resets)),
  version = d.version + 1,
  updated_at = now()
from rose_takeback r
where r.player = d.player;

delete from public.trophies where trophy = 'diamond-phoenix' and player in (select player from rose_takeback);
delete from public.achievements where achievement = 'diamond-phoenix' and player in (select player from rose_takeback);
