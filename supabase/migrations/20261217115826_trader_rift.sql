-- Star Trader B.4 (docs/plans/trader-frontier/PLAN.md, Set B): the Rift (8 alien planets), Glim markets and alien goods,
-- the Universal translator, the Glim Elder, the Resistance base and refugee convoys, per pupil. Counted in Game.feats
-- (rift_planets: most seen, glim: 1 once a Glim joins, convoys and alien_goods_sold: running totals). Won once.

insert into public.achievement_measures (measure) values
  ('trader_feat_rift_planets'), ('trader_feat_glim'), ('trader_feat_convoys'), ('trader_feat_alien_goods_sold');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('trader-rift-explorer', 'trader', 'Rift explorer', '🌀', 'trader_feat_rift_planets', 8, 56, 'Visit all eight alien planets in the Rift in Star Trader.', 2),
  ('trader-glim-friend', 'trader', 'Glim friend', '🫧', 'trader_feat_glim', 1, 57, 'Help the Glim Elder at Glimmerholm until a Glim joins your crew in Star Trader.', 2),
  ('trader-alien-trader', 'trader', 'Alien trader', '🍮', 'trader_feat_alien_goods_sold', 25, 58, 'Sell 25 alien goods back in the galaxy in Star Trader.', 2),
  ('trader-convoy-guard', 'trader', 'Convoy guard', '🚐', 'trader_feat_convoys', 1, 59, 'Bring a refugee convoy home safely in Star Trader.', 1),
  ('trader-convoy-hero', 'trader', 'Convoy hero', '🦸', 'trader_feat_convoys', 10, 60, 'Bring ten refugee convoys home safely in Star Trader.', 3);
