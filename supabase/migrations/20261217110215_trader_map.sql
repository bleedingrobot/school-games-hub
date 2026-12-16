-- Star Trader A.5 (docs/plans/trader-frontier/PLAN.md): wormholes, nebula fog and the Pirate cove. Counted in Game.feats
-- (wormholes, nebula_planets, cove_trades); trader_counts() reads them as trader_feat_<key>. Won once.

insert into public.achievement_measures (measure) values
  ('trader_feat_wormholes'), ('trader_feat_nebula_planets'), ('trader_feat_cove_trades');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('trader-wormhole-10', 'trader', 'Wormhole hopper', '🌀', 'trader_feat_wormholes', 10, 31, 'Go through ten wormholes in Star Trader.', 2),
  ('trader-fog-explorer', 'trader', 'Fog explorer', '🌫️', 'trader_feat_nebula_planets', 3, 32, 'Land on three planets hidden in Star Trader''s nebulas.', 2),
  ('trader-cove-20', 'trader', 'Cove regular', '🏴‍☠️', 'trader_feat_cove_trades', 20, 33, 'Make twenty trades at the secret Pirate cove in Star Trader.', 2);
