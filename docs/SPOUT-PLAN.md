# Spout Town: plan (id `spout`)

**Status (20 Dec 2026 NZ): LIVE.** Game PR #1467 (code switch off; migration, `spout` function deployed, Test and publish green), switch-on PR with a What's new line. Paintings (home card, 10 shop icons, cup, 2 quest pictures) are still to paint that evening (James was using the PC): docs/SPOUT-ART-PLAN.md. Until then the game shows emoji icons and its drawn card icon; Snack Hole's music, map postcards and 9 icons and Tiny Town's Pip are reused.

James, 20 Dec 2026 NZ: "i want the maths added just like it is at the moment in snack hole, where questions grant upgrades, i want to reuse as much of tiny town and snack holes maths, progression etc as possible ... this needs to be planned very very carefully." The idea comes from the Snack Hole spin-off ideas card (Spout Town reverse builder / Number Hole / Hole Battle); the card's details were lost in the account move, so this plan starts again from Snack Hole as it is now (docs/SNACK-PLAN.md, `src/games/snack/`, `shared/snack/`).

## The short version

- **Snack Hole played backwards.** You steer a glowing spout ring across a bare map. Every prop of the map is waiting as a faint plot (an outline on the ground). Pass over a plot that fits your spout and the prop rises up out of the ground: a bench, a car, a house, then a skyscraper. Each build gives cash and grows the spout, so bigger plots open up. The round ends on the clock or when everything in reach is built ("Town built!").
- **Same maps, same balance.** Snack Hole's 7 maps and 124 props, its size levels, combo, golden props, helper holes (little spouts), Dash / Vortex / Mega Mouth (renamed), upgrades, Singularity tiers (renamed Big Bang) and Dark Matter tree (renamed Stardust) all carry over number for number. Snack Hole's tested pacing (Tier 10 in about a month at 10 rounds a day) carries over with them.
- **Maths exactly as in Snack Hole now.** Questions from the pupil's own focus (way A, made and marked on the server) at the same three moments: **Extra time!** when the clock hits 0 with plots in reach (+10 s), **Rent day!** on the results card (+25% of the round's cash), and **Buy it!** on every shop buy (right buys it, wrong keeps the cash), with the **Buy max** switch (one question buys as many as you can afford). Five moments make one **brick cart** (Tiny Town's word): 2 points + 1 per right answer.
- **Tiny Town pieces:** Pip the pūkeko (already painted, Bella voice) is the guide; brick carts; a Progress tab column like Tiny Town's "pieces" one. Every round starts on a bare map (James's card).
- **The town comes alive.** Cars, animals and people start as parked plots; once built they drive and wander, so the map you finish is busier than the one you started. (Snack Hole's traffic code, run the other way.)
- **Teacher:** on/off switch, Maths column line, Progress tab "brick carts" and "buildings built", class quests Spout Day / Spout Week, 10 rounds a day with Unlimited today, Double Turns Day and Reset my turns.

## Decisions (James's cards, 20 Dec 2026 NZ)

| Question | Recommendation | James chose |
|---|---|---|
| What should the spout be? | Glowing ring, buildings rise out (exact reverse of the hole, reuses its look and code) | Glowing ring, buildings rise out |
| Should the town stay built between rounds? | Fresh bare map each round, plus a My Town keepsake of the best-built town per map | Fresh bare map each round (no keepsake) |
| Rounds a day | Its own 10 a day (not shared with Snack Hole) | Its own 10 a day |
| Which maps? | Snack Hole's 7 now, new build-only maps as a later expansion | Snack Hole's 7 maps, built up |

My calls (not his goal, so not on cards; say if you want them changed):
- **Copy Snack Hole's engine, don't share it.** `src/games/snack/hole/` is copied to `src/games/spout/town/` and turned around there. Snack Hole is live and James plays it daily; a shared engine with an "eat or build" switch would mean editing a live game from another game's branch (the game guide forbids it) and every Spout Town change could break Snack Hole. Cost: a fix in one doesn't reach the other by itself; the README in the copy lists what was changed so fixes can be carried across.
- **Separate save and progress.** Spout Town has its own save, tiers and achievements; nothing moves between the two games.
- **Name of the prestige:** Singularity collapses everything into a point, so the reverse is a **Big Bang** that pays **Stardust** (same formula and tree as Dark Matter).

## What is reused and what is new

| Part | From | Reused as is | Changed | New |
|---|---|---|---|---|
| Maths moments, questions, marking | Snack Hole (`shared/snack/config.ts`, `server.ts`) | way A from the focus, 5 moments a cart, points 2 + 1/right, `recordMathsAnswers`, Buy max = one question | names: Rent day!, brick cart | |
| Rounds a day | Snack Hole (`ROUNDS_A_DAY`, `snack_round`) | 10 a day, `turnDay`/`turnsLeft`, Unlimited, Double Turns, Reset my turns | id `spout` | |
| Economy, sizes, upgrades, helpers, abilities | Snack Hole `hole/config/balance.ts`, `core/economy.ts` | every number | names and icons (Magnet → Long Spray, Cash Value → Rent, Vortex → Sprinkle Burst, Mega Mouth → Mega Spout, helper holes → little spouts) | |
| Maps and props | Snack Hole `core/mapgen/`, `config/objects.ts` | 7 maps, 124 props, layouts, seeds | map blurbs say "build" | |
| Prestige and tiers | Snack Hole `PRESTIGE`, `DM_UPGRADES`, skins | formula, tier scale x4, size cap, tree caps (James's 20 Dec raises) | Big Bang, Stardust, tree names, spout colours | |
| Round, combo, golden, overtime, results | Snack Hole `core/world.ts`, `round.ts`, `game.ts` | timer, combo, golden x10, round-end bonus, overtime pause | "eat" becomes "build" (see Engine) | |
| Traffic and wanderers | Snack Hole `core/traffic.ts` | paths and movement | movers start parked and start moving once built; built props block walkers (the block map turned round) | |
| Random events | Snack Hole `roundEvents.ts` | timing, chances | Rush → Delivery rush (a convoy drops extra plots), UFO → Sky drop (crates of plots), Stampede → Parade | |
| Casual Tour, Gulpedia, Snack medals | Snack Hole | Tour (no clock), medal rules | Gulpedia → Town Book (what you built), medals → Builder medals | |
| Saves | Snack Hole (`snack_saves.hole` = game's own JSON, 2 s debounce, `holeNumber` for tier/tallies) | same shape and size cap (100 KB) | table names | |
| Achievements | Snack Hole's 11 | same measures and goals | names (below) | |
| Trophy | Snack Hole Cup (stacks on 20 days) | same rule | Spout Town Cup | painted cup |
| Class quests | Snack Day / Snack Week | rules, sizes | Spout Day / Spout Week, sort after Snack's | 2 quest paintings |
| Guide character | Tiny Town's Pip the pūkeko | Pip's painted picture | | ~20 new Bella lines for Spout Town |
| Brick carts | Tiny Town (word, the 5-question cart idea) | the name and five-moment shape | Snack Hole's timing, not a "Get bricks" button | |
| Progress column | Tiny Town ("pieces in biggest town") and Snack Hole ("snack stacks") | column pattern | brick carts + buildings built | |
| Teacher switch, Maths column, hub hooks | Snack Hole migration | pattern | `spout_enabled`, `teacher_set_spout` | |
| Engine visuals | Snack Hole render | ground, props, particles, camera, hole ring | | plot markers (outline + faint ghost, green when it fits, grey when too big), rise-up animation with a pop and sparkle, ring recoloured to a fountain-blue spout with upward spray |
| Credit | Snack Hole by SamadiPour (MIT), CC0 music | licence file, credits | How to play: "Based on Snack Hole by SamadiPour, played in reverse" | |

Not reused from Tiny Town: Little City's engine and bricks-as-currency (James wants Snack Hole's maths, and Little City's renderer can't run Snack Hole's maps).

## Engine: turning the hole round (the careful part)

The original eats in `World.swallow` (`core/world.ts`): a prop that fits drops (`FALLING`), leaves the spatial grid, adds cash, XP and combo. Spout Town keeps the same test ("fits when footprint <= fit x R") and flips what happens:

1. **Start state.** Every map prop starts as a plot (`PLOT`): in the spatial grid for the fit test, not solid, drawn as a flat outline of its footprint plus a see-through ghost of the prop. Map blocks (ponds, roads) stay as they are.
2. **Build.** A plot under the spout that fits goes `RISING` (rises from below the ground over ~0.4 s with a small overshoot and a puff), then `BUILT` (normal solid prop). Cash, XP, combo, golden x10, the event list (`k: 'build'`) are exactly `swallow`'s. Helper spouts build at `roundCashShare` as before.
3. **Movers.** Cars, animals, people, planes start as plots on their path; built, they start moving on Snack Hole's traffic paths. Walkers avoid built solid props (`blocked()` reads built instead of uneaten).
4. **Fit hints.** Plots that fit now glow green; one size up show a dashed outline (next goal); bigger ones are grey. The size ring HUD stays. This is new render work and the main phone-readability risk: check on a phone first thing in stage 1.
5. **Round end.** `snackedOut()` becomes "nothing in reach left to build": early end with the same time bonus, banner "Town built!". 99.95% built = map finished (the existing `MAP_CLEARED_FRACTION`).
6. **Extra time.** Same rule: the clock hits 0 with a plot in reach, once a round, not Tour, not a quit.
7. **Abilities.** Dash as is; Sprinkle Burst (Vortex) builds every fitting plot in range over its duration instead of pulling; Mega Spout (Mega Mouth) widens the ring. Auto toggle kept.
8. **Long Spray (Magnet).** Plots near the ring that fit are built from a little further away (range formula as Magnet), since there's nothing to slide.
9. **Menu bot.** The hub's demo bot builds instead of eats, so the menu background fills up a town.
10. **Camera.** Snack Hole's camera zooms out as the hole grows; built props are tall, so keep Snack Hole's tilt and check tall props don't hide the ring (fade props between camera and ring, as the original does for big props it is about to eat).

Balance: no numbers change. Copy Snack Hole's sim (`npm run sim:tour`) to `sim:spout` and check the clear times match within a few seconds, since the fit test and XP are the same.

## Design (docs/game-guide/1-design.md)

1. **Big goal:** build all 7 maps, fill the Town Book, reach Big Bang tiers; site achievements and the Spout Town Cup.
2. **Season game?** No.
3. **Play a day:** Its own 10 rounds a day (James's card), server-checked by `spout_round`; Unlimited today, Double Turns Day and Reset my turns apply; the shop works with no rounds left. Points stop at 40 a day.
4. **Progress:** five dots (this brick cart) under the size ring; % built on the map; the game's own size goal per map.
5. **Achievements** (mirroring Snack Hole's, same measures and goals; painted art per James's standing rule):

   | Name | For | Measure | Number | Tier |
   |---|---|---|---|---|
   | First Brick Cart | Finish your first brick cart (5 maths moments) | spout_visits | 1 | 1 |
   | Beat the Clock | Win extra time when a round runs out | spout_overtime_maths_right | 1 | 1 |
   | Rent Collector | Win 10 rent days after rounds | spout_bonus_maths_right | 10 | 1 |
   | Smart Builder | Buy 10 things in the shop | spout_shop_maths_right | 10 | 2 |
   | Time Keeper | Win extra time 25 times | spout_overtime_maths_right | 25 | 2 |
   | Master Builder | Buy 50 things in the shop | spout_shop_maths_right | 50 | 3 |
   | Busy Builder | Finish 25 brick carts | spout_visits | 25 | 2 |
   | Daily Builder | Finish a brick cart on 10 different days | spout_days | 10 | 3 |
   | Big Bang! | Make your first Big Bang | spout_bangs | 1 | 2 |
   | Star Maker | Reach Big Bang tier 5 | spout_tier | 5 | 3 |
   | Whole New Universe | Reach Big Bang tier 10 | spout_tier | 10 | 3 |

   Trophy: **Spout Town Cup**, a brick cart finished on 20 different days.
6. **Home card:** a toy town street at golden hour with a blue spout ring and a house rising out of the ground in a puff of sparkles, half the street still faint outlines (Snack Hole's home card scene, reversed).
7. **Guide for new players:** 4-card welcome read by Pip in Bella's voice (steer the spout, build what glows green, grow to build bigger, answer to buy and win extra time), Skip, "Replay the guide" in How to play; Pip's first-round tips ("Green plots fit!", "Too big? Grow first.").

   | Moment | Why a child gets stuck | Fix |
   |---|---|---|
   | First seconds on a bare map | doesn't know what to steer to | green glow on fitting plots, Pip points the first one out |
   | A big grey plot | tries and nothing happens | grey + "Grow first" bump, size ring shows next level |
   | Shop question wrong | thinks the cash is gone | "Not bought. Your cash is safe. Tap again." (Snack Hole's line) |

8. **Learning design:** maths at decision points only, never mid-steer (Snack Hole's rule); shared question pop-up with Help me and Hear it; wrong answers shown; nothing ranks by maths.

## Server, data and cost

Function `spout` (rules in `shared/spout/server.ts`, copied from `shared/snack/` with the id, tables and moment names changed; its tests copied and cut to 5). Migration (number from `scripts/migration-numbers.mjs` on the build day): `spout_saves` (`town` = the game's own JSON + tallies + `bangs`, `tier`), `spout_visits`, `spout_enabled`, `teacher_set_spout`, `spout_round`, hub hooks, `UNLIMITED_GAMES` + `teacher_set_unlimited_today()`, 11 achievements, the cup, Progress tab block, class quests and watcher trigger, `pulse_plays` only if points rows aren't one per cart (they are, as Snack Hole). Same request pattern as Snack Hole (save every 2 s of change and at round end), so the same cost.

## Art and voice (docs/SPOUT-ART-PLAN.md at build time)

Home card, 7 map postcards (built-up towns, not Snack Hole's), shop icons (repaint the ones that show a hole; keep emoji fallback as `hole/art.ts` does), Spout Town Cup (3 metals), 11 achievement pictures, 2 quest pictures. Pip reused. One try per picture, repaint weak ones, on JamesGaming via Remote Control (check first if it's the school day). ~20 Bella clips for Pip's Spout Town lines.

## Tests

5 (game-guide rule): server rules (cart of 5, Buy max one question, round allowance), save size/tier copy, plot build state change, fit hint colours, voice lines. Database test on a scratch copy.

## Stages

| Stage | What | Live? |
|---|---|---|
| 1 | Copy the engine to `src/games/spout/town/`, turn eat into build (Engine 1-10), fit hints, phone check, sim check | no |
| 2 | Server, migration, 5 tests, database test | no |
| 3 | Page: full window, hub buttons, Pip's guide, How to play + credit, question pop-up, Bella clips | no |
| 4 | Paintings (all of the art list) | no |
| 5 | Merge with the code switch off, check, switch on; quests, Pulse dashboard row, What's new | yes |

Preview at build time: `PREVIEW=spout npx vite --config vite.game-preview.config.ts`.
