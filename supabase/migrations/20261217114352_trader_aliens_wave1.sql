-- Star Trader B.2 (docs/plans/trader-frontier/PLAN.md, Set B): aliens, wave one, per pupil. Zorblet drone swarms,
-- Abductor saucers, Watcher probes (and the Hive mothership a probe calls), Mimics. Counted in Game.feats. Won once.

insert into public.achievement_measures (measure) values
  ('trader_feat_drones_zapped'), ('trader_feat_pods_saved'), ('trader_feat_probes_destroyed'), ('trader_feat_mimics_spotted'), ('trader_feat_motherships');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('trader-drone-zapper', 'trader', 'Drone zapper', '👾', 'trader_feat_drones_zapped', 50, 48, 'Zap 50 Zorblet drones in Star Trader.', 2),
  ('trader-drone-storm', 'trader', 'Drone storm', '⚡', 'trader_feat_drones_zapped', 500, 49, 'Zap 500 Zorblet drones in Star Trader.', 3),
  ('trader-pod-keeper', 'trader', 'Pod keeper', '🛸', 'trader_feat_pods_saved', 5, 50, 'Break free of an Abductor saucer''s tractor beam five times in Star Trader.', 2),
  ('trader-probe-popper', 'trader', 'Probe popper', '📡', 'trader_feat_probes_destroyed', 5, 51, 'Destroy five Watcher probes in Star Trader before they call a mothership.', 2),
  ('trader-mimic-spotter', 'trader', 'Mimic spotter', '🕵️', 'trader_feat_mimics_spotted', 5, 52, 'Spot five Mimics pretending to be traders in Star Trader.', 2),
  ('trader-mothership-down', 'trader', 'Mothership down', '💥', 'trader_feat_motherships', 1, 53, 'Zap a whole Hive mothership swarm in Star Trader.', 3);
