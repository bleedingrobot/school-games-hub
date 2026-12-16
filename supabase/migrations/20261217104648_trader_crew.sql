-- Star Trader A.2 (docs/plans/trader-frontier/PLAN.md): captain ranks, crew and ship pets. The game counts them in
-- Game.feats (rank 1-10, crew_full, pets); trader_counts() already reads every feat as trader_feat_<key>, and
-- trader_feat_trophies() awards from trader_feat_rules. Won once, kept for good (Star Trader has no season).

insert into public.achievement_measures (measure) values
  ('trader_feat_rank'), ('trader_feat_crew_full'), ('trader_feat_pets');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('trader-lieutenant', 'trader', 'Lieutenant', '🎖️', 'trader_feat_rank', 4, 14, 'Reach the rank of Lieutenant in Star Trader.', 1),
  ('trader-commander', 'trader', 'Commander', '⭐', 'trader_feat_rank', 6, 15, 'Reach the rank of Commander in Star Trader.', 2),
  ('trader-admiral', 'trader', 'Admiral', '👑', 'trader_feat_rank', 9, 16, 'Reach the rank of Admiral in Star Trader.', 3),
  ('trader-full-crew', 'trader', 'Full crew', '👩‍🚀', 'trader_feat_crew_full', 3, 17, 'Have three crew on your Star Trader ship at once.', 1),
  ('trader-pets-4', 'trader', 'Pet pals', '🐾', 'trader_feat_pets', 4, 18, 'Find four ship pets in Star Trader.', 2),
  ('trader-pets-8', 'trader', 'Every pet', '🐉', 'trader_feat_pets', 8, 19, 'Find all eight ship pets in Star Trader.', 3);

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('trader-admiral-stars', 'trader', 'Admiral of the Stars', 'Reach the top Star Trader rank: Admiral of the Stars.', 'trophy', 'once', null, 281),
  ('trader-pet-collector', 'trader', 'Pet Collector', 'Find all eight Star Trader ship pets.', 'trophy', 'once', null, 282);

insert into public.trader_feat_rules (trophy, feat, goal) values
  ('trader-admiral-stars', 'rank', 10),
  ('trader-pet-collector', 'pets', 8);
