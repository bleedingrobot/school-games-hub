# Cozy Island (id `cozy`)

**Status (18 Dec 2026 NZ):** LIVE and on for pupils (#1376 game, #1378 switch-on). Part 2: the Cozy Island Cup trophy (visit on 20 different days, migration 20261218061309_cozy_trophy.sql, painted in three metals), its own music (`game-cozy.mp3`, ACE-Step), achievement and trophy pop-ups after each marked question, 🎵 button, and island messages moved clear of the buttons on upright iPads.

James, 17 Dec 2026 ~11:55pm NZ: "Last one" (github.com/juw12), then pointed at https://juw12.github.io/p/cozy-island/. He picked the name **Cozy Island** (kept the original) on a card, and asked: "make sure we plan how the maths is getting in".

## Where it comes from (licence)

The island is Cozy Island by Juwen Lie: https://github.com/juw12/portfolio/tree/main/cozy-island, **MIT licence** ("Copyright (c) 2026 Juwen Lie"), so we reuse the code with credit. Everything in it (3D island, cat, fish, sounds) is made in code, so there are no asset licences to check. The adapted copy is `src/games/cozy/island/` (its README and LICENSE say what changed). The credit shows in How to play and the island journal.

Taken out: the village server (homesteads, invites, gifts, cat visits), desk mode, the iPhone widget feed, the 25-minute focus timer, the season/time/weather cheat keys, PWA bits and external links. Changed: three r158 → the site's three 0.186, mounted in a container, saves to our server not localStorage, sound through `sharedAudio()`, New Zealand seasons, kid wording.

## How the maths gets in (the important part)

Older-pupil route, **way A**: the `cozy` function makes every question from the pupil's own maths focus (`makeSpacePack` / `pickSpaceQuestion`, the same as Neon Jump) and marks it. The browser never sees an answer.

| Island moment | Question title | Right answer | Wrong answer |
|---|---|---|---|
| Fishing: the reel reaches the top | Reel it in! | the fish is landed (journal, pantry) | "It wriggled free! Cast again." |
| Garden: tap a ripe plant | Pick it! | picked (pantry) | plant stays ripe, tap again for a new question |
| Campfire: the dish finishes | Finish the dish! | dish made, ingredients used | "it burnt a little", food kept, try again |
| Birds: tap a perched bird | Snap the photo! | logged in the journal | the bird flies off |
| Tea breathing, sunset, petting Mochi | none: calm breaks | | |

- The maths is the move: no reward without a right answer, first answer only, the shared `QuestionModal` (typed answers, choices, Help me, Hear it, scribble). A wrong answer shows the right one.
- A **visit** is `VISIT_QUESTIONS` (6) moments. Questions come in order (no skipping to an easier one). The last answer closes the visit: 2 points + 1 per right answer, inside the 40-a-day cap.
- Answers recorded with `recordMathsAnswers(…, 'cozy')`, so the ladder, Skill map and focus results see them.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** fill the journals (21 fish, 13 birds, the recipes, the seeds) and the achievements; a calm practice game, no end.
2. **Season game?** No: nothing piles up into power.
3. **Play a day:** no limit (practice). Points stop at 40 a day.
4. **Progress:** six dots (this visit) on the top bar; the island's journals.
5. **Achievements:** Island Visitor (1 visit), First Catch, Green Thumb (10 picks), Campfire Cook (10 dishes), Bird Spotter (12 photos), Master Angler (50 fish), Island Regular (25 visits), Mochi's Friend (10 days). Catch/pick/cook/photo measures end `maths_right`, so the boards leave them out; visits and days count.
6. **Home card:** the island from a little above, cottage, dock, ginger cat (docs/cozy-art/config.json).
7. **Guide for new players:** a 4-card welcome (Bella reads it) on the first visit, Skip and "Replay the guide" in How to play; the island's own hints ("Tap to cast", "Hold to reel").
8. **Learning design:** maths is the move; help from the shared pop-up (Help me, Hear it); wrong answers shown; evidence in `cozy_visits` and the ladder records. Never ranks by maths.

**Lesson fit:** first 5 minutes: guide, go fishing, first question. **Who with:** solo. **Teacher:** on/off switch (starts on), Maths column line, Progress tab "visits" column.

## Server, data and cost

Migration `20261218012309_cozy.sql`: `cozy_saves` (island save + tallies), `cozy_visits` (questions + marks; closed visits over 60 days deleted), `cozy_enabled`, `teacher_set_cozy`, hub hooks, achievements, Progress tab block, class quests (Island Day: 1 visit on 5 of 7 days; Island Week: 5 visits). Function `supabase/functions/cozy/`. A visit is ~8 calls; island saves are debounced 2 s. Pulse counts it from the one points row per finished visit.

## Stages

1. Island port (helper agent) ✓
2. Server, migration, tests ✓
3. Screens: full window, hub buttons, guide, How to play, question pop-up, Bella clips ✓
4. Go live with the code switch off, check, switch on
5. Paint the home card and two quest pictures (JamesGaming)

## Stage results

- Laptop (1366×768) and phone (390×844): fishing reached the question, a right answer landed the fish and moved the visit dots; no console errors; nothing scrolls sideways.

## Painted island, labels and Goals (18 Dec 2026 NZ)

- Painted island: 10 seamless tiles (docs/cozy-paint-art, src/games/cozy/art/paint/) laid on the low-poly island by `island/paint.ts` (triplanar shader, tile divided by its average colour so palette + season colours stay). No UVs needed.
- Floating labels (`floatTag` in activities.ts): planted beds (seed, time left, hold to water, ready), empty bed "Click to plant", fishing (cast / wait / bite / reel), birds, tea (brew / sip / another cup), sunset (stretch / rest again), cooking (chop / fan / cook), Mochi (until petted 3 times).
- Tea cup is its own mesh (`world.teaCup`): only on the table from pouring to the last sip; tea level drops per sip.
- 🏆 Goals panel (Goals.tsx): the 8 achievements + Cozy Island Cup with how-to lines and progress, plus the four collections. Keep GOALS in step with the migration's achievements.
- Centred activity title hidden (the side rail shows it); visit dots + buttons share one row on wide screens.
