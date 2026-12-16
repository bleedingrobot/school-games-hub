-- Star Trader B.6 (docs/plans/trader-frontier/PLAN.md, Set B): the Hive homeworld, the Hive Queen's four-phase fight and
-- the ending (Peace or Victory), per pupil. Counted in Game.feats (queen, peace, victory: 1 once done). Won once.
-- The invasion medal set is the three achievements; the Galaxy Defender title shows in the game itself.

insert into public.achievement_measures (measure) values
  ('trader_feat_queen'), ('trader_feat_peace'), ('trader_feat_victory');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('trader-queen-beaten', 'trader', 'Galaxy Defender', '👑', 'trader_feat_queen', 1, 68, 'Beat the Hive Queen on her homeworld beyond The Far Gate in Star Trader.', 3),
  ('trader-peacemaker', 'trader', 'Peacemaker', '🕊️', 'trader_feat_peace', 1, 69, 'End the alien invasion with Peace in Star Trader.', 2),
  ('trader-victor', 'trader', 'Victor', '🏆', 'trader_feat_victory', 1, 70, 'End the alien invasion with Victory in Star Trader.', 2);

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('trader-defender-of-the-galaxy', 'trader', 'Defender of the Galaxy', 'Beat the Hive Queen and end the alien invasion in Star Trader.', 'trophy', 'once', null, 292);

insert into public.trader_feat_rules (trophy, feat, goal) values
  ('trader-defender-of-the-galaxy', 'queen', 1);
