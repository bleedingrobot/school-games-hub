-- Star Trader B.5 part 2 (docs/plans/trader-frontier/PLAN.md, Set B): the Alien Forge pack (Hive planet, Glim moon,
-- Crystal spires, Sun defence grid, Captured mothership) and Defend your Forge (alien raids on a built system), per pupil.
-- Counted in Game.feats (alien_forge: most pack pieces built; raids_beaten: running total). Won once.

insert into public.achievement_measures (measure) values
  ('trader_feat_alien_forge'), ('trader_feat_raids_beaten');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('trader-alien-architect', 'trader', 'Alien architect', '👾', 'trader_feat_alien_forge', 5, 65, 'Build all five pieces of the Alien Forge pack in your Star Trader solar system.', 3),
  ('trader-forge-defender', 'trader', 'Forge defender', '🌟', 'trader_feat_raids_beaten', 1, 66, 'Beat off an alien raid on your own solar system in Star Trader.', 1),
  ('trader-home-guard', 'trader', 'Home guard', '🛡️', 'trader_feat_raids_beaten', 10, 67, 'Beat off ten alien raids on your own solar system in Star Trader.', 3);
