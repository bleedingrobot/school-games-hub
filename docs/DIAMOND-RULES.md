# Diamond Drop: the rules

*A short rule sheet. Every number here comes from `shared/diamond/config.ts`; the pace tables come from `npm run diamond:sim` (Stage 1, 2 November 2026). If a number changes in the config, change it here too.*

## Playing a level

- A claw swings at the top of the ground, from 70° left to 70° right, 60° a second. **One button: Drop.** The claw shoots straight out along its angle, grabs the first thing it touches (or reaches the edge), and reels it up.
- **Heavy things reel slowly.** Reel speed (field units a tick, 30 ticks a second): empty 24, light gems 13, medium 9, heavy 6, the Heart Diamond 4, small rock 5, big rock 3. Rocks are worth nothing.
- Each level has a **time limit** and a **gem target**. Gems' value counts towards the target and is paid as coins. Pass by banking the target before time runs out (level 10: bring up the Heart Diamond). After passing, keep digging or press Finish.
- **No game over.** Run out of time and you keep 12% of the coins and try again.
- **Mystery sacks** hold coins (55%), 5 extra seconds (30%) or a free boost for the next level (15%). **Cave crabs** (from level 6) scuttle side to side; 7 in 10 carry a gem.

## The 10 levels

| Level | Place | New gem | Time | Target |
|---|---|---|---|---|
| 1 | Grassy Topsoil | Quartz | 60 s | 15 |
| 2 | Clay Bank | Jade | 60 s | 25 |
| 3 | Old River Gravel | Amethyst | 60 s | 40 |
| 4 | Glow-worm Cave | Topaz | 70 s | 55 |
| 5 | Crystal Hollow | Emerald | 70 s | 70 |
| 6 | Underground Lake | Sapphire | 70 s | 100 |
| 7 | Fossil Seam | Ruby | 75 s | 145 |
| 8 | Hot Springs | Fire Opal | 80 s | 200 |
| 9 | Magma Edge | Star Sapphire | 80 s | 240 |
| 10 | The Diamond Heart | Heart Diamond | 90 s | catch the diamond |

Each field is made from the level's seed: that level's gems and the ones above it (rarer ones fewer, smaller and deeper), rocks, sacks and crabs. A field is only used if its gems are worth at least 1.5 times the target. On level 10 the Heart Diamond sits near the bottom with big rocks either side of a clear line down to it, at least 6 degrees of swing wide.

## Gems and Hold on!

| Gem | Value | Weight | Slip chance |
|---|---|---|---|
| Quartz | 2 | light | 0% |
| Jade | 4 | light | 10% |
| Amethyst | 6 | light | 20% |
| Topaz | 10 | medium | 30% |
| Emerald | 15 | medium | 35% |
| Sapphire | 25 | medium | 40% |
| Ruby | 40 | heavy | 45% |
| Fire Opal | 60 | heavy | 50% |
| Star Sapphire | 90 | heavy | 55% |
| Heart Diamond | 150 coins | very heavy | always, twice |

- Whether a caught gem slips, and where on the way up, comes only from the level's seed and the catch number.
- When it slips, **the clock stops** and a maths question from the pupil's own focus pops up. **Right:** the claw holds on. **Wrong:** the gem falls back into the rock 60 to 140 units further out along the claw's line, where it can be caught again.
- **At most 6 questions a level (8 on level 10).** After that nothing slips, so a pupil weaker at maths still gets every gem up, just more slowly.

## Stars

