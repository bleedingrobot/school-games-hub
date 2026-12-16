-- Star Trader A.4 (docs/plans/trader-frontier/PLAN.md): Queen Cutlass and the Space Kraken. Counted in Game.feats
-- (cutlass, kraken); trader_counts() reads them as trader_feat_<key>. Won once.

insert into public.achievement_measures (measure) values
  ('trader_feat_cutlass'), ('trader_feat_kraken');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('trader-cutlass', 'trader', 'Cutlass beaten', '👑', 'trader_feat_cutlass', 1, 28, 'Beat Queen Cutlass, Rust-Beard''s big sister, in Star Trader.', 3),
  ('trader-kraken-1', 'trader', 'Kraken tamer', '🦑', 'trader_feat_kraken', 1, 29, 'Pry every tentacle off the Space Kraken in Star Trader.', 2),
  ('trader-kraken-5', 'trader', 'Kraken master', '🐙', 'trader_feat_kraken', 5, 30, 'Tame the Space Kraken five times in Star Trader.', 3);

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('trader-queen-cutlass', 'trader', 'Queen Cutlass', 'Beat Queen Cutlass in Star Trader.', 'trophy', 'once', null, 284),
  ('trader-kraken-tamer', 'trader', 'Kraken Tamer', 'Tame the Space Kraken five times in Star Trader.', 'trophy', 'once', null, 285);

insert into public.trader_feat_rules (trophy, feat, goal) values
  ('trader-queen-cutlass', 'cutlass', 1),
  ('trader-kraken-tamer', 'kraken', 5);
