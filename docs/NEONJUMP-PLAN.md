# Neon Jump: plan

*Name **Neon Jump** (James picked it on a question card, 29 Nov 2026; id `neonjump`, CSS prefix `.nj-`). The robot hero is **Bit Bot**. James, 29 Nov 2026 NZ: "Plan a side scrolling platformer game. This style of art. Robot theme. Plan only at this stage, show me some art, use gaming pc etc. 10 levels that get harder, items to collect on the levels." Then: "Follow the full screen, flash animations etc rules, read the new game guide." Style: his two pictures (glowing magenta and cyan circuit lines on black, geometric neon robots made of glowing cubes).*

**Status: R1 to R6 built 29 Nov 2026 NZ in one PR (James: "Build it"), on for pupils (code switch on, class switch on for every class to start). Build contract: [plans/neonjump/CONTRACT.md](plans/neonjump/CONTRACT.md). Final art (25 paintings, home card, 2 quest paintings) and music (game-neonjump.mp3, game-neonjump-boss.mp3) painted on the gaming PC the same day. James added: more achievements (15), the Neon Jump Trophy (beat Mega Core), a "Fastest robots" board and the class quests Daily Jump / Neon Week.**

**Built differently from this plan:** doors give the time bonus only (all lanes the same shape, no geometric shortcut); when the boss questions run out or maths is off, the boss pad drops the shield with no question so nobody gets stuck; level 5 has no pistons, level 7's magnet rails are moving platforms, Mega Core's phases are movement, falling bolts and a lit floor; the first fall in level 1 still costs 3 s; levels were tuned by the bot, not yet by children.

## The short version

- **Run and jump.** A small neon robot runs right through a glowing circuit-board world inside a giant computer: run, jump, double jump (from level 2), wall jump (level 6). Arrow keys or A/D + Space; big on-screen buttons on iPads and phones.
- **No game over.** Falling or bumping an enemy costs **+3 seconds** and Bit Bot beams back in at the last charging station. Everyone reaches the end. The clock counts up and the time earns bronze, silver or gold (Toon Flap and Marble Rush rules).
- **Charging stations** (checkpoints): the clock stops and a maths question from the pupil's own focus pops up. Right: **3 seconds off** and a burst of sparks. Wrong: nothing lost, the right answer shows with its reason.
- **Answer doors** from level 3: a sign shows a quick question, then 2 or 3 glowing doors with numbers. The right door opens a **shortcut** with extra items; a wrong door is just the long way round.
- **Items to collect** on every level: energy bits (lots), 3 hidden data chips, and 1 golden gear in the hardest spot. Bits and gears buy looks for Bit Bot in the **Workshop** (visor colours, antennas, light trails). Looks only, no power, so nothing piles up into an unfair edge.
- **10 levels that get harder**, each with one new thing (moving platforms, lasers, conveyors, fans, a dark maze), a mini boss on level 5 and the big boss on level 10. The **platforming** gets harder; the **maths doesn't**, because it always comes from the pupil's own focus.
- **Full window and flashy from the first screen:** neon glow, 3-layer parallax, particles on every pickup, screen shake on boss hits, a light trail on double jumps, a big level-clear burst (section 6).
- **Server in charge** (older route, way A): physics is pure and replayable in `shared/neonjump/`; the server makes and marks every question and replays the run's inputs before saving a time.
- **Easy maths group** (`group: 'easy-maths'`), for Years 3 to 6.

## Decisions (question cards)

| Question | Recommendation | James chose |
|---|---|---|
| Name | Bit Bot | Neon Jump (game); the robot stays Bit Bot |
| How levels open | Finish one to open the next, no daily lock (replays always free) | One new level a day (like Toon Flap); replays free |
| Boss fights | Answer to drop the boss's shield, then jump on its glowing core (3 hits) | |

## 1. How a level plays

