# Claw Machine: plan

**Status: built, waiting to merge (21 Dec 2026).** (Update this line after every merge.)

## The short version
- From neciszhang's MIT [claw3d](https://github.com/neciszhang/claw3d) (React 19, three, Rapier physics): steer the claw, drop it, and hope the grip holds. Code in src/games/claw/machine/ (README there lists every change).
- Picked for fun and variety (List 8, docs/handover/open-source-games.md). James, 21 Dec 2026: build all five.
- The original's claw and toy models had no source listed, so the claw and six NZ toys (kiwi, sheep, little blue penguin, pukeko, kea, golden kākāpō) are made in code (machine/game/Claw.tsx, toyModels.ts). Album pictures are painted.
- **Play coins only**, kept on the server: 10 free each NZ day, 1 a go, at most 99. Nothing is bought.
- Maths is the pupil's own ladder on top (way A): **coins** (+3 right, +1 wrong), **Super grip** (the toy can't slip that go), **double** the stars of the last catch (once each catch; big gold offer, small "No thanks").
- A **coin crate** is 5 maths moments: 2 points plus 1 for each right answer.
- Teachers: on/off switch, Maths column line, "coin crates" on the Progress tab. Nobody ranked.

## Design (docs/game-guide/1-design.md)
1. **Big goal:** fill the toy album (the golden kākāpō is the rare one).
2. **Season game?** No.
3. **Play a day:** 10 free coins; more from maths.
4. **Progress bars:** crate dots, coin count, album count.
5. **Achievements:** First Coin Crate, Rare Catch, Super Gripper (10), Double Up (10), Toy Collector (25 catches), Golden Kākāpō, Full Album, Claw Champion (100), Busy Arcade (25 crates), Daily Arcade (10 days). **Golden Claw** trophy: a crate on 20 different days.
6. **Home card:** a claw lifting a kiwi plush (docs/claw-art/config.json).
7. **Guide:** four welcome cards read by Bella, How to play with Hear it, Goals list.

## Server, data and cost
Function `claw` (shared/claw/server.ts: load, spend, catch, start, answer). Tables `claw_saves`, `claw_visits`. Migration 20261221222109_claw.sql. Catches are checked against a spent coin (one catch per coin); stars per toy come from SQL. 60 requests a minute per pupil at most.

## Stages
| Stage | What | Live? |
|---|---|---|
| 1 | Game, server, migration, teacher parts, quests, trophy, voice, stand-in art, switched on | Live 21 Dec 2026 (PR 1567) |
| 2 | Paint home card, 6 album toys, Golden Claw x3, two quest pictures | Live (PR 1567, 1578) |
| 3 | A month of prizes: 4 machines, 40 toys, weekly visitors, rare/ultra/legendary, 8 achievements, Legend Hunter trophy | |
| 4 | Paint 34 new album toys and Legend Hunter x3 | Painted 22 Dec (PR 1592) |

## Toy Book (James, 22 Dec 2026)
The gold Toy Book button (won/40) opens ui/ToyBook.tsx: a page for each machine and one for visitors. Won toys are in colour with how many; missing ones are faded with when to look (visitor dates from `nextVisit`, legendary in today or not, machine locked). Also opened from Goals, the win ticket and the star count. It replaced the old Collection panel, which was hidden in the More menu.

## Stage 3: a month of prizes (James, 21 Dec 2026)
- **Machines (levels):** Bush Birds (open), Ocean Friends (5 different everyday toys), Dino Park (11), Space Station (17). Tap Machines to change; the choice is kept on the device. Each has 3 common, 2 rare, 1 ultra rare and 1 legendary toy, all made in code (game/toyModels.ts).
- **Rarity** (shared/claw/config.ts): stars common 1, rare 3, ultra 6, legendary 12, visitor 5; ultra and legendary toys are rarer in the pile and slip more.
- **Legendary:** in its machine only on some NZ days (`legendaryIn`, about 1 day in 3); the album shows ??? until caught.
- **Visitors:** one limited-time toy a week in every machine (Monday to Sunday NZ, from 21 Dec 2026, 8 visitors then repeat). The server takes a visitor catch up to a day late.
- **Server:** `claw_catch(player, toy, star_count)` (migration 20261222083248_claw_machines.sql) checks the machine is open and the visitor still here.
- **Rewards:** achievements claw-ocean, claw-ultra, claw-visitor, claw-legend, claw-machines, claw-kinds20, claw-visitor4, claw-catch200; trophy Legend Hunter (all 4 legendaries).
