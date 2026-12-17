# Deepglow: plan

*James, 17 Dec 2026 NZ: "read [Ryvos/wyrdloom] carefully and plan and build a similar game, this is open source as well. Use as
much as possible". Wyrdloom is an MIT-licensed isometric action-RPG (Diablo lineage: click to walk, click to fight, skills on
a hotbar, loot in rarity colours, three acts of procedural dungeons with a boss each). Its licence lets us copy and change
the code as long as the copyright notice comes too: `shared/deepglow/WYRDLOOM-LICENSE.txt`, and every ported file names the
wyrdloom file it came from. Wyrdloom ships no third-party art (all its pictures are drawn in code), so nothing else needs
credit. Name: James picked **Deepglow** (17 Dec, after "Glowdeep" on the card). Id `deepglow`, CSS prefix `.dg-`, card group
`'easy-maths'`, Years 3 to 6, older-pupil route (copies Falcon Flight, which copies Neon Jump). Build contract:
[plans/deepglow/CONTRACT.md](plans/deepglow/CONTRACT.md). Migration number: `20261218013440`.*

**Status:** LIVE and on for pupils 18 Dec 2026 NZ (build PR #1375 with painted art, switch-on PR after it). Next: stage 4 Deeper floors.

## The short version

- **A kid-friendly dungeon crawler seen from an angle (isometric).** You lead a young explorer down through glowing caves under
  New Zealand. **Tap a spot to walk** there (the hero finds the way around walls), **tap a critter to fight it**, tap a chest
  to open it. Two **skill buttons** and a **potion** button.
- **Three heroes** (wyrdloom's three classes made friendly): **Knight** (sword, close up, *Spin* and *Dash*), **Frost Mage**
  (ice bolts from range, *Frost Nova* and *Blink*), **Guardian** (hammer and shield, *Shield Bash* and *Glow Heal*). Pick on
  the first go; swap free at camp.
- **Pip the glow-worm** is the guide (Waitomo-style glow-worms light the caves). The cave is dark; your lantern lights a
  circle around you and rooms glow when you find them.
- **Floors:** 12 floors in three caves: **Mossglow Caves** (1 to 4), **Crystal Deep** (5 to 8), **Ember Depths** (9 to 12),
  wyrdloom's Catacombs, Frostvein and Cinderfall acts. Floors 4, 8 and 12 have a boss: **the Mushroom King**, **the Crystal
  Wyrm** and **the Ember Golem**. Each floor is made from its own seed with wyrdloom's room-and-corridor generator, so it is the
  same every time and a pupil can learn it. Reach the glowing stairs to clear a floor (on boss floors the stairs appear when the
  boss is beaten). **One new floor a day**; replays free.
- **Gloomlings** (friendly-looking cave critters) wander rooms and chase you when they see you: slimes, bats, mushroom
  hoppers, crystal crabs, frost wisps, ember imps, rattle-bones (cartoon skeletons), and archers that throw slow glowing
  pebbles you can walk out of.
- **Maths in three places (way A; James picked "All three" on a card, 17 Dec 2026):**
  - **Treasure chests** (3 or 4 a floor): tap one and the game **pauses** for one ladder question in the shared pop-up (Help
    me included). **Right:** loot in wyrdloom's rarity colours (grey common, blue magic, yellow rare, purple epic) or a potion.
    **Wrong:** the right answer shows with its reason and the chest gives a few gems.
  - **Rune doors** (1 or 2 a floor, between rooms): a glowing door opens with a right answer. Wrong shows the answer and asks
    a new question; after 3 wrong tries Pip finds a crack and it opens anyway, so nobody is ever stuck.
  - **Boss weak spots:** when a boss's health passes each phase line it is **stunned** and a question pops up. Right: a huge
    hit (a quarter of its health). Wrong: the answer shows and the fight goes on.
  - **The Smith at camp** upgrades Power, Health and Lantern and sells potions; each purchase asks one question first (right
    buys it, wrong shows the answer and you can try again).
  About 6 to 8 questions a floor.
- **Loot (wyrdloom's loot roller, cut down):** three slots, **weapon, armour and charm**. An item is a base (Rusty Dagger,
  Iron Sword …) plus affixes by rarity (*Sharp*, *of the Bear* …) that add Power, Health, Speed or Luck. Equip, swap and
  salvage for gems at camp (no question). A bag holds 20.
- **Health, not lives.** Hits take hearts off. At zero Pip pulls you out ("fainted"): the floor isn't cleared, but gems
  collected are kept.
- **Server in charge:** the rules are pure and replayable in `shared/deepglow/`; the server makes and marks every question,
  replays each floor's taps before saving gems, loot, medals or progress, and rolls the loot from its own seed.

## 1. How a floor plays

1. Pick a floor on the **cave map** (a winding path down through the three caves; cleared floors glow; the next "Opens
   tomorrow").
2. **Camp** first: equip loot, buy upgrades, swap hero, **Go down**.
3. The hero stands at the entrance room. Tap to walk; the camera follows. Rooms light up when entered.
4. Critters asleep in rooms wake when the hero comes near (or is hit), chase, and attack. Tap a critter: the hero walks into
   range and keeps attacking until it pops. Popped critters drop **gems** that fly to the hero.
5. Chests: tap, walk there, the lid opens, pause + question (above).
6. Skills: tap a skill button (or keys 1 and 2): it fires at the nearest awake critter in range (or round the hero), then
   cools down (a ring fills). Potion (Q key): +40% health; stock from camp and chests.
7. Boss floors: the last room holds the boss with its name across the screen and a big health bar; it has 2 or 3 moves.
8. **Clear:** step on the glowing stairs: gems counted, medal, loot shown, "Camp" and "Next floor".
9. **Fainted** (health 0): Pip's glow pulls you up, gems kept, "Try again" (counts as a go, no medal).

**Gentle mode** (per pupil, any floor): critters hit half as hard and move 80% speed. Clears count and open the next floor;
gold needs normal mode.

**Medals:** bronze for clearing, silver for popping 60% of the floor's critters, gold for 85% with at least half health left
and not gentle.

## 2. The 12 floors

| # | Cave | Name | Rooms | Chests | Critters (new thing) |
|---|---|---|---|---|---|
| 1 | Mossglow Caves | First Light | 5 | 3 | Guided first go: 3 sleepy slimes, no hits for 20 s |
| 2 | Mossglow Caves | Fern Tunnels | 6 | 3 | Bats (fast, weak) |
| 3 | Mossglow Caves | Mushroom Hollow | 7 | 3 | Mushroom hoppers that jump at you |
| 4 | Mossglow Caves | **Boss: Mushroom King** | 7 | 4 | Spore rings, calls 2 slimes |
| 5 | Crystal Deep | Shimmer Halls | 7 | 3 | Crystal crabs (tough) |
| 6 | Crystal Deep | Frozen Falls | 8 | 3 | Frost wisps that slow you |
| 7 | Crystal Deep | Echo Chasm | 8 | 4 | Pebble archers (ranged) |
| 8 | Crystal Deep | **Boss: Crystal Wyrm** | 8 | 4 | Burrows and pops up, crystal shards |
| 9 | Ember Depths | Ash Steps | 8 | 4 | Ember imps (fast, fire trails) |
| 10 | Ember Depths | Rattle Crypt | 9 | 4 | Rattle-bones that get back up once |
| 11 | Ember Depths | Lava Bridges | 9 | 4 | Everything mixed |
| 12 | Ember Depths | **Boss: Ember Golem** | 9 | 4 | Ground slam, lava rocks, 3 phases |

After floor 12: **Deeper** versions of every floor open one a day (+1 tier of critters and loot), so there is always something
next (stage 4, below).

**Deeper floors (stage 4, built).** Once floor 12 is cleared, a "Deeper" row of the same three caves (darker) shows under the
map with 12 more stops, **Deeper 1 to 12** ("Deeper: First Light" …). They follow the same one-new-floor-a-day rule (Unlimited
today and Double Turns Day work the same; deeper 1 opens the day after floor 12 is first cleared). Saved in the same
`progress.floors` map under ids `"13"` to `"24"` (deeper k = `12 + k`), so old saves read unchanged and the runs table needs no
change. Deeper k is floor k's course (its seed, so the same rooms, chests and doors) one tier harder (`DEEP` in config.ts):
critters ×1.6 health and ×1.4 damage, a quarter more of each kind (rounded up), ×1.5 gems; the bosses on deeper 4, 8 and 12 have
×1.5 health and hit ×1.3 harder; chests roll loot as if 4 floors (one cave) further down. No sleepy first-go slimes. Medals, maths
(chests, rune doors, boss weak spots, the Smith) and everything else are the same. Floors 1 to 12 play exactly as before, so old
runs still replay. The bot clears every deeper floor with a mid camp in Gentle and a strong camp (power 5, health 5, epic weapon,
rare armour) in normal mode; `npm run deepglow:sim -- --deeper` prints them. The next-step line goes on with "Go deeper: Deeper 1,
First Light" and Results' "Next floor" carries on into them. New words (map, results, How to play) are shown, not read aloud,
until their clips are recorded.

## 3. Camp: the Smith and loot

| Upgrade | Levels | Price (gems) | What it does |
|---|---|---|---|
| Power | 1 to 5 | free, 120, 300, 600, 1000 | +2 attack per level |
| Health | 1 to 5 | free, 150, 350, 700, 1100 | hearts 100, 125, 150, 180, 220 |
| Lantern | 1 to 3 | free, 250, 600 | bigger light circle and gem pull |
| Potion | up to 3 | 60 each | +40% health, used up |

Loot is the other half of power: a weapon adds attack, armour adds health, a charm adds Speed or Luck (more gems). Rarity
decides how many affixes (common 0, magic 1, rare 2, epic 2 plus a bigger roll). Chest rarity odds get better deeper down and
on boss floors (a boss's last chest is always rare or better). Salvage gives 5 / 15 / 40 / 100 gems by rarity.

## 4. Maths (docs/game-guide/4-maths.md, way A)

- Questions come only from the pupil's focus pack on the server (`makeSpacePack` / `pickSpaceQuestion`, as Falcon Flight),
  kept with the floor run or the Smith ask, sent with `publicQuestion()`, marked by the server, claimed once, recorded with
  `recordMathsAnswers(…, 'deepglow')`. Shown with `QuestionModal`, so every ladder kind works and Help me is there.
- **The maths is the move:** loot, a door's quick way through, a boss's big hit and every Smith upgrade come only with a right
  answer. Only the first answer counts; no
  give-away choices. A wrong answer always shows the right one with its reason.
- **Maths as a side part:** walking and fighting don't depend on it; chests and shopping do.
- The game pauses during a chest question (no steps pass), so a slow thinker is never punished mid-fight.
- Class maths switch off: chests give loot, doors open, stunned bosses take the big hit, and purchases go through, all with
  no question.
- One test runs every `LADDER` skill through a floor and the Smith and checks the server can mark it.
- "Deepglow" goes in `LADDER_GAMES` (`src/pages/SkillMap.tsx`).

## 5. Design answers (docs/game-guide/1-design.md)

1. **Big goal:** beat the Ember Golem (floor 12, at least 12 school days), then gold on every floor and an epic in every slot.
   About 4 weeks at 3 to 4 days a week; Deeper floors after.
2. **Season game?** No. Power only matters in a pupil's own floors.
3. **Play a day:** **one new floor a day**, replays free (Falcon's `waveOpen` / `opensTomorrow`). `RUNS_A_DAY = 10` goes, hub
   points from the first `POINT_RUNS_A_DAY = 10` clears, gems from replays a quarter and capped at `GEMS_A_DAY = 600`. In
   `UNLIMITED_GAMES` and `teacher_set_unlimited_today()`; Double Turns Day gives two new floors. Reset my turns works through
   `settings_of`.
4. **Progress bars:** the cave map lights up floor by floor; a `LevelBar` for golds (x/12).
5. **Achievements** and trophies:

   | Name | For (pupil words) | Measure | Number | Tier | Who gets it |
   |---|---|---|---|---|---|
   | First Glow | Clear floor 1. | floors cleared | 1 | 1 | almost everyone, day one |
   | Gloom Buster | Pop 100 Gloomlings. | critters popped | 100 | 1 | most, first week |
   | Mushroom Crusher | Beat the Mushroom King. | bosses beaten | 1 | 2 | most |
   | Wyrm Tamer | Beat the Crystal Wyrm. | bosses beaten | 2 | 2 | many |
   | Ember Hero | Beat the Ember Golem. | bosses beaten | 3 | 3 | about half |
   | Treasure Hunter | Open 25 chests. | chests opened | 25 | 1 | most |
   | Gem Hoarder | Collect 5,000 gems. | gems collected | 5000 | 2 | steady players |
   | Shiny! | Find an epic item. | epics found | 1 | 2 | many |
   | Not a Scratch | Clear a floor without losing any health. | flawless clears | 1 | 2 | some |
   | Golden Lantern | Gold on all 12 floors. | golds | 12 | 3 | a few |
   | All Three | Clear a floor with every hero. | heroes used to clear | 3 | 1 | many |
   | Smith's Friend | Buy 10 upgrades at the Smith. | upgrades bought | 10 | 2 | steady players |

   | Deeper Down | Clear a deeper floor (they open after floor 12). | deeper floors cleared | 1 | 2 | most who beat the Golem |
   | Deep Diver | Clear 6 deeper floors. | deeper floors cleared | 6 | 3 | many of them |
   | Bottom of the Deep | Clear all 12 deeper floors. | deeper floors cleared | 12 | 3 | a few |
   | Deep Gold | Win a gold medal on all 12 deeper floors. | deeper golds | 12 | 3 | very few |

   **Trophies:** **Deepglow Trophy** (beat the Ember Golem) and **Golden Lantern** (gold on all 12 floors), from a trigger on
   the runs table (copy Falcon's). Stage 4 adds **Deep Delver** (`deep-delver`, in steps: bronze for 4 deeper floors cleared,
   silver for 8, gold for all 12) and the four deeper achievements above (migration `20261218061336_deepglow_deeper.sql`).
6. **Home card:** a young explorer with a glowing lantern at the mouth of a huge cave whose ceiling is covered in blue-green
   glow-worm lights, friendly round cave critters peeking from behind crystals, a treasure chest glowing gold, no text.
7. **Guide for new players:** **Pip** the glow-worm talks in a speech bubble (Bella).

   | Moment | What the game does | Why a child gets stuck | Fix |
   |---|---|---|---|
   | First screen | Floor 1 only, glowing | Doesn't know where to start | Pointing hand on floor 1, "Tap to go down" |
   | Pick a hero | Three cards | Worries it's for ever | Pip: "Pick any. You can swap at camp." |
   | Camp, first time | Nothing to buy yet | Thinks they must buy first | Pip: "You're ready. Tap Go down!" |
   | First second | Hero waits | Doesn't know how to move | Pip + pointing hand on a floor tile: "Tap the ground to walk" |
   | First critter | Slimes sleepy, no hits for 20 s | Doesn't know how to fight | "Tap a critter to fight it" |
   | First chest | Chest sparkles, arrow | Walks past | "Tap the chest for treasure!" |
   | First question | Game paused | Thinks the action is running | "The game is paused. Take your time." |
   | Health low | Hearts flash | Doesn't notice | "Low health! Tap the potion." |
   | Stairs | Stairs glow, arrow | Doesn't know the goal | "Walk onto the glowing stairs" |
   | Back at camp | New loot | Doesn't know to equip | Next-step line: "Equip your new Sharp Iron Sword" |

   The guided first go can't fail (floor 1 critters don't hit for 20 s; health can't drop below 30 on the first floor).
   Next-step line on the map and at camp always shows one action. First-time tips for loot, skills, potions, gentle mode.
   "Replay the guide" in How to play.
8. **Learning design:** maths is the move (chests, doors, bosses, Smith); help follows results through the shared pop-up and Help me; the
   game pauses for questions; the hold after a right answer is under 1.5 s; no maths results shown to classmates.

**Lesson fit:** a floor is 2 to 4 minutes plus camp, so a sitting is 3 to 5 floors, saved as each ends. **Who plays:** solo.
**Teacher:** the "Other games" Progress column shows floors cleared; settings: on/off, maths switch, gentle for all; Today
`hardest` = the floor most pupils are stuck on.

## 6. Full window, phones and iPads, flashy

- One full-window layer (`.dg-window`), near-black cave blue behind. The dungeon canvas fills the window edge to edge (the
  isometric map is bigger than the screen and the camera follows the hero), so it suits any shape: phones upright or
  sideways, iPads, laptops. HUD floats on top: hearts bar, gems, potions, skill buttons, ⌂ Hub, sound, pause.
- Tap or click to walk/fight/open; keys 1 and 2 skills, Q potion, P or Esc pause, arrow keys/WASD step one tile.
- Flashy: lantern light with soft darkness, glow-worm sparkles on the ceiling, gem bursts, hit sparks, damage numbers
  (wyrdloom's damage popups), boss title card, screen shake on boss slams (none with reduced motion), rarity beams on loot.
- Colour-blind safe: rarity also has a shape (common plain, magic one star, rare two, epic crown) and a word.

## 7. Server, data and cost

Function `deepglow` (copy Falcon's `handler.ts` / `entry.ts`). Tables `deepglow_saves`, `deepglow_runs`. One `start`, a few
`answer`s and one `finish` per floor, a couple of `shop` calls at camp: about 8 requests per pupil per sitting; a class of 28
playing twice a week is about 2,000 a week, far under the limits.

## Stages

| Stage | What | Live? |
|---|---|---|
| 1 | Rules, server, database, screens with drawn art, 12 floors, camp, loot, guide | |
| 2 | Switch on, voice clips, Pulse, What's new | |
| 3 | Painted art, trophies, music | |
| 4 | Deeper floors (after floor 12): 12 deeper floors one a day, one tier harder (section 2); 4 achievements and the Deep Delver trophy (`20261218061336_deepglow_deeper.sql`); voice clips for the new lines and Deep Delver's painting to follow | |

## Credits

Game code ported from **WYRDLOOM** (https://github.com/Ryvos/wyrdloom), MIT licence, © 2026 WYRDLOOM contributors: isometric
maths (`src/engine/iso.ts`), A* path finding (`src/systems/pathfinding.ts`), room-and-corridor generator
(`src/systems/procgen.ts`), seeded random numbers (`src/systems/rng.ts`), enemy AI (`src/systems/ai.ts`), combat
(`src/systems/combat.ts`), skills (`src/systems/skills.ts`), loot roller and item/affix tables (`src/systems/loot.ts`,
`data/items.json`, `data/affixes.json`), tile and sprite drawing (`src/fx/`), damage popups (`src/fx/damage_popup.ts`).
