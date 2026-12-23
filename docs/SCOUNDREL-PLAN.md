# Dungeon Scoundrel (id `scoundrel`): plan

**Status (24 Dec 2026 NZ):** live, switched on for every class (PR #1742), with all its paintings and tune in the PR after it. Not yet played by a signed-in pupil, nor on a real iPad or Chromebook.

James picked it from the open source card games list on 23 Dec 2026 ("Do 1, 2 and 3"; this is number 2).

## Where it comes from (licence)

[Dungeon Scoundrel](https://github.com/ehgzao/DungeonScoundrel) by Gabriel Lima, **MIT** (copy in `shared/scoundrel/LICENSE`, credited in How to play), itself a grown-up version of the card game Scoundrel. Its pictures are dark, with skulls and blood, so **none are used**. Kept: rooms of four cards, weapon minus monster, one potion a room, leaving one card behind, running away, streaks, heroes with powers, charms (its relics), shops, events and bosses. Ours: the rewritten rules (the server can play a go again), the numbers, floors, doors, hideout, story, looks and every screen.

## The short version

- **Story:** Goldwing the dragon pinched the village's treasure. You, the Scoundrel, pinch it back.
- **A room is four cards.** Monsters cost hearts (their number minus your weapon's), weapons last 3 bops, one potion a room, tricks, one pocket. Use three and sneak on; the fourth comes with you. Bops that cost nothing are perfect, and a streak makes you stronger (up to 3).
- **Doors** after every second room: campfire, shop, locked chest, mystery or a tough room. 28 charms, 10 mysteries.
- **24 floors** in 6 dungeons, each with a boss that calls for help and thumps you when you ask for more cards. 3 stars a floor: cleared, half your hearts left, 4 perfect bops in a row.
- **The Deep** (after floor 3) never ends. The **daily deck** is the same for the whole school: Scoundrel only, no hideout.
- **6 heroes** (new ones after floors 2, 6, 10, 14 and 18, each with a right answer) and a **hideout** of small helps bought with coins and a right answer.
- **A hint** (💡) always shows a good move, and the first floor points the way by itself.

## Days of new play

3 floors on day one, then 1 new one a NZ day (2 on a Double Turns Day, all on Unlimited today): **22 school days**. Every day also has its own daily deck. Replays, the Deep and the daily deck are free. All `scoundrel` numbers are in `shared/scoundrel/config.ts`.

## Maths

Way A, from the pupil's own ladder focus. Seven moments: lucky start (a charm), pick the lock, magic whetstone (once a trip), second wind (once a trip), double loot, a new hero, the hideout. Five make a set: 2 points and 1 for each right answer, inside the daily cap. A wrong answer never costs anything but the reward.

## Beatable and fair

`node scripts/scoundrel-sim.mjs 40 floors` (or `15 modes`) plays three pretend pupils on the real rules. 24 Dec 2026: a beginner clears the first floors every time, later ones 60 to 98% of the time and bosses 35 to 45%; a thinker 78 to 100%. A floor is 15 to 70 moves, 2 to 6 minutes. The Deep: 15 to 20 rooms for a beginner, 70 for a thinker, about 100 at best. The daily deck is won about two times in three.

## What the server decides

Everything that counts. The browser sends a finished go as its setup and moves, the function plays it again (`replay`) and works out the win, stars, rooms, score, streak and charms itself. The save (coins, hideout, heroes, the half-finished go) decides nothing that counts.

## Achievements, trophy, class quests, boards

Migration `20261223210844_scoundrel.sql`. Ten achievements (First Loot, Lock Picker, Up Again, Toadstool Tamer, The Whole Gang, Deep Down, Charming, Ten Sneaky Days, Loot Mountain, Goodbye, Goldwing) and Scoundrel's Crown Trophy for all 24 floors. **Class quests:** Sneak Squad (a trip on 5 of 7 days) and Pinch It Back (10 trips in a week). **Boards:** deepest in the Deep, best daily deck, longest perfect streak, dungeon stars, all from the server's own numbers.

## Next ideas

A seventh dungeon; daily decks with a twist (all mushrooms, double gold); a class total on the daily deck.