1 star for passing, 2 for passing with 15 seconds or more left (sack seconds added later don't count), 3 for that and catching every kind of gem buried on the level.

## One new level a day

- Levels already passed are always open to replay.
- The next level is open unless a new level was already passed today (New Zealand date). Tries at it are unlimited until it's passed.
- Passing a new level keeps all its coins. A replay, or a try that falls short, keeps **12%** (rounded down).

## Boosts (the next level only, at most one of each)

| Boost | Effect | Price |
|---|---|---|
| Strong Winch | everything heavier than light reels 50% faster | 20 + 10 × level |
| Lucky Charm | slip chances halved (not the Heart Diamond's) | 15 + 10 × level |
| Extra Time | 10 more seconds | 10 + 5 × level |
| Rock Blaster | the first rock grabbed turns to dust | 10 + 5 × level |

## The Claw Workshop

43 upgrades in 6 slots (claw head, rope, trail, catch effect, winch, Nugget's hat), looks only. Prices: **Common 100, Cool 250, Epic 600, Legendary 1,800** coins. Four are earned, not bought: Diamond Claw (find the Heart Diamond), Star Rope (3 stars on every level), Gem Rain Deluxe (catch every kind of gem), Miner Lamp (hold on to 10 slipping gems). The **special of the week** is 40% off (rounded to 5), chosen from the week number, never the same two weeks running. Upgrades are kept through New Season.

## New Season

Back to level 1: levels, coins, stars, the Gem Book and any free boost are cleared. Workshop upgrades, what's worn, achievement totals and the Hall are kept.

## Pace (from the simulator)

A 35-day season (25 school days), 40 bot pupils a row, 12-minute lessons. "Good" bots aim well and press within 2 ticks; "steady" within 4 and pick among their 3 best aims; "shaky" within 7 among their 6 best. Maths right: strong 90%, middling 70%, weak 45%. Half the bots save for a Legendary first; the rest pick an upgrade they like and save for that. Bots are probably steadier than real 9-year-olds, so try it with a class before trusting the tries column.

**How long the climb takes** (days a week: when they find the Heart Diamond)

| Days a week | Found the diamond | Week found (middle pupil) | School days played to get there |
|---|---|---|---|
| 2 | 99–100% of every kind of pupil | week 5 | 10 |
| 3 to 4 | 100% | week 3 | 10 |
| 5 | 100% | week 2 | 10 |

The one-new-level-a-day rule sets the pace: nearly every pupil passes each new level the day it opens, so it takes 10 play days for everyone, whatever their skill or maths.

**Tries and coins** (3 to 4 days a week)

| Pupil (aim / maths) | New levels passed in 1–3 tries | Levels a lesson | Coins earned | Upgrades bought | Owns a Legendary | Coins left at the end | Questions a level |
|---|---|---|---|---|---|---|---|
| good / strong | 100% | 12.6 | 4,972 | 9.1 | 88% | 581 | 2.1 |
| steady / middling | 100% | 9.4 | 4,037 | 7.8 | 85% | 520 | 2.7 |
| steady / weak | 100% | 8.3 | 3,636 | 6.8 | 80% | 534 | 3.3 |
| shaky / middling | 98% | 7.8 | 3,502 | 6.3 | 68% | 476 | 2.4 |
| shaky / weak | 98% | 7.4 | 3,358 | 6.0 | 63% | 410 | 2.7 |

2 days a week: about 2,200 to 3,000 coins and 3 to 6 upgrades. 5 days a week: about 4,400 to 7,200 coins and 8 to 16 upgrades. Boosts take 0 to 19% of coins (more for shaky pupils, who fail more first tries). Mean tries for each new level (steady / middling): 1.0 to 1.2 on every level.

**One try at each level** (300 fields each, middling maths): share passed

| Level | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| good | 100% | 100% | 100% | 100% | 99% | 100% | 100% | 100% | 100% | 100% |
| steady | 98% | 97% | 86% | 90% | 91% | 91% | 82% | 86% | 91% | 100% |
| shaky | 76% | 73% | 54% | 68% | 64% | 63% | 47% | 62% | 62% | 88% |

Re-run with `npm run diamond:sim` (season) and `npm run diamond:sim -- --levels 300` (single tries).

## The Monster Dig (levels 11 to 20)

Opens for good once a pupil has caught the Heart Diamond. Ten caverns of Maths Monsters, one new cavern a day; each has a monster goal instead of a gem target. Every number is in `shared/diamond/config.ts` (`CAVERNS`) and `shared/diamond/caverns.ts` (tiers, wriggle chances, coins, shiny 1 in 64). Full rules and the cavern table: [DIAMOND-MONSTERS-PLAN.md](DIAMOND-MONSTERS-PLAN.md).

## The Fossil Dig (levels 21 to 30)

*Plan: [DIAMOND-FOSSILS-PLAN.md](DIAMOND-FOSSILS-PLAN.md). Numbers in `shared/diamond/fossils.ts` and `config.ts` (`BEDS`).*

- **Way in:** passing cavern 10 (The Monster Heart), ever (`lifetime.caveBest`, kept through New Season). One new bed a day, unlimited tries, replays any time.
- **Fossils:** each bed buries 6 to 10 fossil bones from its own random stream (`STREAM.fossil`), rarer ones deeper. A spot rolls a tier (common 55%, uncommon 30%, rare 13%, super rare 2%, among the tiers the bed has), then a skeleton of that tier (the bed's home skeletons twice as likely), then any of its bones. 1 spot in 80 is a **Golden Ammonite**. A bed whose goal needs a rarer bone always buries one.
- **Cracks:** common 15%, uncommon 30%, rare 45%, super rare 60%, ammonite 50% (Lucky Charm halves them). A crack is a Hold on! question from the pupil's maths, sharing the cap of 6 (8 in bed 10). Wrong: the bone drops further out, where it can be dug again. Bed 10's deep Megalodon bone always cracks twice.
- **Coins:** 5, 10, 20, 40 by tier; ammonite 50; the deep Megalodon bone 60.
- **Stars:** 1 pass, 2 with 15 s left, 3 also every fossil in the bed dug up.
- **Boosts (beds only):** Fossil Brush (the first crack comes up anyway), 25 + 5 × bed; Dig Map (labels each buried fossil with its skeleton and fraction), 20 + 5 × bed.

| Bed | Level | Place | Time | Fossils | Goal | Home |
|---|---|---|---|---|---|---|
| 1 | 21 | Moa Swamp | 70 s | 6 | 3 fossils | Moa |
| 2 | 22 | Penguin Cliffs | 70 s | 7 | 4 | Giant Penguin |
| 3 | 23 | Tar Pits | 75 s | 7 | 4 | Triceratops |
| 4 | 24 | Amber Forest | 75 s | 8 | 5 | Stegosaurus |
| 5 | 25 | Sea Reptile Reef | 80 s | 8 | 5, one uncommon or rarer | Mosasaur, Plesiosaur |
| 6 | 26 | Ice Age Cave | 80 s | 9 | 5 from 2 skeletons | Sabre-tooth Cat |
| 7 | 27 | Mammoth Steppe | 85 s | 9 | 6 | Woolly Mammoth |
| 8 | 28 | Dino Valley | 85 s | 10 | 6, one rare or rarer | T. rex |
| 9 | 29 | Volcanic Ash Layer | 90 s | 10 | 7 | Brachiosaurus |
| 10 | 30 | The Bone Heart | 90 s | 9 + the deep Megalodon bone | bring up the Megalodon bone | |

**Skeletons (73 bones):** Moa 2, Haast's Eagle 3, Giant Penguin 4, Triceratops 4 (common); Stegosaurus 5, Sabre-tooth Cat 5, Mosasaur 6, Plesiosaur 6 (uncommon); Woolly Mammoth 8, T. rex 8, Brachiosaurus 10 (rare); Megalodon 12 (super rare, bed 10 only). Each is found from a set bed (`Skeleton.from`).

**Fossil Museum** (`lifetime.fossils`, kept for good): a new bone waits until the pupil fits it on. **Fit the bone** (server action `fit`) asks one fraction question per bone, worked out from the bone, the pupil's school year (`year_level_of`) and how many of its skeleton's bones are already on, so asking again gives the same question: Years 1-4 count unit fractions ("how many sixths now?"), Years 5-6 add a unit fraction or find the simplest form (4/8 = ?/2), Years 7-8 compare two skeletons' fractions (answered 1 or 2). Right gives the bone a ⭐; wrong still places it. These are extra to the ladder questions and never touch the clock or the pupil's maths records.

**Bone Box** (server action `swap`): 2 spare copies of a bone (a pupil always keeps one) for a random missing bone of a skeleton already started.

**Rewards:** 7 achievements (First Fossil, Half a Dino, Whole Skeleton, Five Skeletons, Golden Ammonite, Megalodon!, Full Museum), the Fossil Museum Trophy (3, 8, 12 skeletons), the Full Fossil Museum picture, 3 claw looks earned at 3, 6 and 9 skeletons. Points: 3 for the first fossil, plus the usual first pass and new stars.

**Pace** (`npm run diamond:sim -- --levels 60 --from 21 --to 30`, 4 Dec 2026, middling maths): good bots pass 80% to 100% of tries, steady 68% to 97%, shaky 38% to 90%; bed 8 (needs a rare) and bed 10 (the Megalodon) are the hardest.

### The Rare Bone Book

*Plan: [DIAMOND-RARE-BONES-PLAN.md](DIAMOND-RARE-BONES-PLAN.md). Numbers in `shared/diamond/fossils.ts` (`RARE_FINDS`).*

- **Finds:** a go in a fossil bed buries at most one rare find (8 kinds, uncommon to legendary), from its own random stream. About 1 go in 4 has one in the deepest beds. Each find has its own real chance (Moa Egg 8% down to the Lily White Bone 0.5%, 1 in 200) and a first bed it can turn up in (beds 1, 5 or 8). A find too deep for the bed means no find that go.
- **Digging it up:** it's buried deep and clear of everything else, and it cracks like a rare bone (a Hold on! question; wrong drops it deeper). It banks coins and counts as a fossil.
- **The book** (`lifetime.finds`, kept for good): one page per find with its count, first date, fun fact and chance as `8% = 8/100 ≈ 1 in 12 goes`. `lifetime.bedGoes` counts bed goes per bed, so each page can say how many finds are normal by now (chance × goes). Unfound pages show the tier, the chance and the first bed. The Lily White Bone's name stays hidden until it's found.


## The Asteroid Mine (levels 31 to 40)

*Plan: [DIAMOND-ASTEROID-PLAN.md](DIAMOND-ASTEROID-PLAN.md). Numbers in `shared/diamond/space.ts` and `config.ts` (`ASTEROIDS`).*

- **Way in:** passing bed 30 (The Bone Heart), ever (`lifetime.bedBest`, kept through New Season). Its own save section (`rocks`): one new asteroid a day, unlimited tries, replays any time.
- **Things move.** Every move is worked out from the level's seed and the tick (no `Math.sin`, so the server's replay matches), from new random streams (`STREAM.space`, `STREAM.drift`) so levels 1 to 30 lay out exactly as before. A share of the loose things **drift** slowly to and fro (slow 0.15 to 0.35 units a tick, faster 0.25 to 0.55); an **orbit ring** is a big rock with 2 small rocks and a find going round it; a **meteor shower** sweeps through every 20 seconds and knocks the small rocks to new spots (they slide there in 20 ticks); on Black Hole Edge (level 38) space finds creep towards the **black hole** at the bottom and stop short of it. Nothing ever leaves the claw's reach.
- **Low gravity:** everything reels up 25% faster on asteroid levels.
- **Space finds:** each asteroid buries 6 to 10 of them. A spot rolls a tier (common 55%, uncommon 30%, rare 15%, among the tiers the asteroid has), then a find of that tier (the one first found on this asteroid twice as likely). 1 spot in 80 is a **Shooting Star**. An asteroid whose goal needs a rarer find always buries one.
- **Wobbles:** common 15%, uncommon 30%, rare 45%, Shooting Star 50% (Lucky Charm halves them). A wobble is a Hold on! question from the pupil's own maths (no new kinds of question), sharing the cap of 6 (8 on level 40). Wrong: the find floats back down where it can be grabbed again. The Star Heart always wobbles twice.
- **Coins:** 5, 10, 20, 40 by tier; Shooting Star 50.
- **Stars:** 1 pass, 2 with 15 s left, 3 also every space find on the asteroid brought up.
- **Boosts (asteroid levels only):** Tractor Beam (the first wobble comes up anyway), 25 + 5 × level; Star Scanner (labels each space find before you drop), 20 + 5 × level.

| Asteroid | Level | Place | Time | Finds | Goal | Moves |
|---|---|---|---|---|---|---|
| 1 | 31 | Launch Pad Rock | 70 s | 6 | 3 finds | slow drift |
| 2 | 32 | Moon Dust Plains | 70 s | 7 | 4 | drift |
| 3 | 33 | Comet Tail | 75 s | 7 | 4 | drift, 1 orbit |
| 4 | 34 | Red Planet Rubble | 75 s | 8 | 5 | drift, 1 orbit |
| 5 | 35 | Crystal Asteroid | 80 s | 8 | 5, one uncommon or rarer | 2 orbits |
| 6 | 36 | Ring Belt | 80 s | 9 | 5 of 2 kinds | 1 orbit, showers |
| 7 | 37 | Nebula Cloud | 80 s | 9 | 6 | slow drift, showers |
| 8 | 38 | Black Hole Edge | 85 s | 10 | 6, one rare or rarer | black hole pull |
| 9 | 39 | Solar Flare Zone | 85 s | 10 | 7 | 1 orbit, showers |
| 10 | 40 | The Star Heart | 90 s | 9 + the Star Heart | bring up the Star Heart | a ring of 5 big rocks round it |

**Space finds (12):** Iron Meteorite, Moon Glass, Stardust, Comet Ice (common); Mars Rock, Pallasite, Ring Shard, Space Crystal (uncommon); Nebula Opal, Black Hole Pearl, Sun Fragment (rare); the Star Heart (super rare, level 40 only, deep like the Heart Diamond). Each is found from a set asteroid.

**Star Chart** (`lifetime.space`, find id → `{ count, first }`, kept for good): one page per find with a short real space fact. `starChartKinds(player)` counts its kinds. `lifetime.shootingStars` counts Shooting Stars.

**Rewards:** 7 achievements (First Meteorite, Half the Chart, Full Star Chart, Shooting Star, Star Heart, Shower Dodger: pass a shower level without one empty drop, Space Ace: all 30 stars), the Star Chart Trophy (4, 8, 12 kinds), the Full Star Chart picture, 3 claw looks earned at 4, 8 and 12 kinds (Rocket Claw, Laser Rope, Comet Trail). Points: 3 for the first space find, plus the usual first pass and new stars.

**Pace** (`npm run diamond:sim -- --levels 60 --from 31 --to 40`, 17 Dec 2026, middling maths): good bots pass 95% to 100% of tries, steady 90% to 100%, shaky 60% to 98%; Crystal Asteroid (2 orbits, needs an uncommon) and Solar Flare Zone (showers, 7 finds) are the hardest. Low gravity makes the Asteroid Mine a little kinder than the Fossil Dig, to make up for things moving.

## Burrow Boss (fights 101 to 104)

*Plan: [DIAMOND-BOSS-PLAN.md](DIAMOND-BOSS-PLAN.md). Numbers in `shared/diamond/config.ts` (`BOSSES`); moves in `shared/diamond/bosses.ts`.*

- **Way in:** each boss's lair opens for good once its part's last level was ever passed: Grumble after level 10 (the Heart Diamond), Queen Wriggla after cavern 20 (`lifetime.caveBest`), Old Bonejaw after bed 30 (`lifetime.bedBest`), the Meteor Mole King after asteroid 40 (`lifetime.rockBest`, new). New Season never shuts one. The lair is a stone at the bottom of its tab's depth gauge; Grumble's sits under the Heart Diamond, asleep and locked until then.
- **Level ids 101 to 104**, so a fight never clashes with the digging levels 1 to 40 (`isLevel`, `isBoss`). Fights are never limited: no daily new-level rule, no boosts, no kept field (every fight is its own seed).
- **The fight:** 90 seconds. The boss tunnels side to side near the bottom (`patrolAt`: a bounce from the fight's seed and the tick, like a crab). It has **3 weak spots** on 8 places round its top (`ANCHORS`, from the fixed angle table). A claw that touches a weak spot is a **Strike!**: a question from the pupil's own ladder (the same maker and the same `answer` call as Hold on!; the clock stops). Right: a hit. Wrong: the boss shrugs it off. Either way that spot moves to a free place (from `STREAM.boss` and the strike count, so the replay agrees). A weak spot within reach always wins over the body; touching the body just bonks and the claw comes back empty.
- **Rock kicks:** a few small rocks lie in the field at the start; every `kickEvery` seconds the boss kicks one up (pre-made from `STREAM.kick`: a rock can't be touched before its tick, flies 18 ticks, then lands in reach above the boss). Grab rocks that block the way, as anywhere.
- **Question cap: 12 a fight.** After that a weak-spot hit counts on its own (`free` in the result), so a weaker pupil can still finish.
- **Win:** the hits reach the boss's health; the spots go dark, the claw reels up and the fight ends (the time is taken at the winning hit). Stars don't apply.
- **Coins:** a fight's coins are the chest share for the hits landed (`fightCoins`); a win is the whole chest. **One counted win a day per boss** (NZ date, `last` in the Boss Hall) keeps all of it; any other fight keeps 12% (like a replay). First ever win of a boss: 5 points and its claw look.
- **Boss Hall** (`lifetime.bosses`: boss id -> `{ wins, best, last }`, kept for good): every boss, beaten or not, wins, fastest win in seconds, whether today's chest is still there, and the claw look.

| Boss | Fight | After | Health | Chest | Speed (units a tick) | Spot size | Kicks | Rocks at start | Claw look |
|---|---|---|---|---|---|---|---|---|---|
| Grumble the Giant Mole | 101 | level 10 | 6 | 100 | 1.6 | 8 | 1 every 6 s | 3 | Mole Paw |
| Queen Wriggla, the cave worm | 102 | cavern 20 | 8 | 200 | 1.6 | 13 | 1 every 6 s | 3 | Worm Hook |
| Old Bonejaw, the fossil dragon | 103 | bed 30 | 10 | 300 | 1.6 | 13 | 1 every 6 s | 3 | Bonejaw Talon |
| The Meteor Mole King | 104 | asteroid 40 | 12 | 400 | 1.5 | 16 | 1 every 5 s | 4 | Meteor Grabber |

**Rewards:** 7 achievements (Boss Beater, Mole Mauler, Worm Wrangler, Dragon Tamer, Mole King Crusher, Speed Strike: beat any boss with 30 s left, All Four Bosses), each with `how` and `tier`, sorts 50 to 56; the Boss Trophy (1, 3 and 4 bosses; trophy sort 295). The plan's "Dragon Talon" is called **Bonejaw Talon** (`bone-talon`), because the Workshop already sells a Dragon Talon.

**Pace** (`npm run diamond:sim -- --bosses 100`, 17 Dec 2026). Win rate of one fight; the "steady Year 3 bot" is steady aim with middling maths (70% right):

| Boss | good aim, strong maths | steady Year 3 | steady, weak maths | shaky, middling | Year 3: tries to first win within 3 |
|---|---|---|---|---|---|
| Grumble | 100% | 49% | 13% | 6% | 91% |
| Queen Wriggla | 100% | 51% | 14% | 4% | 86% |
| Old Bonejaw | 99% | 33% | 8% | 3% | 66% |
| Meteor Mole King | 96% | 18% | 6% | 1% | 36% |

A steady Year 3 bot beats Grumble in 1 to 3 tries (about half on the first). Weak maths makes bosses hard: the question cap of 12 is rarely reached in 90 seconds, so a wrong answer costs a strike.
