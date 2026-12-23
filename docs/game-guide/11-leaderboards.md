# 11. The game's leaderboard

Every new game ranks its own feats as well as achievements (James, 21 Dec 2026: "at the moment it just adds trophies, but usually there are also other things to measure, longest run, most gold/points, fastest"). Do this in the game's first PR.

The 🎮 Game boards tab builds the board from rows in `public.game_measures` (`20261222112455_game_bests.sql`). You add rows in your own migration and nothing else: no function, no screen code. Achievements always get their own chip after yours.

## Pick 2 to 4 measures

| The game is… | Good measures |
|---|---|
| A runner, flyer, climber or survival game | longest run, highest climb, longest time alive |
| A score or arcade game | best score, biggest combo, most beaten |
| A race or course | fastest time on one named course, races won |
| Levels with stars | stars in total, levels cleared, fastest first level |
| Collecting, farming, building | most coins **earned**, biggest catch, different things found, biggest town |
| Versus | wins, biggest win, longest rally |

- The most exciting one is `sort` 1: it opens with the board. Mix one skill feat with one total that rewards playing often, so the same pupil doesn't top every board.
- **Never maths:** no right answers, no maths sets, no tallies of `*_maths_right`.
- Rank a best or a lifetime total, never a purse that goes down when it is spent.
- A fastest time compares like with like: one named level, the same for everyone.

## Save the number

The engine keeps each best in the save it already has, updated when a run ends (`save.best = Math.max(save.best || 0, score)`). Plan these fields before building: a best that wasn't saved can't be shown later. Check that everything that cleans or filters the save keeps the field (a `SAVE_KEYS` list, a key prefix, a `tidy` function), that an old save without it still loads, and that "start again" inside the game doesn't wipe it.

## Add the rows

After your `hub_games` insert, in the same migration:

```sql
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, hour, about)
values
  ('<id>', 'score', 1, 'Best score', '🎯', 'points', 1, 0, false, '<id>_saves', 'stash', array['text', '<id>.save', 'best'], 'max', 1, 1000000, 40000,
   'Your top score in one run.'),
  ('<id>', 'level1', 2, 'Fastest Level 1', '⏱️', 'time', 0.001, 1, true, '<id>_saves', 'stash', array['text', '<id>.save', 'times', '1'], 'min', 3000, 3600000, null,
   'Your quickest time on Level 1.');
```

- `unit`: `time` (value × `scale` is seconds, shown 1:23.4) or the word after the number. `label` is at most 24 letters.
- `src_table` has a `player` column; `src_col` is a number column (`path` `'{}'`) or the save. `path` is the keys to follow, `'*'` is every child, and text holding JSON is opened on the way (most ports save `{ text: "{\"key\":\"{…}\"}" }`, hence `'text'` first).
- `pick`: `max`, `min`, `sum`, or `count` (how many children aren't empty; end the path with `'*'`).
- `low` and `high` are believable limits for the saved number, before `scale`. The browser writes the save, so these keep silly numbers off. Set `high` well above what a brilliant pupil could reach.
- `hour` (add it to the column list; since 23 Dec 2026) is the most a brilliant pupil could add to the number in an hour's play, times four. For anything that can grow without end: totals, scores, distances, combos. Then a number that jumps faster than anyone can play stays off the board until it is believable; the save itself is never refused (`20261223190744_score_marks.sql`). Leave it null for stars, levels and fastest times, where `low` and `high` do the work: set a fastest time's `low` from the course's length and top speed.
- Changing a measure on a live game: `update public.game_measures …` in a new migration.

## Check it

A wrong path shows an empty board and no error. In your database test, save one real-looking stash (copied from the running game) and check `game_bests_board('<id>', '<measure>', 'school')` gives its number for each measure (copy the end of `supabase/tests/database/leaderboard_boards.test.sql`). `src/games/registry.test.ts` fails if a game in `NEW_GAMES` has no measures.

A few older games (Goblin Storm, Potion Shop, Neon Jump, Iron Thunder) have hand-made boards in `src/pages/Leaderboard.tsx`; don't copy those.
