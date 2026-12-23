# Echo Cave (id `echo`): plan

**Status:** built 23 Dec 2026 NZ. Goes live switched on for every class with a 3-week New tag. Not yet tried on a real iPad or Chromebook, or by a signed-in pupil.

Claude's own idea (one of five offered to James on 23 Dec 2026). He played a six-room try-out and picked "Build the full game". Maths is ladder questions on top, never designed into the play.

## Where it comes from (licence)

Our own game: the rules, caves, drawing, sounds and words were written for the hub. The font is Grandstander (OFL, `src/games/echo/cave/fonts/`). Pictures are painted and music made on James's PC ([ECHO-ART-PLAN.md](ECHO-ART-PLAN.md)).

| File (in `src/games/echo/cave/`) | What |
|---|---|
| `js/world.js` | the rules, with no drawing: walls, rings of sound that bounce, walking, Grumps |
| `js/caves.js` | the 36 caves as letter maps (the letters are explained at the top) |
| `js/answers.js` | a way through every cave with its gem and pup, written by the solver: the few-squeaks star and Moon Run's seconds come from it |
| `js/things.js` | bat friends, squeaks, pups, fireflies, Moon Run numbers, each place's colours |
| `js/draw.js`, `main.js`, `audio.js`, `save.js`, `hub.js` | drawing, menus and controls, sound, the save (`echo.save`), postMessage to `EchoGame.tsx` (key `echo: 1`) |
| `scripts/echo-solve.mjs` | finds a way to the gem, the pup **and** the way out of every cave with no hug, and checks it upright, on its side and mirrored (about a minute). Run it after changing a cave or a rule; `--check` only replays the answers |
| `scripts/echo-cave.mjs` | builds all that into `public/echo/`. Run it after any change |

`?debug` (or sessionStorage `echo-test` = 1) exposes `window.__echo`.

## The short version

- Pip, a baby bat, is in a pitch-black cave seen from above. A tap sends out a ring of sound that bounces and lights the walls for about 4 seconds; holding makes a bigger one. Dragging walks (arrows and space on a computer).
- The ring wakes **Grumps**, big fluffy sleepers. They walk to the **last sound they heard**, sniff and go home, so a sound can also lure them away. A Grump hug sends Pip back to the start of the cave. That is the worst that can happen: exciting, never frightening.
- 36 caves in 6 places (Cosy, Drippy, Crystal, Mushroom, Mossy, Moonlit). Each brings something new: bells, puddles and drips, glow-worms, crystals that open a stone door, puffballs that send Grumps to sleep, cracks only Pip fits through, moss that eats sound, sleepwalkers, and Grandpa Grump, who snores out loud.
- 3 stars a cave: the way out, the hidden gem, few squeaks.
- 12 caves have a **lost pup** to wake and lead out.
- Fireflies buy 6 more squeaks with their own colours and sounds. 6 more bat friends to win.
- After cave 4, **Moon Run**: finished caves at random, flipped any way, before the moon goes down. This is the replay part and the main leaderboard.
- On a wide screen the cave lies on its side, so it is as big as it can be.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Firefly trail!** (`hint`) | gold button in any cave | fireflies show the way (to the crystals first, if a stone door is shut) | nothing, ask again |
| **Glow Berry!** (`glow`) | gold button, once a cave or run | Pip lights up the cave around for 20 s | nothing |
| **Bring back the moon!** (`moon`) | when the moon goes down, once a run | 30 more seconds | the run ends, try again free |
| **New bat friend!** (`friend`) | on the Friends page after caves 2, 6, 10, 16, 22 and 30 | theirs for good | ask again |
| **Double fireflies!** (`bonus`) | after every cave and run | double fireflies | the fireflies as they were |

Five moments make a **maths set** (`VISIT_QUESTIONS`): 2 points + 1 per right answer, inside 40 a day.

## Days of new play

| School days | What is new |
|---|---|
| 1 | caves 1 to 4, Minty, the bell, Moon Run opens |
| 2 to 5 | caves 5 to 12: the first pups, puddles, drips, glow-worms, Bubbles and Rosie |
| 6 to 8 | caves 13 to 18: crystals and stone doors, Zap |
| 9 to 11 | caves 19 to 24: puffballs and cracks, Boo |
| 12 to 14 | caves 25 to 30: moss and sleepwalkers, King Bat |
| 15 to 17 | caves 31 to 36: Grandpa Grump, the way home, the trophy |
| after | 108 stars, 12 pups, every squeak, a longer Moon Run |

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** all 36 caves (Golden Bat Trophy), then every star and pup and a longer Moon Run.
2. **Season game?** No.
3. **Play a day:** 4 caves on the first day, then 2 new ones a day (doubled on a Double Turns Day, no limit on Unlimited today); replays and Moon Run are free.
4. **Progress:** the places, stars, pups, friends, squeaks, best Moon Run, the maths set on the Goals button.
5. **Achievements (10)** and the trophy are in the migration, the same list as `src/games/echo/Goals.tsx`.
6. **Leaderboard:** most caves in a Moon Run, most stars, most pups found, fastest cave 3.
7. **Home card:** Pip squeaking in a dark cave.
8. **Guide:** a 4-card welcome read by Bella, then each cave shows one tip; the first cave also coaches "Tap" and "Drag" under Pip.
9. **Learning design:** maths at natural stops; Help me and Hear it from the shared pop-up; a wrong answer shows the right one and never costs anything; nothing ranks by maths.

**Teacher:** on/off switch (starts on), maths column line, Progress tab "caves finished" column, Site Pulse.

## Class quests

| Quest | Kind | Goal | Counts |
|---|---|---|---|
| `echo-daily` | days | finish 2 caves, 5 of 7 days | `echo_saves.finishes` going up |
| `echo-total` | total | finish 14 caves in the week | the same |

## Server, data and cost

Migration `20261223204152_echo.sql`: `echo_saves` (`stash` = `{ text }`, at most 20 KB; highest cave, new caves today, tallies), `echo_visits` (closed over 60 days deleted), `echo_enabled`, `teacher_set_echo`, hub hooks, achievements, trophy, 4 `game_measures`, Progress tab block, class quests. Function `supabase/functions/echo/` (rules `shared/echo/server.ts`): it marks the maths and counts caves in order, inside the day's new ones and 5 s apart (a quicker finish is sent again by the page). The browser's stars, fireflies and runs are trusted, and nothing but its own boards reads them. Saves at most every 20 seconds.

## Stages

1. The whole game in one PR.

Ideas for later: a seventh place, a cave builder pupils can swap, two bats at once.

Preview: `PREVIEW=echo npx vite --config vite.game-preview.config.ts`.
