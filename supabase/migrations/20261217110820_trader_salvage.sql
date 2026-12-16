-- Star Trader A.6 (docs/plans/trader-frontier/PLAN.md): derelict wrecks, asteroid mining, tractor beam, cloaking device and
-- 24 alien relics. Counted in Game.feats (wrecks_searched, mined, relics, cloaks); trader_counts() reads them as
-- trader_feat_<key>. Won once.

insert into public.achievement_measures (measure) values
  ('trader_feat_wrecks_searched'), ('trader_feat_mined'), ('trader_feat_relics'), ('trader_feat_cloaks');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('trader-salvager', 'trader', 'Salvager', '🛸', 'trader_feat_wrecks_searched', 10, 34, 'Search ten rooms in derelict wrecks in Star Trader.', 1),
  ('trader-miner', 'trader', 'Miner', '⛏️', 'trader_feat_mined', 25, 35, 'Drill deeper twenty-five times in Star Trader asteroid mines.', 2),
  ('trader-relics-6', 'trader', 'Relic finder', '🗿', 'trader_feat_relics', 6, 36, 'Find six alien relics in Star Trader.', 1),
  ('trader-relics-12', 'trader', 'Relic collector', '🏺', 'trader_feat_relics', 12, 37, 'Find twelve alien relics in Star Trader.', 2),
  ('trader-relics-24', 'trader', 'Every relic', '📜', 'trader_feat_relics', 24, 38, 'Find all twenty-four alien relics in Star Trader.', 3);

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('trader-relic-hunter', 'trader', 'Relic Hunter', 'Find all twenty-four Star Trader alien relics.', 'trophy', 'once', null, 286);

insert into public.trader_feat_rules (trophy, feat, goal) values
  ('trader-relic-hunter', 'relics', 24);
