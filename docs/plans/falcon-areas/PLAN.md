# Falcon Flight: the Far Islands (7 new areas)

Status: planned 17 Dec 2026 NZ from James's votes; building stage by stage (branch `claude/project-thread-myaymv`). A.1-A.5 done; next A.6 (art and music).
**A.1 done** (17 Dec): engine, 7 robots, robots from below, 7 hazards (each warns 1 s first), 7 boss moves, waves 13-40 in
sectors 4-10, Far Islands unlock, server replays 13-40, the bot clears all 40 waves in the sim; stand-in drawings and a plain
list of the Far Islands areas on the map (A.2 makes them proper); Bella clips for the new wave names and lines.
**A.2 done** (17 Dec): Far Islands map page with a Home/Far switch (locked areas say which boss opens them), Kea's hints for each new
robot and hazard (once, from what is cleared), boss cheers, an area story line on each area's first wave, clearer stand-in drawings
(`spritesFar.ts`), expected painting names in art.ts, a What's new line, Bella clips.
**A.3 done** (17 Dec): Rocket pods (4th special, 2/4/6 rockets, splash on robots), Star magnet (loose stars drop from pops, pulled in
from a growing radius), Tail gun (fires down), 7 paint jobs (won by beating each boss, picked free in the Hangar), all opening with the
Far Islands; old saves load with defaults; the server replays flights with them.
**A.4 done** (17 Dec): Boss Rush and Endless Skies (`shared/falcon/modes.ts`), open once the Swarm Queen is beaten, from a Modes panel
on the Far Islands map. Boss Rush: all 10 bosses on one shield, a supply crate (maths) between bosses; finished or limped; best time
kept. Endless Skies: a sky made from the run's seed (nothing the server can't repeat), busier with faster shots each minute, a maths
checkpoint every minute (right: +30 shield and bonus stars; wrong: nothing lost), up to 10 minutes. Both are a go from the day,
replayed by the server (wave 'rush' / 'endless', outcome 'finished' or 'limped': migration `20261217184842_falcon_modes.sql`), pay
stars like replays (a first Boss Rush finish in full), honour Gentle and the maths switch (maths off: no crates or checkpoints).
Saved for A.5 in `falcon_saves.progress`: `modes.rush { goes, finished, best (steps), bosses }`, `modes.endless { goes, best
(seconds), checkpoints }`, `farPopped` (Swarm popped in waves 13-40, counted from A.4 on). Kea lines with Bella clips.
**A.5 done** (17 Dec): migration `20261217185514_falcon_rewards.sql`. 10 achievements (sorts 13-22): falcon-octopus, -kite, -walrus,
-drill, -crane, -owl, -swarm-queen (each = that boss's wave cleared, measures `falcon_boss_16`..`_40`), falcon-all-waves (`falcon_waves`
goal 40), falcon-far-gold (`falcon_far_golds` goal 10, waves 13-40), falcon-far-popper (`falcon_far_popped` 1000). 3 trophies from the
`falcon_save_trophies` trigger (once, only when the feat comes true in that save): falcon-queen (wave 40 cleared), falcon-far-ace (gold
on all 28 waves 13-40), falcon-boss-rush (`modes.rush.finished` > 0). **Home meaning kept:** `falcon_golds` (Gold Wings, goal 12) and
the Golden Falcon trophy now count golds on waves 1-12 only; wheels-up, the three boss achievements and Falcon Flight Trophy already
named their waves. Nothing dropped or revoked. The three trophy ids are in `TROPHY_ART` (src/avatar/paintedArt.ts); the code shows
the drawn stand-in until `src/avatar/art/trophies/<id>-<bronze|silver|gold>[-small].webp` exist (A.6 paints them).

Vote page: https://claude.ai/artifact/WqiS87HRQABAfeJgyAmwqh (picks in its db `votes`).
James's picks (17 Dec, 5:31pm NZ): YES to everything below. NO Daily Sky. "Two new waves a day in holidays" not voted: not built.
Endless Skies: James added "add maths checkpoints".

Base game: docs/FALCON-PLAN.md, contract docs/plans/falcon/CONTRACT.md. The first 12 waves, their medals, stars, achievements
and trophies stay exactly as they are. The engine stays deterministic (no trig, no random, no Date) because the server replays
every flight; every new thing goes through the same replay.

## What is being added

**Unlock.** Beating the Scrap King (wave 12) opens the Far Islands map (a second map page; a button switches between Home
Islands and Far Islands). Each area opens when the boss before it is beaten. One new wave a day stays the rule.

**Seven areas, 28 waves (13-40), 3 waves + a boss each.** Each area: its own palette/ground strip, one new robot, one hazard
(always flashes before it acts, never unfair), one boss with a special move, and a plane paint job for beating the boss.

