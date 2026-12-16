-- Star Trader A.7 (docs/plans/trader-frontier/PLAN.md): weekly galaxy events, a star going nova, a planet under siege.
-- Counted in Game.feats (nova_runs, sieges); trader_counts() reads them as trader_feat_<key>. Won once.

insert into public.achievement_measures (measure) values
  ('trader_feat_nova_runs'), ('trader_feat_sieges');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('trader-nova-rescuer', 'trader', 'Nova rescuer', '☄️', 'trader_feat_nova_runs', 10, 39, 'Sell Medicine, Food or Water to a Star Trader planet whose star is going nova, ten times.', 2),
  ('trader-siege-breaker', 'trader', 'Siege breaker', '🏰', 'trader_feat_sieges', 3, 40, 'Break three sieges in Star Trader.', 2);
