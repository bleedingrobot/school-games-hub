# Smash Quest: more content (plan)

**Status:** plan only, 17 Dec 2026 NZ. Nothing built. Page: https://claude.ai/artifact/HSK5XUgbpJsqdjBtYfoH5n. James asked "plan more content for Smash Quest"; questions on cards in the project thread, answers go in section 6. Game id stays `bonkers` (shared/bonkers/, src/games/bonkers/).

## 1. What the numbers say first (live database, 17 Dec 2026 NZ)

- **39 pupils have tried it; 25 of them played just once.** Only 6 pupils have played 3 or more adventures. Pupils a day: 16 on 30 Nov, 13 on 1 Dec, then 1 to 6 a day, 1 to 3 a day since 8 Dec.
- **Pupils lose about half their fights.** 119 won of 224 (53%), while answering 81% right. The target after #998/#1002 was "lose about 1 in 5"; the sim said about 80% won at that many right.
- **33 of 40 heroes are still level 1, and level 1 only opens one zone** (`openZones(1)` = Laundry Swamp). So most pupils have only ever met the Sock Goblin, Lint Monster, Angry Pegs and the Odd Sock King. Nobody but a teacher is past level 4.

So new zones at levels 11+ would go unseen. The plan puts **variety in the first week** and **reasons to come back** first, and the top end last.

## 2. The parts (each its own PR, art painted on JamesGaming right after)

### C1. Fairer fights and a kind first week (small, code only)
- Re-tune `TOUGH` so pupils at about 80% right win about 4 fights in 5 (the sim checks real answer rates, not just the even ones).
- First 3 adventures: monsters can't take the last heart (training wheels), Granny Jetpack says so.
- A lost fight still drops 1 sticker ("Consolation sticker"), so every adventure buys something.

### C2. Every zone from day one (small, code + 3 paintings)
- Zones open by level stay, but **Granny's "Mystery Door"** on the quest board offers a visit to a zone you haven't opened yet (a "sneak peek" quest, monsters sized to your level) once a week.
- Level 2 now opens a zone too (today 1, 2, 3, 5, 6, 8; new zones fill the gaps, see C4).

### C3. Monster surprises (medium, code + small art)
- **Golden monsters:** about 1 fight in 15 a monster is golden (glow + sparkle in code, no new paintings). Bonk it for 5 stickers and a gold page in the Monster Book.
- **Monster quirks** (game only, never touch the maths): Armoured (needs one more right answer), Sleepy (skips its first swing), Show-off (dances first, free smash), Splitter (splits into two small ones), Thief (pinches a sticker if it wins, gives 3 back when bonked).
- **Wandering events** between fights, one an adventure at most: a lost duckling to walk home (+stars), Granny's picnic (+2 hearts next fight), a mystery chest (sticker or a hat try-on).

### C4. Four new zones (big: code + ~20 paintings)
Each zone: backdrop, 3 monsters, 1 big monster, music. Zone ids letters only (quest id rule).
| Zone | Opens | Monsters | Big monster |
|---|---|---|---|
| **Playground of Peril** | 2 | Seesaw Serpent, Swing Gremlin, Sandpit Shark | The Lost Hat Hydra |
| **Bach Beach Bother** (NZ beach) | 4 | Jandal Crab, Chip-Stealing Seagull, Sunblock Slime | Captain Sandcastle |
| **Garden Shed of Secrets** | 7 | Lawnmower Lion, Garden Gnome Gang, Hose Snake | The Compost Heap King |
| **Fridge Frontier** | 9 | Fish Finger Yeti, Brain-Freeze Ice Cream, Leftover Lasagne | The Frost Fridge Giant |

### C5. More rewards (medium, code + ~25 small paintings)
- **Gear sets:** wear 3 pieces of a set (Breakfast: Baguette Sword, Giant Biscuit, Tea Towel) for a set name and a glow. Shows the gear you already own in a new way.
- **Sticker shop round 2:** 6 more hats, 4 more pets, and **victory dances** (Chicken Dance, Worm, Floss-ish, Bow) played after a win.
- **Monster Book rewards:** fill a zone's page for a zone badge; fill every golden page for the Golden Book trophy.
- 3 new achievements (Golden Bonker, Set Collector, Zone Explorer) with trophy art.

### C6. Past level 10 (small, last)
- **Legend stars:** after level 10 the star bar keeps filling for Legend ranks (Bronze to Rainbow), each with a silly title and a cape colour. No new trainers.

## 3. Order and size
C1 then C2 (both tiny, next school day), then C3, C4, C5, C6. Each ships live with stand-in art and is painted straight away (James, 26 Nov). Pupils are on holiday from about 18 Dec, so it is all ready for Term 1 2027.

## 4. Art list (JamesGaming, one try each, repaint only weak ones)
4 backdrops, 16 monsters, ~10 hats/pets, 4 dance icons, 3 trophies, 1 Mystery Door, 1 golden-glow check (code). About 40 pictures. Bella reads every new line.

## 5. Tests and limits
Fold checks into existing bonkers tests (budget 10, scripts/test-budget.test.ts). New achievements bump both counts in progress_access.test.sql. Run `npm run bonkers:sim` against the real 81% right rate.

## 6. Questions for James
(answers go here)
1. Fix fights first? **Yes, fix fights first** (James, 17 Dec 2026 NZ). Done in C1: TOUGH finish [2, 3, 4, 6], counter [2, 2, 3, 3]; sim (special on 6 fights in 10, like real pupils) 98% won all right, 79% at 80%, 56% at 55%.
2. Which content first? **"All these"** (James, 17 Dec 2026 NZ): build every part, in order C1 to C6.
3. Adventures a day? **Two a day** (James, 17 Dec 2026 NZ): ADVENTURES_A_DAY 2, up to 4 saved. Stars to each trainer raised to [24, 40, 50 … 110] so an every-day pupil reaches level 10 around school day 22 (sim), not day 10.

## 7. Achievements and trophies (James, 17 Dec 2026 NZ: "plan achievements and trophies for all of the new changes")
Migration `20261217073035_bonkers_content_achievements.sql`: 9 new achievements (Golden Bonker, Gold Collector 10, Through the Mystery Door, Zone Explorer 3, Dressed to Smash, Golden Set, Dance Party, Bronze Legend, Rainbow Legend), Full Monster Book raised to all 40, and 3 step trophies (Golden Book 1/10/25 golden kinds, Zone Explorer 3/6/10 zones, Smash Legend ranks 1/3/5). Measures read `progress.goldBook`, `zonesDone`, `stats.peeks`, `gear`, `legend`, `owned` (dance-*).