| # | Area | Waves | New robot | Hazard | Boss | Paint job |
|---|------|-------|-----------|--------|------|-----------|
| 4 | Kelp Coast | 13 Kelp Shallows, 14 Whale Road, 15 Shipwreck Reef, 16 Boss | Bubble Sub (ground: surfaces, ring of bubbles, dives; only hittable while up) | Whirlpools (pull the plane gently) | Iron Octopus: arms rise one at a time, then the head | Ocean blue |
| 5 | Thunder Plains | 17 Storm Front, 18 Hail Alley, 19 Lightning Field, 20 Boss | Spark Kite (zigzag, crackle trail that hurts) | Lightning column (flashes 1 s, then strikes) | Storm Kite: drops lightning lines | Storm stripe |
| 6 | Frozen South | 21 Pack Ice, 22 Penguin Point, 23 Ice Shelf, 24 Boss | Ice Skater (ground, slides fast side to side) | Slippery wind (sideways push band) | Walrus Plough: slides side to side, snowball spray | Snow white |
| 7 | Red Canyon | 25 Dust Devils, 26 Canyon Run, 27 Oasis Raid, 28 Boss | Burrower (pops out of the sand, fires once, hides) | Dust devil (moving spinning column that pushes) | Sand Drill: dives under, bursts up elsewhere | Desert sand |
| 8 | Scrap City | 29 Conveyor Yard, 30 Smelter, 31 Robot Rail, 32 Boss | Fix-it Drone (heals hurt robots near it) | Chimney sparks (rows of sparks rise after a flash) | Mega Crane: wrecking-ball swing | Scrap rust |
| 9 | Moonlight Bay | 33 Moonrise, 34 Searchlights, 35 Comet Trail, 36 Boss | Lantern Drone (lights the dark around it) | Searchlights (flying through one calls extra drones) + dark | Owl-bot: hides, eyes show, then swoops | Night glow |
| 10 | Swarm Sky Fortress | 37 Cloud Docks, 38 Gun Deck, 39 Engine Room, 40 Final boss | Shield Bot (shields robots near it until popped) | Cannon rows (flash, then a line of shots) | Swarm Queen: 3 forms (shielded, spinning, fast); beaten = Swarm turns friendly | Royal gold |

Some robots in later areas come from **below** (the reason for the tail gun).

**Gear (Hangar, one maths question per buy, as now).** Rocket pods (special slot, 3 levels: 2/4/6 rockets, strong vs bosses);
Star magnet (new slot, 3 levels, pulls stars from further); Tail gun (new slot, 2 levels, fires backwards). Paint jobs: looks
only, won by beating each new boss, picked in the Hangar (no question).

**Kea.** New lines per area: a hint the first time each new robot and hazard appears, a cheer after each boss, a story beat
per area (the Swarm flees, the Queen, the happy ending). Recorded in Bella's voice (scripts/voice-clips.py).

**Modes (open after the Swarm Queen).**
- Boss Rush: all 10 bosses in a row with one shield; a supply crate between bosses (maths); best time kept.
- Endless Skies: never-ending flight mixing robots from every area, harder each minute; best distance kept. **Maths
  checkpoints** (James): every 60 seconds a checkpoint gate pauses the flight for a ladder question; right = shield top-up and
  a star bonus, wrong = no bonus (never a penalty), then fly on.
Both count as goes (same daily allowance) and are replayed by the server like waves.

**Rewards.** 10 achievements: beat each of the 7 new bosses, clear all 40 waves, gold on 10 Far Islands waves, pop 1,000
Swarm robots in the Far Islands. Trophies: Swarm Queen's Crown (beat the Queen), Far Islands Ace (gold on all 28 new waves),
Boss Rush Champion (finish Boss Rush). Painted trophy art.

## Stages

- **A.1 Engine and waves.** shared/falcon: 7 enemy kinds, 7 hazards, 7 bosses (special moves), 28 wave scripts, sectors 4-10,
  "from below" spawns, Far Islands unlock in collection.ts, server accepts 13-40, bot clears every new wave (sim), tests folded
  to stay under the 650 cap.
- **A.2 Screens.** Far Islands map + switch, stand-in drawings for every new robot, boss and hazard, area palettes, Kea lines +
  voice clips, What's new line.
- **A.3 Gear.** Rocket pods, star magnet, tail gun, paint jobs (engine + Hangar + save).
- **A.4 Modes.** Boss Rush and Endless Skies with maths checkpoints (engine, server replay, screens, saves).
- **A.5 Rewards.** Migration: 10 achievements, 3 trophies, counts for the new modes; Pulse unaffected (still falcon_runs).
- **A.6 Art and music.** docs/falcon-art additions (7 ground strips, robots, bosses, hazards, paint jobs, 3 trophies, Far
  Islands map, area music), painted on JamesGaming, one try each.
