-- Star Trader A.3 (docs/plans/trader-frontier/PLAN.md): new pirates (Minefield Mo's mine-layers, the Phantom, pirate
-- armadas) and Star navy patrols. Counted in Game.feats; read by trader_counts() as trader_feat_<key>. Won once.

insert into public.achievement_measures (measure) values
  ('trader_feat_minefields'), ('trader_feat_phantoms'), ('trader_feat_armadas'), ('trader_feat_patrols_escaped');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('trader-minefield-1', 'trader', 'Mine sweeper', '💣', 'trader_feat_minefields', 1, 20, 'Beat a mine-laying pirate in Star Trader.', 1),
  ('trader-minefield-10', 'trader', 'Mine master', '🧨', 'trader_feat_minefields', 10, 21, 'Beat ten mine-laying pirates in Star Trader.', 2),
  ('trader-phantom-1', 'trader', 'Ghost buster', '👻', 'trader_feat_phantoms', 1, 22, 'Beat a phantom ship in Star Trader.', 1),
  ('trader-phantom-10', 'trader', 'Phantom hunter', '🔦', 'trader_feat_phantoms', 10, 23, 'Beat ten phantom ships in Star Trader.', 2),
  ('trader-armada-1', 'trader', 'Armada beaten', '⚓', 'trader_feat_armadas', 1, 24, 'Beat a pirate armada (three ships in a row) in Star Trader.', 1),
  ('trader-armada-10', 'trader', 'Ten armadas', '🏴‍☠️', 'trader_feat_armadas', 10, 25, 'Beat ten pirate armadas in Star Trader.', 3),
  ('trader-patrol-1', 'trader', 'Outrun the navy', '🚓', 'trader_feat_patrols_escaped', 1, 26, 'Outrun a Star navy patrol in Star Trader.', 1),
  ('trader-patrol-10', 'trader', 'Too fast to catch', '💨', 'trader_feat_patrols_escaped', 10, 27, 'Outrun ten Star navy patrols in Star Trader.', 2);

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('trader-armada-breaker', 'trader', 'Armada Breaker', 'Beat ten Star Trader pirate armadas.', 'trophy', 'once', null, 283);

insert into public.trader_feat_rules (trophy, feat, goal) values
  ('trader-armada-breaker', 'armadas', 10);