1. Pick a level on the **map**: a glowing circuit trace with 10 chips along it (level 1 open; finishing a level opens the next one **from the next NZ day**, at most one new level a day, like Toon Flap's `opensTomorrow`; replays always free).
2. "Press a key to start." Bit Bot powers up with a flash; the clock starts on the first move, so nobody loses time reading.
3. Run right. Platforms, gaps, enemies and items. The camera leads a little ahead of the robot.
4. **Bump** (fall into a gap, touch an enemy or a laser): Bit Bot breaks into pixels, +3 s, and beams back in at the last station. Items already picked up stay picked up.
5. **Stomp** a drone from above: it pops into sparks and drops 5 bits.
6. **Charging station**: Bit Bot docks, the clock stops, the shared question pop-up (`QuestionModal`, ready to type, 1 to 4 keys) shows. Right: "Charged! 3 seconds off". Wrong: the answer and its reason. Then run on.
7. **Answer door** (level 3 on): a floating sign shows a quick question about 3 seconds before the doors. The first door Bit Bot runs into is the answer: right opens the shortcut (bits + a faster way), wrong just opens the normal path.
8. **Finish**: the exit portal. Time = running time + bumps − station and door bonuses. Medal, best time, items found ("Bits 84/100 · Chips 2/3 · Gear ✓"), "Next level".

**Why no game over:** a 9-year-old on a Chromebook trackpad loses lives fast, and a game-over screen ends the maths too. Beam-back keeps every pupil reaching the stations and the end; the challenge is the time, the items and gold.

**Gentle mode** (per pupil, any level): 80% speed, wider landing edges (coyote time doubled). Finishing counts and opens the next level; gold needs normal mode.

**Physics** (all numbers in `shared/neonjump/config.ts`): fixed step 1/60 s; a run is a list of input changes (step number + which buttons are down), so a 90-second level is a few hundred numbers. Coyote time and jump buffering (a jump pressed just before landing still counts) so it feels fair. Tile-based levels (a 32 px grid in level files), Canvas 2D (no three.js) so it loads fast on Chromebooks; drawing never changes the physics.

## 2. The 10 levels

Numbers are starting values for the simulator (`scripts/neonjump-sim.mjs`) to tune. "Stations" are the maths checkpoints.

| # | Name | Length | Stations | Doors | New thing |
|---|---|---|---|---|---|
| 1 | Boot Up | 45 s | 2 | none | Run and jump (the guided first go). Wide platforms, no enemies |
| 2 | Data Stream | 55 s | 2 | none | Double jump, wider gaps, first slow drones |
| 3 | Byte Bridges | 60 s | 3 | 1 (2 doors) | Moving platforms; first answer door |
| 4 | Laser Lanes | 65 s | 3 | 2 (2 doors) | Laser gates that blink on and off to a beat |
| 5 | Glitch Factory | 70 s | 3 | 2 (2 or 3 doors) | Conveyor belts, pistons; **mini boss: the Glitch King** (a big drone) |
| 6 | Firewall Falls | 75 s | 3 | 2 (3 doors) | A climb upwards: wall jumps and springs |
| 7 | Magnet Mines | 75 s | 4 | 3 (3 doors) | Falling blocks and magnet rails that carry you |
| 8 | Cloud Server | 80 s | 4 | 3 (3 doors) | Fans that push you, platforms that crumble |
| 9 | Virus Maze | 85 s | 4 | 3 (3 doors) | Dark level: Bit Bot's visor lights a circle; a slow glitch wall follows you |
| 10 | The Core | 100 s | 4 | 4 (3 doors) | Everything, then **the big boss: Mega Core** (giant robot made of glowing cubes) |

**Bosses:** the boss's shield glows; a station appears in the arena. Answer right and the shield drops for 6 seconds: jump on the glowing core. 3 hits wins (Glitch King) or 5 hits over 3 phases (Mega Core: arms of cubes swing, then it throws cube blocks, then the floor lights up in safe and unsafe squares). A wrong answer just means wait a few seconds for the next question; the boss never wins, it only costs time. Each hit: screen shake, cube shards fly, a slow-motion flash on the last hit.

**After level 10:** **Overclock** versions of all 10 (faster, extra enemies, new gold times) open one at a time, and a **Daily Run** (one short mixed level a day, best time on a class board of times, never of maths).

## 3. Items to collect

| Item | How many | Where | What it's for |
|---|---|---|---|
| Energy bit (cyan battery) | ~100 a level | along the path, in arcs over gaps, from stomped drones | spending in the Workshop; "% collected" on the level card |
| Data chip (magenta card) | 3 a level | hidden: above the screen, behind a fake wall, down a risky drop | the "3 chips" badge on each level; all 30 opens a secret robot |
| Golden gear | 1 a level | the hardest spot or the shortcut behind an answer door | rare Workshop parts |
| Power core (star crystal) | 1 a level, on some levels | before a hard bit | 8 s of shield (one free bump) |

Items picked up count only when the server replays the run and finds the robot really touched them (the browser sends inputs, not a list of items).

**Workshop:** spend bits and gears on looks: 8 visor colours, 6 antennas, 6 light trails, 4 body shells. Prices tuned by the simulator so a steady pupil buys something new every 2 or 3 sessions. All 30 chips unlocks **Glitch Bot** (a purple glitchy look); all 10 golds unlocks **Gold Bot**.

## 4. Maths (docs/game-guide/4-maths.md, way A)

- Questions come only from `makeFocusPack` on the server, read through `space_maths_context(player)`, stored in `neonjump_questions` (pupils can't read it), sent with `publicQuestion()`, marked by the server, claimed once, recorded with `recordMathsAnswers(…, 'neonjump')`. Copy Toon Flap and Marble Rush.
- **The maths is the move:** stations give the time bonus, doors give the shortcut, the boss shield only drops on a right answer. No give-away choices; only the first answer counts.
- Answer doors use multiple choice (2 or 3 numbers); stations follow the class's multiple-choice switch. Every ladder kind shows in `QuestionModal` (fractions, decimals, words, `choiceLabels`); doors fall back to a station-style pop-up for any question that can't fit on a door (labels too long), so every ladder skill works.
- A wrong answer always shows the right one with its reason (and Help me where the ladder has it).
- One test runs every `LADDER` skill through the game and checks the server can mark it (copy `shared/archery/server.test.ts`).
- Add "Neon Jump" to `LADDER_GAMES` in `src/pages/SkillMap.tsx`.

## 5. Design answers (docs/game-guide/1-design.md)

1. **Big goal:** beat Mega Core (level 10, two weeks at the earliest with one new level a day), then gold everywhere, all 30 chips, Overclock. About 3 to 4 weeks at 3 to 4 days a week (simulator to check).
2. **Season game?** No: nothing piles up into power; looks only.
3. **Play a day:** **one new level a day** (James, 29 Nov 2026): the server opens the next level on the NZ day after the last one was first finished (copy `opensTomorrow` in `shared/toonflap/collection.ts`); the map shows "Opens tomorrow" on it. Replays unlimited; hub points stop at 40 a day as usual; Workshop bits from replays capped at 300 a day so it can't be farmed. Added to `UNLIMITED_GAMES` and `teacher_set_unlimited_today()`: on an "Unlimited today" day the next level opens straight away. The 10 levels take at least 10 school days.
4. **Progress bars:** the circuit-trace map lights up as levels are finished; a `LevelBar` for chips found (x/30).
5. **Achievements:**

   | Name | For (pupil words) | Measure | Number | Who gets it | Kept at New Season |
   |---|---|---|---|---|---|
   | Powered Up | Finish level 1 | levels finished | 1 | almost everyone, day one | yes |
   | Bug Squasher | Stomp 25 drones | drones stomped | 25 | most, first week | yes |
   | Glitch Fixer | Beat the Glitch King | level 5 finished | 1 | most, in 2 weeks | yes |
   | Core Crusher | Beat Mega Core | level 10 finished | 1 | about half, in a month | yes |
   | Chip Hunter | Find 15 data chips | chips | 15 | steady players | yes |
   | Full Memory | Find all 30 data chips | chips | 30 | a few | yes |
   | Gear Head | Find 5 golden gears | gears | 5 | steady players | yes |
   | Clean Code | Finish a level with no bumps | clean finishes | 1 | many | yes |
   | Gold Circuit | Gold on all 10 levels | golds | 10 | a few | yes |

6. **Home card:** a small friendly robot with a cyan visor leaping between floating neon circuit platforms, batteries and gears floating, neon skyline behind; dark calm sky at the top, no text. (Painted as concept: [neonjump-art/concept/concept-8-home-card.webp](neonjump-art/concept/concept-8-home-card.webp).) Note: the home card house style is a bright storybook landscape; this game's card stays neon to match the game (James's style pictures).
7. **Guide for new players:** a small hologram helper, **Pixel**, talks in a speech bubble (Bella's voice).

   | Moment | What the game does | Why a child gets stuck | Fix |
   |---|---|---|---|
   | First screen | Level 1 only, glowing | Doesn't know what to press | Pointing hand on level 1, "Tap to play" |
   | First second of level 1 | Robot waits | Doesn't know the keys | Pixel shows → and Space (or the on-screen buttons) and waits for the first move |
   | First gap | Gap is wide and shallow, can't fail | Jumps too late | Glowing arrow on the jump spot; falling here beams back with no time lost the first time |
   | First station | Clock stops, question | Thinks the clock is running | "The clock is stopped. Take your time." |
   | First door (level 3) | Sign then doors | Doesn't link the sign to the doors | Doors pulse; Pixel: "Run into the door with the answer" |
   | First drone | Drone moves slowly | Walks into it | Pixel: "Jump on top of it!" |

   Next-step line on the map always shows one action ("Find the 3rd chip in Byte Bridges", "Gold on Laser Lanes needs 58 s"). First-time tips for the Workshop, gentle mode and doors. "Replay the guide" in How to play.
8. **Learning design:** maths is the move (above); help follows results through the shared pop-up and Help me; pacing: the clock stops during questions, the hold after a right answer is under 1.5 s; no maths results shown to classmates, the class board is times only.

   | Mistake | Its choice | "Why" line | What the picture does |
   |---|---|---|---|
   | Comes from the ladder skill | the pack's wrong choices | the ladder's reason line | Help me picture where the skill has one |

**Lesson fit:** a level is 1 to 2 minutes, so a 10 to 15 minute sitting is 5 to 8 levels or replays, saved as each level ends. First 5 minutes: guided level 1, then level 2. **Who plays:** solo. **Teacher:** the "Other games" Progress column shows levels finished; settings: gentle mode for all, multiple choice; Today `hardest` = the level most pupils are stuck on.

## 6. Full window and flashy (docs/game-guide/3-files-and-clashes.md "Full window")

- **One full-window layer** (`.nj-window`, copy `.cq-window`): fixed, inset 0, z-index 40, the game's black as background. Canvas fills `100dvh` edge to edge on every screen: map, level, boss, finish, Workshop. ⌂ Hub and sound buttons on the painting (copy `src/games/lord/HubButtons.tsx`).
- **Touch controls** on iPads and phones: big ◀ ▶ on the left, jump on the right, see-through, never covering the robot. Phones play sideways; upright shows "Turn me sideways" with a spinning-phone animation.
- **Flashy (James wants flashy, immersive games):**
  - Neon glow on everything (canvas `shadowBlur` on line art, a cheap bloom on the painted layers); circuit lines on the ground pulse in time with the music.
  - 3-layer parallax: far skyline, mid circuit towers, near glowing cables.
  - Particles: every bit picked up pops a ring of sparks and "+1" floats up; chips burst with a magenta flash and a short chime; gears spin and throw gold sparks.
  - Bit Bot: squash and stretch on landing, a cyan light trail on double jump, pixel break-up and beam-in on a bump.
  - Stations: a charge-up ring fills, the whole screen flashes cyan on a right answer.
  - Answer doors: right door bursts open with light and a "Shortcut!" banner.
  - Boss: slow zoom intro with its name across the screen, screen shake on hits, cube shards, a white flash and slow motion on the final hit.
  - Level clear: the portal sucks Bit Bot in, fireworks of neon lines, medal slams down, items counted up one by one with ticks.
  - Respect reduced motion: no shake, no flashes, fewer particles. No full-screen strobing (nothing flashes more than 3 times a second).
- **Music:** one ACE-Step synthwave track per 2 or 3 levels and a boss track, checked for dropouts with `silencedetect` (memory note on game music).

## 7. Server, data and cost

- Function `neonjump`: `start` (level, fresh seed, store questions, send public ones), `answer` (mark, claim once, record), `finish` (replay inputs with `shared/neonjump/` physics, check the time, items, stations and doors match, save the best, add hub points and Workshop bits).
- Tables (new migration, number from `node scripts/migration-numbers.mjs` at build time): `neonjump_progress` (per pupil: levels, best times, medals, chips/gears found, Workshop items, guide seen), `neonjump_runs` (per finished go: level, time, bumps, right/wrong, items), `neonjump_questions` (no grant). Uses `scored_games` through `add_game_points`, so Hard workers and Pulse count it.
- About 6 calls per level (start, ~4 answers, finish). A class of 28 playing for 15 minutes is ~1,500 small calls: fine for the Micro database (memory note `db-crash-26nov`: no polling, no calls in a loop).

## 8. Stages

| Stage | What | Live? |
|---|---|---|
| R1 | Rules: physics, collisions, level file format, levels 1 to 3, replay check, simulator; preview page with drawn neon stand-ins | built 29 Nov |
| R2 | Server + database + maths: stations and doors, marking, saving, medals, hub points, achievements | built 29 Nov |
| R3 | Levels 4 to 10, the Glitch King and Mega Core, gentle mode, touch controls | built 29 Nov |
| R4 | Items and Workshop: bits, chips, gears, power cores, looks, Glitch Bot and Gold Bot | built 29 Nov |
| R5 | Flash pass: particles, glow, shake, trails, boss intro, level-clear show; guided first go with Pixel; Bella voice lines | built 29 Nov |
| R6 | Paintings (backdrops for 10 levels, robot looks, enemies, bosses, home card) on the gaming PC + music; teacher column and settings; switch on | built 29 Nov |

Art for R6 is listed in a `docs/NEONJUMP-ART-PLAN.md` written in R1, from the concept pictures below.

## 9. Concept art (painted 29 Nov 2026 on the gaming PC)

Mood pieces only, not final game art. Files in [neonjump-art/concept/](neonjump-art/concept/): hero, three level backdrops (level 1, 5 and 10), the items, an enemy drone, the boss and a home card. Full-size tries (2 of each) are in the project files folder `bitbot-concept/`. The boss came out as a blocky robot built from cubes rather than floating cubes; reword its prompt in the art plan if James wants it looser.
