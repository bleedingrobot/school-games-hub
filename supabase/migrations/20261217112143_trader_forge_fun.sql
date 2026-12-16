-- Star Trader A.8 (docs/plans/trader-frontier/PLAN.md): star whales, the silly pack, and Forge visitors.
-- Counted in Game.feats (whales, silly, visitor_credits); trader_counts() reads them as trader_feat_<key>. Won once.

insert into public.achievement_measures (measure) values
  ('trader_feat_whales'), ('trader_feat_silly'), ('trader_feat_visitor_credits');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('trader-whale-watcher', 'trader', 'Whale watcher', '🐋', 'trader_feat_whales', 1, 41, 'Build a pod of star whales in your Star Forge system.', 1),
  ('trader-silly-builder', 'trader', 'Silly builder', '🥳', 'trader_feat_silly', 5, 42, 'Have all five silly pieces built at once in the Star Forge: Sunglasses sun, Pizza planet, Cheese moon, Rubber-duck belt and Party hat.', 2),
  ('trader-tourist-trap', 'trader', 'Tourist trap', '🔭', 'trader_feat_visitor_credits', 10000, 43, 'Earn 10,000 credits from tourists visiting your Star Forge system.', 2);
