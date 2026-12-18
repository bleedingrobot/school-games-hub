-- Class Live: Hearthlight (docs/HEARTH-PLAN.md). Nothing is deleted; only rows are added
-- (docs/CLASSLIVE-PLAN.md section 5 "Adding an activity").
--
--   1. The 'hearth' activity: Hearthlight (MIT, github.com/Hearthlight) on the big screen, the class in crews of 3 or 4
--      sharing one hero each. One crewmate steers with the game's own controller (relayed by the Class Live Cloudflare
--      room); the others answer maths for sparks and send the hero boons. Nobody moves a Class Live avatar (moves = false).
--   2. Two trophies, counted from each player's `extra` in classlive_finish: hearth_sparks (right answers) and
--      hearth_boons (boons sent to the crew's hero).

insert into public.classlive_activities (id, name, moves, max_speed, reward_line, sort) values
  ('hearth', 'Hearthlight', false, 0.6, null, 23);

insert into public.achievement_measures (measure) values ('classlive_hearth_sparks'), ('classlive_hearth_boons');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('classlive-hearth-sparks', 'classlive', 'Lamplighter', '🏮', 'classlive_hearth_sparks', 50, 69, 'Earn 50 sparks for your crew''s hero in Hearthlight.', 1),
  ('classlive-hearth-boons', 'classlive', 'Hero Helper', '❤️', 'classlive_hearth_boons', 25, 70, 'Send your crew''s hero 25 boons in Hearthlight.', 1);
