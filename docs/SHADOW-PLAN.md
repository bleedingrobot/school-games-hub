# Shadow Shift (id `shadow`): plan

**Status:** built 23 Dec 2026 NZ. Goes live switched on for every class with a 3-week New tag. Not yet tried on a real iPad or Chromebook, or by a signed-in pupil.

Claude's own idea (one of five James asked for on 23 Dec 2026). He played a six-room try-out and said "Develop it fully please". Maths is ladder questions on top, never designed into the play.

## Where it comes from (licence)

Our own game: the rules, rooms, drawing, sounds and words were written for the hub. The font is Grandstander (OFL, `src/games/shadow/wall/fonts/`). Pictures are painted and music made on James's PC ([SHADOW-ART-PLAN.md](SHADOW-ART-PLAN.md)).

| File (in `src/games/shadow/wall/`) | What |
|---|---|
| `js/world.js` | the rules, with no drawing: light, shadows, walking, riding |
| `js/rooms.js`, `js/shapes.js` | the 36 rooms and the toys' outlines |
| `js/answers.js` | a way through every room, written by the solver: the hint's lamp spots and the lamp-move star |
| `js/things.js` | paper friends, lamps, moonbeams, Candle Run numbers |
| `js/draw.js`, `main.js`, `audio.js`, `save.js`, `hub.js` | drawing, menus and controls, sound, the save (`shadow.save`), postMessage to `ShadowGame.tsx` (key `shadow: 1`) |
| `scripts/shadow-solve.mjs` | finds a way to the door **and** the star in every room (about 5 minutes). Run it after changing a room or a rule; `--check` only replays the answers |
| `scripts/shadow-wall.mjs` | builds all that into `public/shadow/`. Run it after any change |

`?debug` (or sessionStorage `shadow-test` = 1) exposes `window.__shadow`.

## The short version

- A paper person lives on the wall. Toys stand on the floor in front of a lamp, and only their **shadows** are solid. The pupil walks and jumps with one hand and moves the lamp with the other. Close to the wall makes a shadow huge; past the toy makes it vanish; whoever stands on a shadow rides it.
- 36 rooms over 6 nights (Bedroom, Bathroom, Kitchen, Attic, Treehouse, Rooftop). Each night brings something new: things that move, toys to slide, a blue light that rubs shadows out, keys, moths, a swinging lamp, two lamps.
- 3 stars a room: the door, the hidden star, few lamp moves (the solver's best plus one, never under 2).
- 12 rooms have a **chalk drawing**: make a shadow fit it.
- Moonbeams buy 6 more lamps that change the colour of the light. 6 more paper friends to win.
- After room 4, **Candle Run**: finished rooms at random, half of them mirrored, before the candle burns out. This is the replay part and the main leaderboard.
- Nobody can lose a room: water, a moth or a squash sends them back to its start, and every third time the room's tip comes back.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **A bright idea!** (`hint`) | gold button in any room | rings show where the lamps go, in order | nothing, ask again |
| **Moon Jump!** (`moon`) | gold button, once a room or run | jump twice as high for 20 s | nothing |
| **Light the candle!** (`candle`) | when the candle burns out, once a run | 30 more seconds | the run ends, try again free |
| **New paper friend!** (`friend`) | on the Friends page after rooms 2, 6, 10, 16, 22 and 30 | theirs for good | ask again |
| **Double moonbeams!** (`bonus`) | after every room and run | double moonbeams | the moonbeams as they were |

Five moments make a **maths set** (`VISIT_QUESTIONS`): 2 points + 1 per right answer, inside 40 a day.

## Days of new play

| School days | What is new |
|---|---|
| 1 | rooms 1 to 4, Rusty, the first drawings, Candle Run opens |
| 2 to 5 | rooms 5 to 12: the Bathroom, walking and floating toys, water, Miso and Kiri |
| 6 to 8 | rooms 13 to 18: the Kitchen, toys to slide, Bolt |
| 9 to 11 | rooms 19 to 24: the Attic, the blue light, moths, Shade |
| 12 to 14 | rooms 25 to 30: the Treehouse, spinning toys, the swinging lamp, Nova |
| 15 to 17 | rooms 31 to 36: the Rooftop, two lamps, the moon door, the trophy |
| after | 108 stars, 12 drawings, every lamp, a longer Candle Run |

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** all 36 rooms (Golden Lamp Trophy), then every star and drawing and a longer Candle Run.
2. **Season game?** No.
3. **Play a day:** 4 rooms on the first day, then 2 new ones a day (doubled on a Double Turns Day, no limit on Unlimited today); replays and Candle Run are free.
4. **Progress:** the nights, stars, drawings, friends, lamps, best Candle Run, the maths set on the Goals button.
5. **Achievements (10)** and the trophy are in the migration, the same list as `src/games/shadow/Goals.tsx`.
6. **Leaderboard:** most doors in a Candle Run, most stars, most drawings, fastest dinosaur room (room 3).
7. **Home card:** the paper person on a giant dinosaur shadow.
8. **Guide:** a 4-card welcome read by Bella, then each room shows one tip.
9. **Learning design:** maths at natural stops; Help me and Hear it from the shared pop-up; a wrong answer shows the right one and never costs anything; nothing ranks by maths.

**Teacher:** on/off switch (starts on), maths column line, Progress tab "rooms finished" column, Site Pulse.

## Class quests

| Quest | Kind | Goal | Counts |
|---|---|---|---|
| `shadow-daily` | days | finish 2 rooms, 5 of 7 days | `shadow_saves.finishes` going up |
| `shadow-total` | total | finish 14 rooms in the week | the same |

## Server, data and cost

Migration `20261223185518_shadow.sql`: `shadow_saves` (`stash` = `{ text }`, at most 20 KB; highest room, new rooms today, tallies), `shadow_visits` (closed over 60 days deleted), `shadow_enabled`, `teacher_set_shadow`, hub hooks, achievements, trophy, 4 `game_measures`, Progress tab block, class quests. Function `supabase/functions/shadow/` (rules `shared/shadow/server.ts`): it marks the maths and counts rooms in order, inside the day's new ones and 5 s apart (a quicker finish is sent again by the page). The browser's stars, moonbeams and runs are trusted, and nothing but its own boards reads them. Saves at most every 20 seconds.

## Stages

1. The whole game in one PR.

Ideas for later: a seventh night, a room builder pupils can swap, two paper people at once.

Preview: `PREVIEW=shadow npx vite --config vite.game-preview.config.ts`.
