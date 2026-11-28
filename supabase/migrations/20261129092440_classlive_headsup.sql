-- Class Live: Heads Up Numbers (docs/HEADSUP-PLAN.md). Nothing is deleted; only rows are added
-- (docs/CLASSLIVE-PLAN.md section 5 "Adding an activity").
--
--   1. The 'headsup' activity: a real-life team game, one iPad a team. The holder puts the iPad on their forehead or
--      chest; it shows a number (the answer to their own ladder question) and clues; the team gives clues until they
--      say it. Nobody moves an avatar (moves = false).
--   2. Two trophies, counted from each player's `extra` in classlive_finish: headsup_got (numbers guessed as the
--      holder) and headsup_wins (games on the team that guessed the most).

insert into public.classlive_activities (id, name, moves, max_speed, reward_line, sort) values
  ('headsup', 'Heads Up Numbers', false, 0.6, null, 21);

insert into public.achievement_measures (measure) values ('classlive_headsup_got'), ('classlive_headsup_wins');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('classlive-headsup-got', 'classlive', 'Mind Reader', '🤔', 'classlive_headsup_got', 20, 65, 'Guess 20 numbers in Heads Up Numbers from your team''s clues.', 1),
  ('classlive-headsup-wins', 'classlive', 'Heads Up Champs', '🏆', 'classlive_headsup_wins', 3, 66, 'Be on the team that guesses the most numbers in Heads Up Numbers 3 times.', 1);
