# Diamond Drop: Burrow Boss (expansion plan)

*James, 17 Dec 2026 NZ: "Do all these options" (Asteroid Mine, Burrow Boss, Jeweller's Bench, Dig Pet). Built on [DIAMOND-RULES.md](DIAMOND-RULES.md). All maths comes from the pupil's own ladder (the same question maker as Hold on!). (rec) = Claude's call, James can change it.*

**Status: built on branch `diamond-boss` (migration `20261217073130_diamond_boss.sql`), waiting for review. Paintings not made yet (prompts in [docs/diamond-boss-art/](diamond-boss-art/)); the game draws stand-ins until they arrive. Rules: [DIAMOND-RULES.md](DIAMOND-RULES.md#burrow-boss-fights-101-to-104).**

## The short version

- **Four bosses**, one at the bottom of each part of Diamond Drop. A boss opens for good once the pupil has passed that part's last level (in any season):
  | Boss | Opens after | Where |
  |---|---|---|
  | Grumble the Giant Mole | level 10 (The Diamond Heart) | Levels tab |
  | Queen Wriggla, the cave worm | cavern 20 (The Monster Heart) | Monster Dig tab |
  | Old Bonejaw, the fossil dragon | bed 30 (The Bone Heart) | Fossil Dig tab |
  | The Meteor Mole King | level 40 (The Star Heart) | Asteroid Mine tab |
- A **boss lair** is a stone at the bottom of that tab's depth gauge, with a boss face.
- **The fight**: the boss tunnels slowly side to side across the field (like a big crab). It has **3 glowing weak spots**. Drop the claw onto a weak spot and it's a **Strike!**: a ladder question pops up (clock stops). Right = a big hit (the spot cracks). Wrong = the boss shrugs it off and the spot moves. Hitting the boss anywhere else just bonks off.
- Bosses have 6, 8, 10 and 12 hits of health (rec). Every few seconds the boss **kicks up rocks** into the field that get in the claw's way; clear them by grabbing them (as now).
- 90 seconds a fight. Win = boss runs off dizzy and drops a **Boss Chest**. Lose = keep 12% of chest coins, try again.
- **Question cap: 12 a fight** (rec). After that the claw still hits, and each hit on a weak spot counts as a hit without a question, so a weaker pupil can still finish.
- **One win a day per boss counts** (NZ date) for coins and the chest. Rematches any time just for fun and for a faster time.

## Rewards (rec)

- Boss Chest: coins (100, 200, 300, 400), plus first win: that boss's **claw look** (Mole Paw, Worm Hook, Dragon Talon, Meteor Grabber).
- **Boss Hall**: a page of the 4 bosses, beaten or not, wins count, best time.
- Achievements: Boss Beater (first win), Mole Mauler, Worm Wrangler, Dragon Tamer, Mole King Crusher, Speed Strike (beat any boss with 30 s left), All Four Bosses.
- **Boss trophy**: bronze 1 boss, silver 3, gold 4.

## Server and data

- Same `diamond` function and replay. Boss levels are their own ids (101-104, rec) so they never clash with digging levels 1-40. `canStart` checks the part's last level passed ever (lifetime).
- Save: `lifetime.bosses` (boss id -> wins, best seconds, last win date).
- Boss movement, weak spot places and rock kicks all come from the fight seed and tick, so the server replay matches the screen.
- Migration: measures in `diamond_counts`, achievements (each with `how` and `tier`), trophy. `diamond_levels` level check must allow boss ids. Update the row count in `progress_access.test.sql`.

## Art (painted on JamesGaming, one try per picture first)

- 4 boss sprites (front + dizzy), weak spot glow, 4 lair backgrounds (full-screen mirrored), Boss Hall page, 4 claw looks, trophy.

## Stages

1. Rules + simulator: `bosses.ts`, boss movement, weak spots, rock kicks, Strike questions, tests, sim tuning (a Year 3 bot should win Grumble in 2-3 tries).
2. Screens: lair stones on the gauge, fight screen with boss health bar, Boss Hall.
3. Server + migration.
4. Hub fit: How to play, What's new, Nugget lines, rules doc.
5. Art, then live.
