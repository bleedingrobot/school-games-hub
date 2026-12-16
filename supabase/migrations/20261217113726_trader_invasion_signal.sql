-- Star Trader B.1 (docs/plans/trader-frontier/PLAN.md, Set B): the Alien Invasion begins, per pupil. The signal, the
-- Decode quest (five fragments) and Arrival day. Counted in Game.feats (signal, decoded, contact). Won once.

insert into public.achievement_measures (measure) values
  ('trader_feat_signal'), ('trader_feat_decoded'), ('trader_feat_contact');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('trader-signal-found', 'trader', 'Signal found', '📡', 'trader_feat_signal', 1, 46, 'Pick up the strange signal in Star Trader (it comes to Commodores who have beaten Rust-Beard and own a big Hauler or Fighter).', 2),
  ('trader-decoder', 'trader', 'Decoder', '🔐', 'trader_feat_decoded', 5, 47, 'Find all five pieces of the alien signal in Star Trader.', 3);

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('trader-first-contact', 'trader', 'First Contact', 'Decode the alien signal in Star Trader and be there when the aliens arrive.', 'trophy', 'once', null, 288);

insert into public.trader_feat_rules (trophy, feat, goal) values
  ('trader-first-contact', 'contact', 1);
