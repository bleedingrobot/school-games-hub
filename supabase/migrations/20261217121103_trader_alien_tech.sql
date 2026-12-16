-- Star Trader B.5 part 1 (docs/plans/trader-frontier/PLAN.md, Set B): alien parts and alien tech (Plasma cannon, Phase
-- shield, Warp jump), the Sonic cannon and crystal walkers, the captured alien ship (Glim Skimmer) and the alien codex,
-- per pupil. Counted in Game.feats (alien_tech, codex: most; crystals: running total; alien_ship: 1). Won once.

insert into public.achievement_measures (measure) values
  ('trader_feat_alien_tech'), ('trader_feat_crystals'), ('trader_feat_codex'), ('trader_feat_alien_ship');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('trader-alien-engineer', 'trader', 'Alien engineer', '🔧', 'trader_feat_alien_tech', 1, 61, 'Build your first piece of alien tech at the Resistance base in Star Trader.', 2),
  ('trader-alien-tech-master', 'trader', 'Alien tech master', '☄️', 'trader_feat_alien_tech', 3, 62, 'Build all three pieces of alien tech (Plasma cannon, Phase shield, Warp jump) in Star Trader.', 3),
  ('trader-crystal-breaker', 'trader', 'Crystal breaker', '💎', 'trader_feat_crystals', 1, 63, 'Shatter a crystal walker with the Sonic cannon in Star Trader.', 2),
  ('trader-codex-keeper', 'trader', 'Codex keeper', '📖', 'trader_feat_codex', 8, 64, 'Fill all eight pages of the alien codex in Star Trader.', 3);

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('trader-xenologist', 'trader', 'Xenologist', 'Meet every kind of alien and fill the alien codex in Star Trader.', 'trophy', 'once', null, 290),
  ('trader-alien-ace', 'trader', 'Alien Ace', 'Have the Resistance rebuild a captured Hive ship for you in Star Trader.', 'trophy', 'once', null, 291);

insert into public.trader_feat_rules (trophy, feat, goal) values
  ('trader-xenologist', 'codex', 8),
  ('trader-alien-ace', 'alien_ship', 1);
