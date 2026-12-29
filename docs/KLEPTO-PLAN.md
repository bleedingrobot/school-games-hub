# KleptoKitty (id `klepto`)

**Status (18 Dec 2026 NZ):** LIVE. Game PR #1429 (code switch off, publish green); switch-on PR with all paintings (home card, 12 sprites, 10 hats, 12 tiles, Golden Paw Trophy, 2 quest pictures) and game-klepto.mp3 follows.

James, 18 Dec 2026 NZ: "KleptoKitty same treatment please" (the Citty / Snack Hole brief: "Stick as close to original games as possible, improve it where possible by painting. Plan where to add maths."). Picked from the Reusable games shortlist (https://claude.ai/artifact/LbQrX2XkxsJPHr11jh3SvU). Name kept: **KleptoKitty**.

## Where it comes from (licence)

KleptoKitty by Eoin McGrath (eoinmcg), js13kGames 2025 entry, https://github.com/eoinmcg/kleptokitty, **MIT licence** ("Copyright (c) 2025 Eoin McGrath"), copy in `src/games/klepto/heist/LICENSE-kleptokitty.txt`; credited in How to play. It ran on LittleJS (MIT); that engine is not copied: the same rules are re-written in plain TypeScript (`heist/engine.ts`, every number from the original: cat 0.5 tiles a frame, dogs 0.1, sight 8 tiles, camera laser 6 tiles turning 0.01 a frame, spikes up while sin(t) > 0.5, 30 s a mansion). Kept exactly: the seven mansions (`heist/levels.ts`), the four palettes, the slide-to-the-wall controls (swipe / arrows / WASD), key stops the cat, locked door, guard dogs with torches that chase, security cameras, floor spikes, the 30 s clock, the results (time, loot %, moves), the ZzFX sounds (`heist/sfx.ts`) and the opening rhyme; the original 8-pixel sprite sheet (`heist/sheet.gif`) stands in for anything not painted yet. Slackey font (Apache 2.0) for titles, as the original. Taken out: map editor, level import by URL, service worker. Added: mansions 8 to 20 (James, 18 Dec 2026: "Could you design more? 13?" / "They didn't have to get too hard" / "One level can be unlocked a day"): 13 hand-laid mansions in `heist/levels.ts` (`MORE_MANSIONS`), 4 to 12 slides on the shortest way out, each replayed in the real engine with its dogs, lasers and spikes; played in `PLAY_ORDER` (James, 18 Dec: easier new ones early, hard originals later; slides 4 → 23; saves keep best runs by mansion id, starred mansions stay playable); one new level (mansion or night) opens per NZ day (`afterEscape` in `heist/stash.ts`, saves from before keep what they had opened). 21 Dec 2026 (James: "levels where it is impossible to collect the gems"): five of the new mansions (Laser Gallery, Kennels, Clock Tower, Long Hall, Treasure Tower) and about half the night heists had loot in rooms the cat could slide into but never leave, or past the way out; fixed with a wall block or an opened wall each, and `canTakeAllLoot` (`heist/engine.ts`) now checks every mansion in the test and every night as it is made. Also added: names for the mansions, stars, the night heists (a new checked mansion every day after the twenty, `heist/nights.ts`, the original shipped a mansion maker page), diamonds and the Wardrobe (painted hats), a one-press buffer while sliding.

## How the maths gets in (the important part)

Older-pupil route, **way A**: the `klepto` function makes every question from the pupil's own maths focus (`makeSpacePack` / `pickSpaceQuestion`, like Snack Hole and Cozy Island) and marks it. Nothing stops the cat mid-slide: maths sits at the natural stop points of the original loop.

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Nine lives!** (`life`) | caught, zapped or spiked (original: tap to restart the mansion) | back to the last stop, dogs back on patrol, 2 s safe; the clock keeps running | the card stays: try again (a new question) or Start again |
| **Extra time!** (`clock`) | the 30 s clock hits 0 | +10 s | as above |
| **Crack the safe!** (`safe`) | the results card after escaping with loot (once) | that mansion's diamonds doubled | Next mansion as normal |
| **Buy it!** (`shop`) | every Wardrobe hat (10 hats, 20 to 360 diamonds, 1,600 for all; loot is 1 diamond a piece since 30 Dec 2026 NZ, was 10, old saves divided by ten once) | bought and worn | diamonds kept |

A **heist** (a "visit" in the code, `VISIT_QUESTIONS` = 5) is five maths moments in order; finishing one gives 2 points + 1 per right answer (inside 40 a day). Answers go to `recordMathsAnswers(…, 'klepto')`.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** escape all 20 mansions with 3 stars each (escape, all loot, 20 s or less), then night heists; buy every hat; site achievements + the Golden Paw Trophy.
2. **Season game?** No.
3. **Play a day:** no limit (a mansion is under a minute). Points stop at 40 a day.
4. **Progress:** five dots (this heist) top left; stars and diamonds on the mansion list.
5. **Achievements:** First Heist, Nine Lives, Beat the Clock (5), Safecracker (10), Fancy Cat (5 hats), Slippery Cat (25 second chances), Master Thief (25 heists), Night Prowler (10 days). Moment tallies end `maths_right` so boards leave them out. Trophy: **Golden Paw Trophy**, a heist finished on 20 different days.
6. **Home card:** the masked black cat tiptoeing with a diamond past a bulldog guard (docs/klepto-art/config.json).
7. **Guide for new players:** 4-card welcome (Bella reads it), Skip, "Replay the guide" in How to play.
8. **Learning design:** maths at stop points, never mid-slide; help from the shared pop-up (Help me, Hear it); wrong answers shown; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "heists" column. **Class quests:** Heist Day (1 heist on 5 of 7 days), Heist Week (5 heists).

## Server, data and cost

Migration `20261218184704_klepto.sql` (built from Snack Hole's): `klepto_saves` (`stash` = `{ text }`, the game's own save JSON under 50 KB: diamonds, best runs, nights, hats, + tallies), `klepto_visits` (questions + marks; closed over 60 days deleted), `klepto_enabled`, `teacher_set_klepto`, hub hooks, 8 achievements, the trophy, Progress tab block, class quests. Function `supabase/functions/klepto/` (shared rules `shared/klepto/server.ts`). The stash saves after each mansion, safe and buy. Pulse counts it from the one points row per finished heist.

## Stages

1. Engine port, the seven mansions, night heists, screens ✓
2. Server, migration, tests ✓ (database tests on a local copy)
3. Paintings (docs/KLEPTO-ART-PLAN.md) and music on JamesGaming
4. Go live with the code switch off, check, switch on

Preview: `PREVIEW=klepto npx vite --config vite.game-preview.config.ts`.
