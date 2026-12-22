# Malina (id `malina`): plan

**Status (23 Dec 2026 NZ):** live (PR #1712), switched on for every class, with all its paintings. A co-op tower defence on the shared two-player rooms ([game-guide/12-two-player-live.md](game-guide/12-two-player-live.md)). Not yet played by two signed-in pupils, nor on a real iPad or Chromebook.

## Where it comes from (licence)

malina by Andrey Blinov, **MIT** (copy in `shared/malina/LICENSE.txt`, credited in How to play). Only its "Bush Defence" idea is kept, not the big island. Rebuilt for the hub: two garden animals, our own look, battles, rules on the rooms, the maths and every screen.

## The short version

- Two pupils on one team, each on their own device, or one with the computer. **Prickle** the hedgehog (red) and **Brock** the badger (blue) guard a raspberry bush. If a friend's wifi drops, the computer plays for them.
- **Build:** walk to a ring of stones and pick one of five towers; three levels each. Each pupil has their own berries, and every nibbler sent home pays both. Either may improve, sell or mend any tower.
- **Swat:** heroes sweep nibblers back with a garden tool. Ten tools are won by stars.
- **Look after each other:** a bumped hero gets dizzy and a friend helps them up; standing by a broken tower mends it.
- **30 battles** in five lands (6 each, the 6th a boss) and the endless **Long Night** (up to 40 waves).
- **3 stars** a battle: keep the bush; keep it at 75 or more without being saved; all 3 Golden Beetles.
- No typing to each other: set cheers only. One shared goal, so no winner.

## Lands and battles

| Land | Battles | Boss |
|---|---|---|
| Raspberry Garden | First Berries, The Long Hedge, Two Gates, Moth Morning, Snail Trail | Baron Beetle |
| Crystal Glade | Glitter Path, Beaver Brook, Crystal Bend, Jelly Jam, Moon Pools | Queen Moth |
| Castle Orchard | Orchard Wall, Stampy Hill, Apple Alley, The Drawbridge, Windfall | Sir Shell |
| Ember Fields | Warm Stones, Ash Road, Bubble Vents, Red Ridge, Smoke Gate | Lava Toad |
| Misty Isle | Fog Bridge, Lantern Walk, The Old Pier, Whisper Wood, Last Light | Old Frost |

Every number is in `shared/malina/config.ts`. After changing one run `node scripts/malina-sim.mjs`: two computers must win every battle, and a slow beginner with the computer nearly all. From about battle 13 one hero standing still isn't enough. Losing the same battle makes the nibblers 10% weaker, three times at most.

## Maths

At the start and halfway both pupils answer two questions from their own ladder at the same time (30 seconds, up to 45): one right gives 50 berries, both 75. If the bush is eaten there is one "save the bush" stop, and one right answer from either brings it back at 45. Any time, a pupil may answer a question to charge a **Berry Burst** (two kept at most); two bursts within 3.5 seconds are a **Team Burst** over the whole garden. The Long Night stops for questions every 4 waves. A maths set (5 questions) gives 2 points and 1 more for each right answer, inside the daily cap.

## Days of new play

Three battles are open at first, then two new ones each NZ day once the open ones are won (four on a Double Turns Day; on Unlimited today the next one is always open). Replays and the Long Night are free. That is about 15 school days for all 30.

## Class quests, goals, trophy, boards

Berry Day (finish 2 battles or nights on 5 of 7 days) and Berry Week (10 in the week). Ten achievements and the Golden Raspberry Trophy (20 different days), listed in `src/games/malina/Goals.tsx`. Stars, golden berries, bosses and Team Bursts only count in friends' matches, because the room vouches for those. Boards: battles won, most stars, longest Long Night, golden berries (`board` in the save: keep those names).

## Speed

Target: at most 60 drawings and 70,000 triangles a picture, 30 pictures a second on a school iPad. Measured over all 30 battles: 54 and under 70,000 at the busiest. No shadow maps (soft spots instead), the ground is one painted picture, each kind of nibbler is one drawing however many there are, and a slow device gets fewer dots by itself (`src/games/malina/stage.ts`).
