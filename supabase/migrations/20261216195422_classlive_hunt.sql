-- Class Live: Code Hunt, Grid Map (docs/HUNT-PLAN.md). Nothing is deleted; only rows are added
-- (docs/CLASSLIVE-PLAN.md section 5 "Adding an activity").
--
--   1. The 'hunt' activity: a real-life treasure trail round the school, one device a team. The solver answers a ladder
--      question, the device shows a grid square of the school map, the team finds the QR poster there and scans it.
--      Nobody moves an avatar (moves = false).
--   2. Two trophies, counted from each player's `extra` in classlive_finish: hunt_found (posters found as the solver)
--      and hunt_wins (games on the team that found all its posters first).

insert into public.classlive_activities (id, name, moves, max_speed, reward_line, sort) values
  ('hunt', 'Code Hunt', false, 0.6, null, 22);

insert into public.achievement_measures (measure) values ('classlive_hunt_found'), ('classlive_hunt_wins');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('classlive-hunt-found', 'classlive', 'Map Reader', '🗺️', 'classlive_hunt_found', 10, 67, 'Find 10 posters in Code Hunt as your team''s solver.', 1),
  ('classlive-hunt-wins', 'classlive', 'Code Hunt Champs', '🏆', 'classlive_hunt_wins', 3, 68, 'Be on the first team to find all its posters in Code Hunt 3 times.', 1);
