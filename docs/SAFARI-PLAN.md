# Snap Safari (id `safari`): plan

**Status (21 Dec 2026 NZ):** built, painted and switched on for pupils in one PR (#1565; James: new games go live switched on). Paintings one try each, tuatara repainted.

James, 21 Dec 2026 NZ: "Build all five" (list 8 in `docs/handover/open-source-games.md`, game 4). Maths is ladder questions on top, never designed into the jigsaw.

## Where it comes from (licence)

Snap Safari by Ansu Badjie, https://github.com/ansuofficial/snap-safari, **MIT licence** (copy in `public/safari/LICENSE.txt`). The six animals (elephant, giraffe, rabbit, bird, butterfly, fish) are drawn in code with canvas paths, and every sound is synthesised, so there are no outside assets. Google Fonts was stripped: Nunito (SIL OFL 1.1) is bundled in `public/safari/fonts/`. Credited in How to play and in the page's head.

- **No build step:** the original is one HTML file built from `src/`; here it is plain files in `public/safari/`: `index.html` (page and styles), `art.js` (the drawn animals, two Games Hub lines for painted ones), `nz.js` (Games Hub: the painted New Zealand animals), `hub.js` (Games Hub bridge, copied from Cranky Coop's), `game.js` (the game; Games Hub changes are marked). `?check=1` exposes the state for screen checks.
- It runs in a full-window iframe under a slim hub bar; `src/games/safari/SafariGame.tsx` talks to it by postMessage (key `sf`). The save is one key, `safari-save` (stars, gold stars, animals unlocked, level), kept on the server as `{ text }`.

## The short version

- Pick an animal and Easy, Medium or Hard (about 6, 12 or 20 pieces). Drag each piece to its place, or tap a piece and then its spot. The last piece makes the animal come alive and walk, gallop, hop, fly, swim or flutter away. A star for each animal on each level.
- **Six painted New Zealand animals** (kiwi, kea, tūī, tuatara, kororā, Hector's dolphin): one painted picture each (`public/safari/animals/`), cut into a jigsaw from its own outline like the drawn ones; finished, it waddles, crawls, flies or swims away as a whole.
- Best for Years 1 to 4; works for everyone. A maths set (`VISIT_QUESTIONS` = 5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Helper!** (`peek`) | Helper button in the bar, once a puzzle, while 3 or more pieces are left | 2 pieces fly into place (`HELPER_PIECES`) | carry on as before |
| **Gold star!** (`gold`) | after finishing a puzzle, a big gold glowing offer (skip is small), once for each animal and level | that level's star turns gold | star stays as it is |
| **New animal!** (`animal`) | first tap on a locked New Zealand animal | unlocked for good and starts | stays locked |

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** every star on every animal, all of them gold, all six New Zealand animals; achievements and the Golden Paw Trophy.
2. **Season game?** No. 3. **Play a day:** no limit (points stop at 40). 4. **Progress:** stars and gold stars on the picker, and five dots for the maths set.
5. **Achievements:** First Safari (1 set), Gold Star (1 gold), Kia Ora, Kiwi (1 animal), Helping Hand (5 Helpers), Shining Stars (10 gold), Safari Days (10 days), Bush Ranger (6 animals), Safari Guide (25 sets). Trophy: **Golden Paw Trophy**, a set on 20 different days.
6. **Home card:** a wooden jigsaw giraffe coming alive and stepping off the board (docs/safari-art/config.json).
7. **Guide:** a 4-card welcome read by Bella (Replay in How to play), plus the original's own start screen and "Put the … together" lines.
8. **Learning design:** maths at stops (between pieces, after a puzzle, in the picker); Help me and Hear it from the shared pop-up; a wrong answer shows the right one; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "maths sets" column. **Class quests:** Safari Day (1 set on 5 of 7 days), Safari Week (5 sets).

## Server, data and cost

Migration `20261221195127_safari.sql` (copied from Cranky Coop's): `safari_saves` (`stash` = `{ text }` + tallies peek/gold/animal/visits/days), `safari_visits` (closed over 60 days deleted), `safari_enabled`, `teacher_set_safari`, hub hooks, 8 achievements, the trophy, Progress tab block, class quests. Function `supabase/functions/safari/` (rules `shared/safari/server.ts`). The save goes at most every 20 s while it changes, straight away for a new star: well under 60 requests a pupil a lesson.

**1 new animal a day** (James, 21 Dec 2026, "a few weeks out of each game"): 12 animals / 15, at least 1, so `NEW_ANIMALS_A_DAY` (1) animal a pupil has never finished at any level can be finished each NZ day; animals already finished (any level) are free to build again. The game counts them in its save (`safari-day {date, won}`); the server's `load` sends `newAnimals` (1, 2 on a Double Turns Day, null on Unlimited today, via `turnDay`) and `today`. A new animal that's out of today shows "🌙 Tomorrow" in the picker and no unlock question is asked for it. Snap Safari is in `UNLIMITED_GAMES`.

## Stages

1. Port the jigsaw, New Zealand animals (stand-ins), hub screen, maths moments, server, migration, tests (code switch off)
2. Paintings (docs/SAFARI-ART-PLAN.md) on JamesGaming
3. Check live, switch on, What's new

Preview: `PREVIEW=safari npx vite --config vite.game-preview.config.ts`.
