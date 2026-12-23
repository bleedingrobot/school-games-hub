# Fold (id `fold`): plan

**Status:** live since 23 Dec 2026 NZ (PR 1748), switched on for every class with a 3-week New tag. Not yet tried on a real iPad or Chromebook, or by a signed-in pupil.

Claude's own idea (one of five James asked for on 23 Dec 2026). He played a six-room try-out and said "Yeah fully build fold. Nice work!". Maths is ladder questions on top, never designed into the play.

## Where it comes from (licence)

Our own game: the rules, rooms, drawing, sounds and words were written for the hub; the frame around it is Shadow Shift's ([SHADOW-PLAN.md](SHADOW-PLAN.md)). The font is Grandstander (OFL, `src/games/fold/paper/fonts/`). Pictures are painted and music made on James's PC ([FOLD-ART-PLAN.md](FOLD-ART-PLAN.md)).

| File (in `src/games/fold/paper/`) | What |
|---|---|
| `js/world.js` | the rules, with no drawing: folding, what is solid, walking, riding |
| `js/rooms.js` | the 36 rooms |
| `js/answers.js` | a way through every room, written by the solver: the hint's spots and the few-folds star |
| `js/things.js` | origami friends, papers, paperclips, Paper Chase numbers |
| `js/draw.js`, `js/pictures.js` | the sheet, both its sides, the friends, the split pictures |
| `js/main.js`, `audio.js`, `save.js`, `hub.js` | menus and controls, sound, the save (`fold.save`), postMessage to `FoldGame.tsx` (key `fold: 1`) |
| `scripts/fold-solve.mjs` | finds a way to the door **and** the star in every room, and says if a room can be won with no folds (about a minute). Run it after changing a room or a rule; `--check` only replays the answers |
| `scripts/fold-paper.mjs` | builds all that into `public/fold/`. Run it after any change |

`?debug` (or sessionStorage `fold-test` = 1) exposes `window.__fold`.

## The short version

- The level is a sheet of paper. Pull a corner and everything past the fold line lands mirrored on top, back side up, so two far-apart places touch. Ink is solid; paper on top covers the ink under it. Whoever stands on the folded part rides it. What is on the back shows faintly through.
- 36 rooms in 6 books of 6. Each book brings something new (the table below).
- 3 stars a room: the door, the hidden star, few folds (the solver's best plus one, never under 2).
- 16 rooms have a **split picture**, half on the front and half on the back: fold it whole.
- Paperclips buy 6 more papers that change the back of the sheet. 6 more origami friends to win.
- After room 4, **Paper Chase**: finished rooms at random, half of them mirrored, before the ink runs out. This is the replay part and the main leaderboard.
- Nobody can lose a room: a fall, a pin, a bug or a squash sends them back to its start, and every third time the room's tip comes back.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **A bright idea!** (`hint`) | gold button in any room | rings show where to pull the corners, in order | nothing, ask again |
| **Big Hop!** (`hop`) | gold button, once a room or run | jump twice as high for 20 s | nothing |
| **Fill up the ink!** (`ink`) | when the ink runs out, once a run | 30 more seconds | the run ends, try again free |
| **New origami friend!** (`friend`) | on the Friends page after rooms 2, 6, 10, 16, 22 and 30 | theirs for good | ask again |
| **Double paperclips!** (`bonus`) | after every room and run | double paperclips | the paperclips as they were |

Five moments make a **maths set** (`VISIT_QUESTIONS`): 2 points + 1 per right answer, inside 40 a day.

## Days of new play

| School days | What is new |
|---|---|
| 1 | rooms 1 to 4, Hopper, the first pictures, Paper Chase opens |
| 2 to 5 | rooms 5 to 12: slanted folds, the Comic, pins and keys, Inky and Pleat |
| 6 to 8 | rooms 13 to 18: the Music Book, springs, floating notes, Flip |
| 9 to 11 | rooms 19 to 24: the Treasure Map, holes, digging through ink, Quill |
| 12 to 14 | rooms 25 to 30: the Star Chart, night bugs, the bottom corners, Scorch |
| 15 to 17 | rooms 31 to 36: the Origami Box, two folds at once, the golden door, the trophy |
| after | 108 stars, 16 pictures, every paper, a longer Paper Chase |

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** all 36 rooms (Origami Fox Trophy), then every star and picture and a longer Paper Chase.
2. **Season game?** No.
3. **Play a day:** 4 rooms on the first day, then 2 new ones a day (doubled on a Double Turns Day, no limit on Unlimited today); replays and Paper Chase are free.
4. **Progress:** the books, stars, pictures, friends, papers, best Paper Chase, the maths set on the Goals button.
5. **Achievements (10)** and the trophy are in the migration, the same list as `src/games/fold/Goals.tsx`.
6. **Leaderboard:** most doors in a Paper Chase, most stars, most pictures, fastest ride on The lift (room 3).
7. **Home card:** the origami fox leaping over a giant fold.
8. **Guide:** a 5-card welcome read by Bella, then each room shows one tip.
9. **Learning design:** maths at natural stops; Help me and Hear it from the shared pop-up; a wrong answer shows the right one and never costs anything; nothing ranks by maths.

**Teacher:** on/off switch (starts on), maths column line, Progress tab "rooms finished" column, Site Pulse.

## Class quests

| Quest | Kind | Goal | Counts |
|---|---|---|---|
| `fold-daily` | days | finish 2 rooms, 5 of 7 days | `fold_saves.finishes` going up |
| `fold-total` | total | finish 14 rooms in the week | the same |

## Server, data and cost

Migration `20261223221224_fold.sql`: `fold_saves` (`stash` = `{ text }`, at most 20 KB; highest room, new rooms today, tallies), `fold_visits` (closed over 60 days deleted), `fold_enabled`, `teacher_set_fold`, hub hooks, achievements, trophy, 4 `game_measures`, Progress tab block, class quests. Function `supabase/functions/fold/` (rules `shared/fold/server.ts`): it marks the maths and counts rooms in order, inside the day's new ones and 5 s apart (a quicker finish is sent again by the page). The browser's stars, paperclips and runs are trusted, and nothing but its own boards reads them. Saves at most every 20 seconds.

## Stages

1. The whole game in one PR.

Ideas for later: a seventh book, a room builder pupils can swap, folding the sides as well as the corners.

Preview: `PREVIEW=fold npx vite --config vite.game-preview.config.ts`.
