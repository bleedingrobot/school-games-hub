# Snack Hole (id `snack`)

**Status (18 Dec 2026 NZ):** LIVE. Game PR #1426 (code switch off, publish green); switch-on PR with all paintings (home card, 7 map postcards, 19 shop icons, Snack Hole Cup, 2 quest pictures) follows.

James, 18 Dec 2026 NZ: "Let's do citty and snack hole. Read game guide. Stick as close to original games as possible, improve it where possible by painting. Plan where to add maths." Picked from the Reusable games shortlist (https://claude.ai/artifact/LbQrX2XkxsJPHr11jh3SvU). Name kept: **Snack Hole**.

## Where it comes from (licence)

Snack Hole by SamadiPour, https://github.com/SamadiPour/snack-hole-game, **MIT licence** ("Copyright (c) 2026 SamadiPour"). The 3D props, maps, sounds and UI are all made in code; the seven map tracks are CC0 from OpenGameArt (authors credited in How to play). The adapted copy is `src/games/snack/hole/` (its README and LICENSE say what changed). Kept as the original: 7 maps, 124 props, traffic and events, timed rounds, combos, golden props, upgrades, helper holes, abilities (Dash, Vortex, Mega Mouth), Singularity prestige, skins, Casual Tour, Gulpedia, the game's own medals (renamed "Snack medals"). Taken out: PWA/service worker, save export/import, the dev panel, links out. Changed: saves to our server, sound through `sharedAudio()`, mounts in a full-window container.

## How the maths gets in (the important part)

Older-pupil route, **way A**: the `snack` function makes every question from the pupil's own maths focus (`makeSpacePack` / `pickSpaceQuestion`, like Cozy Island) and marks it. The game loop is untouched while a round runs: the maths sits at the three natural "decision" points of the original loop.

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Extra time!** (`overtime`) | a round's clock hits 0:00 while there is still food in reach (once a round; not Tour, not a quit) | +10 s on the clock, "Extra time! +10 s" | the round ends as normal |
| **Bonus bite!** (`bonus`) | the results card: a "Bonus bite: +25% cash" button (once a round) | +25% of that round's cash | "No bonus this time" |
| **Buy it!** (`shop`) | every shop buy that spends cash (upgrades, helper holes, abilities) | bought | not bought, cash kept, tap again for a new question |

Dark Matter tree, skins and Singularity have no question (they are rare, earned by play). A **snack stack** (a "visit" in the code, `VISIT_QUESTIONS` = 5) is five maths moments in order; finishing one gives 2 points + 1 per right answer (inside 40 a day). Answers go to `recordMathsAnswers(…, 'snack')`, so the ladder, Skill map and focus results see them.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** open all 7 maps, fill the Gulpedia, reach Singularity tiers; site achievements + the Snack Hole Cup.
2. **Season game?** No.
3. **Play a day:** 10 rounds a day (James, 20 Dec 2026; his save took ~245 rounds to Tier 10, so about a month of play). Server-checked by `snack_round`; teacher "Unlimited today", Double Turns Day and "Reset my turns" all apply. The shop still works with no rounds left. Points stop at 40 a day.
4. **Progress:** five dots (this snack stack) under the size ring; the game's own size goal per map.
5. **Achievements:** First Snack Stack, Extra Time!, Bonus Muncher (10), Smart Shopper (10 buys), Clock Stopper (25), Big Spender (50), Hungry Hole (25 stacks), Daily Snacker (10 days). Moment tallies end `maths_right` so boards leave them out. Trophy: **Snack Hole Cup**, a stack finished on 20 different days.
6. **Home card:** a toy town street with the hole swallowing a cone and a car (docs/snack-art/config.json).
7. **Guide for new players:** 4-card welcome (Bella reads it), Skip, "Replay the guide" in How to play; the original's own first-round tips stay.
8. **Learning design:** maths at decision points, never mid-steer; help from the shared pop-up (Help me, Hear it); wrong answers shown; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "snack stacks" column. **Class quests:** Snack Day (1 stack on 5 of 7 days), Snack Week (5 stacks).

## Server, data and cost

Migration `20261218181002_snack.sql`: `snack_saves` (`hole` = `{ text }`, the original save JSON, under 100 KB, + tallies), `snack_visits` (questions + marks; closed over 60 days deleted), `snack_enabled`, `teacher_set_snack`, hub hooks, 8 achievements, the trophy, Progress tab block, class quests. Function `supabase/functions/snack/` (shared rules `shared/snack/server.ts`). Saves debounced 2 s and at round end. Pulse counts it from the one points row per finished stack.

## Stages

1. Port (helper agent) ✓
2. Server, migration, tests ✓ (database tests run on a local copy)
3. Page: full window, hub buttons, guide, How to play, question pop-up, Bella clips ✓
4. Paintings: home card, 7 map postcards, 19 shop icons, trophy, 2 quest banners (JamesGaming, one try each; 10 icons + 1 quest repainted) ✓
5. Go live with the code switch off, check, switch on

Preview: `PREVIEW=snack npx vite --config vite.game-preview.config.ts`.
