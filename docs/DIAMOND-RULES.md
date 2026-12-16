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

## The Jeweller's Bench

*Plan: [DIAMOND-JEWELLER-PLAN.md](DIAMOND-JEWELLER-PLAN.md). Numbers in `shared/diamond/jeweller.ts` (`PIECES`). Art: [diamond-jeweller-art/](diamond-jeweller-art/config.json).*

- **Gem Pouch** (`lifetime.pouch`, kept for good): every gem banked in any level, cavern or bed still pays its coins and also adds one to the pouch, by kind (rare gems and the Heart Diamond too). It started empty for everyone on 17 Dec 2026 (nothing was kept before). Making a piece takes its gems out. Replays are unchanged: the pouch is filled from the replay's `caught` when the go is saved.
- **The bench** (Jeweller's Bench tile next to the Shop): 16 pieces, each made once. A piece costs pouch gems plus coins; three also need something from the other digs, checked but never spent.

| # | Piece | Gems | Coins | Also needs |
|---|---|---|---|---|
| 1 | Quartz Ring | 5 quartz | 20 | |
| 2 | Jade Bangle | 5 jade | 30 | |
| 3 | Amethyst Earrings | 4 amethyst, 4 quartz | 40 | |
| 4 | Topaz Brooch | 4 topaz | 60 | |
| 5 | Emerald Pendant | 4 emerald, 4 jade | 80 | |
| 6 | Sapphire Bracelet | 4 sapphire | 100 | |
| 7 | Ruby Ring | 3 ruby, 3 amethyst | 140 | |
| 8 | Fire Opal Hairpin | 3 fire opal | 180 | |
| 9 | Star Sapphire Medal | 3 star sapphire, 3 topaz | 220 | |
| 10 | Rainbow Necklace | 2 of each of the 9 gems | 300 | |
| 11 | Pounamu Toki | 10 jade, 3 emerald | 200 | |
| 12 | Monster Charm | 3 sapphire | 250 | 10 kinds in the Monster Book |
| 13 | Amber Fossil Locket | 3 fire opal | 250 | a whole skeleton in the Fossil Museum |
| 14 | Meteorite Cufflinks | 3 star sapphire | 300 | 4 kinds in the Star Chart (`lifetime.space`, the Asteroid Mine) |
| 15 | Rare Gem Tiara | any 3 rare gems (the commonest kinds are taken first) | 400 | |
| 16 | Heart Diamond Crown | 1 Heart Diamond, 3 ruby, 3 fire opal, 3 star sapphire | 600 | |

- **Polish!** (server action `polish`): 3 questions from the pupil's own focus, made and kept on the server the same way as Hold on!'s (`makeRunQuestions`), marked once each and recorded for the maths records. Each right answer adds a sparkle; the piece keeps its best round (0 to 3 ✨). A wrong answer never takes a piece away. The first round after making a piece is free; a re-polish costs **10 coins**. A round left half done carries on, free, next time. The questions never leave the server with their answers (`publicPlayer` strips them from every reply).
- **Jewel Case** (`lifetime.jewels`: piece id → sparkles, date, rounds; kept for good) and **Nugget wearing** (`jewelWorn`, server action `wearJewel`, one piece at a time, kept through New Season): the worn piece shows small on Nugget on the map and in every level.
- **Perk:** a worn piece with all 3 sparkles adds **5%** to the coins from gems (`JEWEL_PERK_PERCENT`). Whether it is on is read when a go starts and kept with it (`goPerks`, like the Dig Pet's level), and the replay pays it together with any Lucky Paw: see **Gem coin perks** under Dig Pets.
- **Rewards:** 5 achievements (First Jewel, Five Jewels, Sparkle Master: any piece at 3 ✨, Royal Collection: all 16, Crowned: the Heart Diamond Crown) and the Jewel Case Trophy (4, 10, 16 pieces). No hub points for making a piece.

## Dig Pets

*Plan: [DIAMOND-PET-PLAN.md](DIAMOND-PET-PLAN.md). Numbers in `shared/diamond/pets.ts`.*

- **The egg:** once a pupil has passed level 5 (ever: `lifetime.bestLevel`), a Pet Egg appears on the map's Pet tile. They hatch one of 4 pets: a kiwi, a tuatara, a wētā or a little blue penguin. Pets are kept for good (`lifetime.pets`: kind → XP and hatch date), through New Season. A second egg appears once a pet reaches level 5, so a pupil can have up to 2 and choose which one rides (`petActive`, server action `pickPet`).
- **Riding:** the pet sits on top of the claw on every level, cavern, bed and asteroid.
- **Pet XP and levels:** levels 2 to 5 at 100, 250, 500 and 900 XP. A go gives the riding pet 10 XP if passed, 3 otherwise, at most 60 XP from goes a New Zealand day (`petXpDay`).
- **Treat Time** (server action `treat`, once a New Zealand day, `treatDate`): 5 questions from the pupil's own ladder, made by the same question maker as Hold on! and kept like a level's (a level-1 row in `diamond_levels` with no boosts, under `treatSeed`). Each is marked on the server by `answer`, once, and recorded for the maths records: right +10 XP (a treat), wrong +2 XP, with Help me as usual. Starting a go closes the rest of that day's treats. `lifetime.treatDays` counts the days.
- **Powers** (by the riding pet's level, kept with each go in `goPerks` when it starts, so the replay matches):

| Level | Power |
|---|---|
| 1 | Sniff: the most valuable buried treasure (gem, monster, bone or space find) glows for the first 3 s of the go |
| 2 | Sniff shows 2 |
| 3 | Dig Buddy: +3 seconds each go |
| 4 | Rare Nose: Sniff also shows the rare gem, a giant, ultra or shiny monster, a Rare Bone Book find or a Shooting Star |
| 5 | Lucky Paw: +10% coins on gems (see Gem coin perks), and a golden look |

  Sniff only reads the field, so the field is the same with or without a pet. Powers never skip a question. A pupil with no pet plays exactly as before.
- **Gem coin perks** (Lucky Paw +10%, a worn 3-sparkle jewel from the Jeweller's Bench +5%): one path for both, `gemBonusCoins` in the engine. The percents are added up (both: +15%) and taken of all the gem value banked so far in the go, rounded down once, so each gem pays what that adds (small gems count too). Which perks a go has is read when it starts and kept in the save (`goPerks`: seed, pet level, jewel), so the server's replay pays exactly what the browser showed; the result says how much as `perkCoins`, and the level end shows it. The coins are in the replay's own `coins`, so a replay or a try that falls short keeps the same share of them as of the rest. A pupil with neither: nothing kept, nothing added, the very same result as before.
- **Mood:** happy if played in the last day, sleepy after 2 days, napping after 3 (looks only, no penalty).
- **Rewards:** 5 achievements (Hatched!, Best Friends: pet level 3, Super Pet: pet level 5, Two Pets, Treat Time: 10 days) and the Dig Pet Trophy (bronze a pet at level 3, silver a pet at level 5, gold two pets at level 5). No points.
