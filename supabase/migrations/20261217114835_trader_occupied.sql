-- Star Trader B.3 (docs/plans/trader-frontier/PLAN.md, Set B): occupied planets, Hive shield panels, war prices and
-- defence grids, per pupil. Counted in Game.feats (freed, grids: most at once). Won once.

insert into public.achievement_measures (measure) values
  ('trader_feat_freed'), ('trader_feat_grids');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('trader-planet-freed', 'trader', 'Planet freed', '🎉', 'trader_feat_freed', 1, 54, 'Break all four Hive shield panels over an occupied planet in Star Trader and set it free.', 2),
  ('trader-grid-builder', 'trader', 'Grid builder', '🛡️', 'trader_feat_grids', 3, 55, 'Guard three freed planets with your defence grids in Star Trader.', 2);

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('trader-liberator', 'trader', 'Liberator', 'Free all six planets the Hive took in Star Trader (all free at once).', 'trophy', 'once', null, 289);

insert into public.trader_feat_rules (trophy, feat, goal) values
  ('trader-liberator', 'freed', 6);
