# Diamond Drop: Sunken Treasure (expansion plan)

*Asked for by James on 4 Dec 2026 (NZ): "Also do number 1 as next 10 after that but Maths has to come from their ladder, addition of map and coordinates is nice though." This is the fourth part of Diamond Drop, coming after Levels 1-10, [Monster Dig](DIAMOND-MONSTERS-PLAN.md) 11-20 and [Fossil Dig](DIAMOND-FOSSILS-PLAN.md) 21-30. It builds on [DIAMOND-PLAN.md](DIAMOND-PLAN.md) and [DIAMOND-RULES.md](DIAMOND-RULES.md).*

**Status: plan only, nothing built.** Build it after Fossil Dig. *(rec)* marks a recommended choice that James hasn't confirmed yet.

## The short version

- Passing **bed 30 (The Bone Heart)** at any time opens a fourth tab: **Sunken Treasure**. These are 10 levels, 31 to 40, in an underground sea full of shipwrecks. The claw becomes a diving grabber. *(rec: the same unlock pattern as Fossil Dig.)*
- **All maths comes from the pupil's ladder** (James). Every question in these levels is a ladder question: Hold on! slips, chest locks and map clues. It uses the same `my_ladder()` / `makeFocusPack` route as Maths Monsters (`src/games/monsters/MonstersPlay.tsx`). The server rebuilds and marks each answer with `solveClaim`, and every answer moves the pupil's ladder place.
- **Treasure chests** sit in the sand. Grab one and it has a **lock**, which is a ladder question. Right means it opens (coins, a Treasure Book item, or a map piece). Wrong means it stays shut and sinks a bit deeper, so it can be grabbed again.
- **Treasure map and coordinates** (James liked these): every level has a map with a lettered and numbered grid over the sea floor (A-H across, 1-6 down). The map names the square where the **big prize** is buried, for example "X marks the spot: **D4**". The pupil reads the grid and aims the claw into that square. Grabbing the right square digs up the prize. The coordinate reading is the game skill. The maths questions stay on the ladder.

## Maths: ladder only

- Hold on! (gems, chests and the prize slipping) all use the pupil's **current ladder skills**, in the same mix as Maths Monsters: mostly the current skill, with some review.
- Cap: 6 questions a go (8 on level 40), shared between slips and locks. After the cap, chests open on their own and nothing slips, so a pupil who is weaker at maths still finishes, just more slowly.
- Help me works on every question (it's already there for ladder questions).
- If the ladder can't be read, the level still starts with the old focus questions as a fallback, as Maths Monsters does.
- **Side note** *(rec, separate small job)*: Levels 1-30 still use the old focus questions (`makeRunQuestions` in `shared/diamond/server.ts`). Moving all of Diamond Drop onto the ladder at the same time would make the whole game match. That would be its own PR before this one.

## Map and coordinates

- The grid is drawn faintly over the field: columns **A-H** across the top and rows **1-6** down the side, with each square about 125 × 115 field units.
- **The map card** is in the top corner and shows the clue square. Tapping it makes the clue square glow for 2 seconds (a free hint).
- Clues get harder through the levels *(rec)*:
  - 31-33: one square shown ("D4").
  - 34-36: two clues to cross ("column F, row 2").
  - 37-39: a move from a landmark ("from the anchor at B5, go 3 right and 2 up").
  - 40: a 3-step trail across the map to the Sunken Crown.
- **Map pieces** come out of chests. Collecting 4 pieces opens a **secret wreck** bonus go with a guaranteed rare treasure (once per season).

## The levels

| Level | Place | Time | Goal (simulator to tune) |
|---|---|---|---|
| 31 | Shallow Lagoon | 70 s | the map prize + 3 chests |
| 32 | Kelp Forest | 70 s | prize + 4 chests |
| 33 | Coral Wreck | 75 s | prize + 4 chests |
| 34 | Pirate Cove | 75 s | prize + 5 chests |
| 35 | Shark Shallows (a shark swims across and bumps the line) | 80 s | prize + 5 chests |
| 36 | Glowing Trench | 80 s | prize + 5 chests, 1 rare |
| 37 | Galleon Graveyard | 85 s | prize + 6 chests |
| 38 | Octopus Den (an octopus pinches a chest back unless you're quick) | 85 s | prize + 6 chests |
| 39 | Whirlpool Deep | 85 s | prize + 7 chests |
| 40 | The Sunken Crown | 90 s | follow the trail and bring up the Sunken Crown |

- Gems still pay coins, and there are rocks and sacks. The crabs become hermit crabs and eels. Chests pay coins by tier (10, 20, 40, 80).
- Stars: 1 for passing, 2 for passing with 15 s left, 3 for also opening every chest on the level.
- One new level a day, with its own date. Tries are unlimited and replays can happen any time. The anti-reroll rule applies (PRs #887, #1121).
- New Season sends this part back to level 31. The way in and the Treasure Book are kept for good.

## Treasure Book and rewards *(rec)*

- **Treasure Book**: 30 treasures in 4 tiers (common coins and cups up to a super rare Sunken Crown and the Kraken's Pearl). It's kept for good, like the Monster Book.
- **Shop boosts** (these levels only): **Diving Bell** (+10 s underwater) and **Spyglass** (the map square glows for the whole go). A treasure can never be bought.
- Achievements: First Chest, X Marks the Spot (10 map prizes), Map Maker (a secret wreck), Shark Dodger, Treasure Hunter (15 kinds), Sunken Crown, Full Treasure Book.
- **Treasure Book trophy**: bronze for 10, silver for 20, gold for 30.
- Claw looks earned: Anchor claw, Chain rope, Bubble trail. Also a Pirate hat for Nugget.

## Server and data

- Same `diamond` function and replay. Levels 31-40 are accepted. `canStart` checks the way in.
- Questions: at `levelStart`, the server reads the pupil's ladder, builds the level's questions (with the cap) from the seed, and keeps the answers on the server. `answer` marks each one with `solveClaim` and records it per ladder pack, so the pupil's ladder place moves.
- The map square comes from the field's own random stream (`STREAM.map`). The replay checks that the prize was grabbed in that square.
- Save: `seas` (this season: deepest, date, stars), `lifetime.treasures`, and `mapPieces`.
- Migration: the measures, 7 achievements (each with `how` and `tier`), the trophy, and the `diamond_levels` level check widened to 40. Update the row count in `progress_access.test.sql`.

## Art

- 10 sea-floor backgrounds (using the full-screen mirrored background from PR #1158) with a light water tint on top.
- 4 chest sprites (one per tier) and 30 small treasure pictures for the book.
- The map card (an old parchment frame), the shark, the octopus, the eel, the diving-grabber claw head, and the trophy.
- Painted on the gaming PC straight away (Remote Control), the same way as the other parts.

## Stages

0. *(optional)* Move levels 1-30 onto the ladder.
1. Rules and simulator: chests, locks, map squares and clue kinds, the cap, sea creatures, tests.
2. Ladder questions in Diamond Drop: `levelStart` / `answer` on the ladder, Help me, ladder place moves.
3. Screens: the Sunken Treasure tab, grid overlay, map card, chest pop-up, Treasure Book.
4. Server and migration.
5. Hub fit: Shop, claw looks, How to play, What's new.
6. Art, then go live.

## Open questions for James

1. Move levels 1-30 onto the ladder too *(rec: yes, as its own PR first)*?
2. Unlock after bed 30 *(rec)*?
