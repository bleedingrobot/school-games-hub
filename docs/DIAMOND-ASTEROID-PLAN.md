# Diamond Drop: Asteroid Mine (expansion plan)

*Drafted 17 Dec 2026 (NZ) after James asked for more Diamond Drop. Offered on a question card with Burrow Boss, Jeweller's Bench and Dig Pet; Asteroid Mine was the recommendation. It's the fourth part of Diamond Drop, after the Levels, [Monster Dig](DIAMOND-MONSTERS-PLAN.md) and [Fossil Dig](DIAMOND-FOSSILS-PLAN.md). Built on [DIAMOND-RULES.md](DIAMOND-RULES.md). Sunken Treasure ([DIAMOND-TREASURE-PLAN.md](DIAMOND-TREASURE-PLAN.md)) is NOT built (James, 4 Dec 2026), so Asteroid Mine takes levels 31-40.*

**Status: James OK'd 17 Dec 2026 NZ ("Do all these options"); built on branch `diamond-asteroid` (migration `20261217071618_diamond_asteroid.sql`), waiting for review. Paintings not made yet (prompts in [docs/diamond-asteroid-art/](diamond-asteroid-art/)); the game draws stand-ins until they arrive. Rules: [DIAMOND-RULES.md](DIAMOND-RULES.md#the-asteroid-mine-levels-31-to-40).** *(rec)* marks a recommended choice James hasn't confirmed.

## The short version

- Passing **bed 30 (The Bone Heart)** at any time, kept for good, opens a fourth tab on the depth gauge: **Asteroid Mine**, levels 31 to 40. The claw is on a little mining ship parked on an asteroid.
- Same one button, Drop. What's new is that **things move**: space rocks drift slowly across the field, a few spin round a big rock in a ring (orbits), and on later levels a **meteor shower** sweeps through every 20 seconds and knocks loose rocks about. Timing the drop matters more than in the other parts.
- **Low gravity**: everything reels up 25% faster than its weight would on Earth *(rec)*, which makes up for the moving targets.
- **Space finds** are buried like gems: 12 kinds of meteorite and space crystal, each new kind goes in the **Star Chart**, a book kept for good. A **Shooting Star** (1 in 80 per find spot) is the shiny.
- **All maths is the pupil's own ladder**: a grabbed find may **wobble loose** (Hold on!), the same question maker, cap (6 a go, 8 on level 40) and marking as gems, monsters and bones. No new question kinds.

## The 12 space finds

| # | Find | Tier | From level |
|---|---|---|---|
| 1 | Iron meteorite | common | 31 |
| 2 | Moon glass | common | 31 |
| 3 | Stardust clump | common | 32 |
| 4 | Comet ice | common | 33 |
| 5 | Mars rock | uncommon | 34 |
| 6 | Pallasite (gem meteorite) | uncommon | 35 |
| 7 | Saturn ring shard | uncommon | 36 |
| 8 | Glowing space crystal | uncommon | 36 |
| 9 | Nebula opal | rare | 37 |
| 10 | Black hole pearl | rare | 38 |
| 11 | Sun fragment | rare | 39 |
| 12 | The Star Heart | super rare | 40 only, sits deep like the Heart Diamond |

Finds pay coins by tier (5, 10, 20, 40). Duplicates pay coins too. The Star Chart shows each one with a short real space fact (for example "Iron meteorites are mostly iron and nickel").

## The asteroid levels

| Level | Place | Time | Goal (simulator to tune) | Moving things |
|---|---|---|---|---|
| 31 | Launch Pad Rock | 70 s | 3 finds | slow drift |
| 32 | Moon Dust Plains | 70 s | 4 finds | drift |
| 33 | Comet Tail | 75 s | 4 finds | drift + 1 orbit ring |
| 34 | Red Planet Rubble | 75 s | 5 finds | drift + orbit |
| 35 | Crystal Asteroid | 80 s | 5 finds, 1 uncommon | 2 orbit rings |
| 36 | Ring Belt | 80 s | 5 finds, 2 kinds | orbits + first meteor shower |
| 37 | Nebula Cloud | 80 s | 6 finds | showers |
| 38 | Black Hole Edge | 85 s | 6 finds, 1 rare | finds drift slowly towards the middle |
| 39 | Solar Flare Zone | 85 s | 7 finds | showers + orbits |
| 40 | The Star Heart | 90 s | bring up the Star Heart | big rocks orbit round it; drop through a gap |

- Gems, sacks, rocks and crabs (as space slugs) still appear. Stars: 1 pass, 2 with 15 s left, 3 for also getting every kind buried that go.
- One new level a day on its own date. Replays any time. The anti-reroll rule (PRs #887, #1121) applies.
- **New Season** sends Asteroid Mine back to level 31. The way in and the Star Chart are kept for good.
- Moving things come from the level's seed and the tick count, so the server replay gets the same positions as the pupil's screen (needed for marking, like the crabs today).

## Shop (asteroid levels only) *(rec)*

| Boost | What it does | Price |
|---|---|---|
| Tractor Beam | the first wobble each go comes up anyway | 25 + 5 × level |
| Star Scanner | shows which finds are buried this go | 20 + 5 × level |

## Rewards *(rec)*

- Achievements: First Meteorite, Half the Chart (6 kinds), Full Star Chart (12), Shooting Star, Star Heart, Shower Dodger (pass a shower level without missing a drop), Space Ace (all 10 levels at 3 stars).
- **Star Chart trophy**: bronze 4 kinds, silver 8, gold 12.
- Claw looks at 4, 8 and 12 kinds: Rocket claw, Laser rope, Comet trail.
- A picture for a full Star Chart.

## Server and data

- Same `diamond` function and replay. Levels 31-40 accepted; `canStart` checks the way in (best bed 30 ever, kept in `lifetime`).
- Save: `rocks` (this season: deepest, date, stars), `lifetime.space` (find id -> count, first date), `lifetime.shootingStars`.
- New random stream `STREAM.space` so gem, monster and fossil parts of fields don't change. Movement uses `STREAM.drift`.
- Migration: measures in `diamond_counts`, 7 achievements (each with `how` and `tier`), trophy, picture. The `diamond_levels` level check must allow 31-40 (Monster Dig hit this, PR #833). Update the row count in `progress_access.test.sql`.
- Teacher: no new switch; Diamond Drop's switch and the unlimited switch cover it.

## Art (painted on JamesGaming, one try per picture first, then repaint only weak ones)

- 10 level backdrops (full-screen mirrored background, PR #1158), 12 find sprites + Shooting Star, the Star Heart, drifting rock sprites (small/big), meteor streak, space slug, the mining ship claw top, the Star Chart page, trophy, full-chart picture, 3 claw looks.
- Prompt lesson from Monster Dig: say what IS in the picture, never what to leave out.

## Stages

1. Rules and simulator: `space.ts`, moving things (drift, orbit, showers) in engine + replay, finds, wobble, boosts, tests, `diamond:sim` tuning.
2. Screens: Asteroid Mine tab and gate, levels drawn with movement, wobble pop-up, Star Chart.
3. Server and migration: function, achievements, trophy, DB test.
4. Hub fit: Shop, claw looks, How to play, What's new, Nugget lines, rules doc.
5. Art painted on the PC, then go live.

## Open questions for James

1. ~~Which expansion~~ All four, James 17 Dec 2026.
