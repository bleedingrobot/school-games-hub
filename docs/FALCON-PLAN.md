# Falcon Flight: plan

*James, 17 Dec 2026 NZ: "plan a new game similar to Raptor: Call of the Shadows" (genre only: our own world, names, art and
levels; nothing from Raptor). Brainstorm page: https://claude.ai/artifact/2vqYnoCodyHRB14eF7EekA. His picks on question cards:
the islands world, the name **Falcon Flight**, and maths in **supply drops + the hangar shop**. Then "Start it": plan and build
through to live with stand-in art; painting waits for the evening (gaming PC busy). Id `falcon`, CSS prefix `.ff-`, card
group `'easy-maths'`, Years 3 to 6, older-pupil route (copies Neon Jump and Toon Flap). Build contract:
[plans/falcon/CONTRACT.md](plans/falcon/CONTRACT.md). Migration number: `20261217151112`.*

**Status:** built and LIVE 17 Dec 2026 NZ (PR #1347), switched on for pupils (code switch on, class switch on for every class). Drawn stand-in art until tonight's paintings ([FALCON-ART-PLAN.md](FALCON-ART-PLAN.md)).

## The short version

- **A top-down plane shooter that scrolls upwards.** You fly a small falcon-shaped plane over painted islands, beaches, bush and
  volcanoes. A **robot junk fleet** (the Scrap Swarm) flies in from the top; ground machines roll and turn on the land below.
  Guns fire by themselves; you steer and dodge.
- **Drag to fly** on iPads and phones (the plane sits above your finger so it is never hidden), arrow keys or WASD or the mouse
  on laptops. One big **Bomb** button.
- **Shield bar, not lives.** Hits drain the shield. At zero the plane **limps home**: the wave isn't cleared, but every star you
  collected is kept, so a crash still lets you shop.
- **Supply drops (maths):** yellow crates float down; shoot one and the game **pauses** for one ladder question in the shared
  pop-up (Help me included). Right: the crate's prize (weapon power-up, shield repair or a bomb). Wrong: the right answer shows
  with its reason, and the crate gives a few stars.
- **Hangar shop (maths):** between waves spend stars on weapons, shield upgrades, bombs and wingmates. Each purchase asks one
  question first; right buys it, wrong shows the answer and you can try again with a new question. Selling (half price) and
  fitting gear need no question.
- **12 waves in 3 sectors**, a boss at the end of each sector. **One new wave a day** (Toon Flap, Neon Jump); replays free (a replay of a beaten wave keeps a quarter of its stars, James 17 Dec 2026).
- **Medals per wave:** bronze for clearing it, silver for popping 60% of the Swarm, gold for 85% with at least half your shield.
- **Server in charge:** the flight rules are pure and replayable in `shared/falcon/`; the server makes and marks every question
  and replays each flight's inputs before saving stars, medals or progress.

## 1. How a wave plays

1. Pick a wave on the **map** (a flight path over the three sectors; finished waves glow; the next one "Opens tomorrow").
2. The hangar opens first: fit or buy gear, then **Take off**. The clock-free countdown "3, 2, 1" and the plane lifts off.
3. The ground scrolls down at a steady speed; the wave lasts about 90 to 150 seconds. Enemies arrive by a fixed script
   (same every time, so a pupil can learn it).
4. Popped enemies burst into sparks and drop **stars** that fly to the plane (auto-collect).
5. Supply crates (3 or 4 a wave) drift down; shoot one to open it (pause + question, above).
6. Boss waves (4, 8, 12): the scroll stops at the end, the boss flies in with its name across the screen, and has parts to knock
   off (guns, then the core). Bosses can't "win": they only cost shield.
7. **Clear:** the plane flies off the top, stars counted, medal, "Hangar" and "Next wave".
8. **Limp home** (shield at 0): smoke, the plane turns back, stars kept, "Try again" (counts as a go, no medal).

**Gentle mode** (per pupil, any wave): enemy bullets 70% speed, shield takes half damage. Clears count and open the next wave;
gold needs normal mode.

## 2. The 12 waves

| # | Sector | Name | Length | Crates | New thing |
|---|---|---|---|---|---|
| 1 | Sunny Bay | First Flight | 80 s | 3 | Guided first go: drones that fly straight down, no bullets for 20 s |
| 2 | Sunny Bay | Beach Patrol | 90 s | 3 | Zigzag drones, first slow shots |
| 3 | Sunny Bay | Harbour Run | 100 s | 3 | Ground tanks on the beach, boats on the water |
| 4 | Sunny Bay | **Boss: Crab-Tank** | 110 s | 4 | Big crab robot with two claw guns and a core |
| 5 | Bush Ranges | River Valley | 100 s | 3 | Turrets in the bush that aim at you |
| 6 | Bush Ranges | Waterfall Gorge | 110 s | 3 | Diving drones, fans of 3 shots |
| 7 | Bush Ranges | Cloud Forest | 110 s | 4 | Mines that burst into rings of shots |
| 8 | Bush Ranges | **Boss: Junk Moa** | 120 s | 4 | Walking giant bird robot; legs, wings, core |
| 9 | Fire Mountain | Ash Plains | 110 s | 4 | Heavy carriers that launch small drones |
| 10 | Fire Mountain | Snow Peak | 120 s | 4 | Faster mixed squads, crossfire |
| 11 | Fire Mountain | Lava Lake | 120 s | 4 | Everything at once, short breathers |
| 12 | Fire Mountain | **Boss: Scrap King** | 140 s | 4 | The Swarm's flying fortress, 3 phases |

After wave 12: **Ace mode** versions of every wave open one a day (faster bullets, more enemies, new gold rules), so there is
always something next.

## 3. Hangar: gear and prices

Gear changes how the plane fights (this is the genre's heart). Stars only come from flying, so power grows with play, not with
money from outside. Prices are starting values for the simulator.

| Gear | Slot | Levels | Price (stars) | What it does |
|---|---|---|---|---|
| Twin guns | front | 1 to 4 | free, 150, 400, 900 | the main guns; more and faster bullets each level |
| Spread shot | special | 1 to 3 | 300, 700, 1200 | fans of 3, 5, 7 shots |
| Homing sparks | special | 1 to 3 | 400, 900, 1500 | small shots that curve to the nearest enemy |
| Sun laser | special | 1 to 3 | 600, 1200, 2000 | a short beam that pierces |
| Shield plating | shield | 1 to 4 | free, 200, 500, 1000 | shield 100, 130, 160, 200 |
| Bombs | stock | up to 3 | 120 each | clears enemy shots and hits everything on screen |
| Wingmates | wing | 1 to 2 | 500, 1000 | little helper drones beside the plane that fire with you |

One special weapon is fitted at a time (owned ones can be swapped free). Selling gives half back. Supply drops give a
**power-up for this wave only** (+1 gun level, shield repair 40, or a bomb), so a struggling pupil still feels strong.

## 4. Maths (docs/game-guide/4-maths.md, way A)

- Questions come only from the pupil's focus pack on the server (`makeSpacePack` / `pickSpaceQuestion`, like Neon Jump), kept
  with the flight or the hangar ask, sent with `publicQuestion()`, marked by the server, claimed once, recorded with
  `recordMathsAnswers(…, 'falcon')`. Shown with `QuestionModal`, so every ladder kind works and Help me is there.
- **The maths is the move:** a crate's prize and every hangar purchase come only with a right answer. Only the first answer
  counts; no give-away choices. A wrong answer always shows the right one with its reason.
- **Maths as a side part:** the flying doesn't depend on it; crates and shopping do.
- The game pauses during a crate question (no steps pass), so a slow thinker is never punished mid-dodge.
- Class maths switch off: crates give their prize with no question, purchases need no question.
- One test runs every `LADDER` skill through a flight and the hangar and checks the server can mark it.
- "Falcon Flight" goes in `LADDER_GAMES` (`src/pages/SkillMap.tsx` is shared: its own small edit at the end).

## 5. Design answers (docs/game-guide/1-design.md)

1. **Big goal:** beat the Scrap King (wave 12, at least 12 school days with one new wave a day), then gold on every wave and the
   full hangar. About 4 weeks at 3 to 4 days a week.
2. **Season game?** No. Gear is power, but it only matters inside a pupil's own flights (no fights between pupils), so late
   joiners aren't behind anyone.
3. **Play a day:** **one new wave a day**, replays free (copy Neon Jump's `opensTomorrow`). Goes a day `RUNS_A_DAY` (as Neon Jump),
   hub points from the first `POINT_RUNS_A_DAY` finishes, stars from replays capped at `STARS_A_DAY`. In `UNLIMITED_GAMES` and
   `teacher_set_unlimited_today()`; Double Turns Day gives two new waves. Reset my turns works through `settings_of`.
4. **Progress bars:** the flight-path map lights up wave by wave; a `LevelBar` for golds (x/12).
5. **Achievements** (the hub's board, through `hub_games`) and trophies:

   | Name | For (pupil words) | Measure | Number | Tier | Who gets it |
   |---|---|---|---|---|---|
   | Wheels Up | Clear wave 1. | waves cleared | 1 | 1 | almost everyone, day one |
   | Swarm Popper | Pop 100 Swarm robots. | robots popped | 100 | 1 | most, first week |
   | Bay Defender | Beat the Crab-Tank. | sector bosses beaten | 1 | 2 | most |
   | Bush Guardian | Beat the Junk Moa. | sector bosses beaten | 2 | 2 | many |
   | Sky Champion | Beat the Scrap King. | sector bosses beaten | 3 | 3 | about half |
   | Crate Catcher | Open 25 supply crates. | crates opened | 25 | 1 | most |
   | Star Saver | Collect 5,000 stars. | stars collected | 5000 | 2 | steady players |
   | Fully Loaded | Own every weapon. | weapons owned | 4 | 3 | a few |
   | Not a Scratch | Clear a wave without losing any shield. | flawless clears | 1 | 2 | some |
   | Gold Wings | Gold on all 12 waves. | golds | 12 | 3 | a few |
   | Wing Leader | Fly with two wingmates. | wingmates | 2 | 2 | steady players |
   | Bomb Squad | Use 20 bombs. | bombs used | 20 | 1 | many |

   **Trophies:** **Falcon Flight Trophy** (beat the Scrap King) and **Golden Falcon** (gold on all 12 waves), given by a trigger
   on the save table (copy `20261112001700_trophies_games_1.sql`), with painted art tonight.
6. **Home card:** a small orange falcon-shaped plane swooping low over a turquoise bay with green islands, little purple robot
   drones scattered ahead, warm afternoon light, no text (storybook landscape house style).
7. **Guide for new players:** **Kea**, the hangar mechanic (a cheeky kea parrot in overalls), talks in a speech bubble (Bella).

   | Moment | What the game does | Why a child gets stuck | Fix |
   |---|---|---|---|
   | First screen | Wave 1 only, glowing | Doesn't know where to start | Pointing hand on wave 1, "Tap to fly" |
   | Hangar, first time | Gear already fitted | Thinks they must buy first | Kea: "You're all set. Tap Take off!" |
   | First second of wave 1 | Plane waits for a touch | Doesn't know how to steer | Kea shows "Drag anywhere" (or arrow keys) and waits for the first move |
   | First drones | No enemy shots for 20 s | Doesn't know guns are automatic | "Your guns fire by themselves. Just steer!" |
   | First crate | Crate glows, arrow points | Doesn't shoot it | "Shoot the yellow crate for a prize!" |
   | First question | Game paused | Thinks the action is running | "The game is paused. Take your time." |
   | Shield low | Bar flashes | Doesn't notice | "Shield low! Dodge the red shots." |
   | Back in the hangar | Stars to spend | Doesn't know what to buy | Next-step line: "Buy Twin guns level 2 for 150 stars" |

   The guided first go ends in a clear that can't fail (wave 1's first 20 s have no shots; the shield can't drop below 30 on the
   first flight). Next-step line on the map always shows one action. First-time tips for the hangar, special weapons, bombs,
   gentle mode. "Replay the guide" in How to play.
8. **Learning design:** maths is the move (crates, shop); help follows results through the shared pop-up and Help me; the game is
   paused during questions; the hold after a right answer is under 1.5 s; no maths results shown to classmates.

   | Mistake | Its choice | "Why" line | What the picture does |
   |---|---|---|---|
   | From the ladder skill | the pack's wrong choices | the ladder's reason line | Help me picture where the skill has one |

**Lesson fit:** a wave is 1.5 to 2.5 minutes plus the hangar, so a 10 to 15 minute sitting is 4 to 6 flights, saved as each ends.
First 5 minutes: guided wave 1, the hangar, wave 1 again or wave 2 (if Unlimited). **Who plays:** solo. **Teacher:** the "Other
games" Progress column shows waves cleared; settings: maths switch, gentle mode for all; Today `hardest` = the wave most pupils
are stuck on.

## 6. Full window, phones and iPads, flashy

- One full-window layer (`.ff-window`), the game's dark sea blue behind. The playfield is a fixed tall shape (9 wide by 16 tall
  units); upright phones fill it edge to edge; on wide screens it sits in the middle with painted side panels holding the shield
  bar, stars, bombs and the weapon. ⌂ Hub and music buttons on the painting.
- Drag anywhere to fly: the plane follows the finger with an offset so it sits above it. Mouse: the plane follows the pointer
  while the button is held. Keys: arrows / WASD, B or Shift for a bomb, P or Esc to pause.
- Pause when the page is hidden; the screen stays on (`useKeepAwake` from `GamePage`).
- Flashy: 3-layer parallax (painted ground, clouds, near haze), muzzle flashes, sparks and star bursts, screen shake on big hits
  and bombs, boss intro title card, a white bomb flash (once, never strobing), shield crackle on hits, a victory loop. Reduced
  motion: no shake or flash, fewer particles.
- Colour-blind safe: enemy shots are red-orange **with a dark outline and a round shape**; your shots are long pale-yellow
  dashes; crates are yellow squares with a cross.
- Music: `GameMusic` plays `game-falcon.mp3` (and a boss track) once painted and made tonight; quiet stand-in until then.

## 7. Server, data and cost

- Function `falcon`: `load`, `start` {wave, gentle} (a fresh seed, the loadout fixed for the flight, crate questions kept),
  `answer` {seed, slot, value, ms} (marks a crate once, records it), `finish` {seed, inputs} (replays the inputs with the kept
  crate marks, counts popped robots, stars, crates, shield, works out cleared or limped home and the medal, saves, gives points),
  `shop` {ask: item} / {answer: value, ms} / {sell: item} / {fit: item}, `guide`.
- Tables (migration `20261217151112_falcon.sql`): `falcon_saves` (player, progress jsonb, version), `falcon_runs` (seed, player,
  wave, gentle, maths, loadout, questions, marks, open, started_at, finished columns), RLS on, no pupil grants on runs. Writes
  `scored_games` through `add_game_points` (one per finished flight), so Hard workers and Pulse count it.
- About 5 calls per flight (start, ~3 crate answers, finish) and 1 to 4 per hangar visit. A class of 28 for 15 minutes is under
  1,000 small calls: fine for the Micro database (no polling).
- Replay cost: a 140 s wave is 8,400 steps with at most a few hundred bullets: a few milliseconds in the function.

## 8. Stages

1. **Rules** (`shared/falcon/`): config, waves, engine, bot, collection (progress, hangar, opening), maths, server, memory
   services, tests.
2. **Server and database**: function, migration, database test, browser backend.
3. **Screens**: map, hangar, play (canvas, HUD, crates, boss), results, how to play, guide (Kea), touch and keys, preview.
4. **Teacher and counts**: teacher part, Progress column, unlimited, Pulse/Students counts, achievements and trophies, voice
   lines.
5. **Go live**: merge, check the publish, switch on, write it down; **tonight** paint the art and make the music
   ([FALCON-ART-PLAN.md](FALCON-ART-PLAN.md)).
