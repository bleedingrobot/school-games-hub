# Sea Battle (id `seabattle`): plan

**Status (22 Dec 2026 NZ):** built, with its go-live PR open, switched on for every class. The home card is a picture of the game's own 3D sea until the painted one is back ([SEABATTLE-ART-PLAN.md](SEABATTLE-ART-PLAN.md)). Not yet played by two signed-in pupils, nor on a real iPad or Chromebook.

James approved all ten of list 18 on 22 Dec 2026 (`docs/handover/open-source-games.md`, "List 18"). Each child plays on their own device with their own ladder questions, on the shared two-player rooms ([game-guide/12-two-player-live.md](game-guide/12-two-player-live.md)).

## Where it comes from (licence)

[NavalGame](https://github.com/Isma-L154/NavalGame) by Ismael Leon, **MIT** (copy in `shared/seabattle/LICENSE`, credited in How to play). Kept: the boats and squares, and how the computer hunts beside a hit. Ours: the code, both throwing at once, pearls and powers, seas, captains, voyage, looks, the 3D sea and every screen. It is a pencil-and-paper game older than any brand; nothing uses the famous toy's name, look or words.

## The short version

- **Hide your boats** (drag, tap to turn, or Mix up), then both sides **aim and throw at the same moment**, so nobody waits for a turn. Toy boats and water balls: a sunk boat floats with its crew in a life ring.
- **Question break** before the first throw and after every third: two of your own ladder questions, at the same time. One right: 2 pearls, both: 3. Pearls buy an extra ball (1), a dolphin that looks at 9 squares (1), a big splash (2) or a bubble that bounces a hit (2).
- **Friends:** pick a sea and challenge from the game or the Lobby. 25 seconds to aim, and once one has thrown the other has 9 more. If one drops out, the computer plays for them until they are back. The room never sends where hidden boats are.
- **20 captains** in five seas, no clock. Three on day one, then one new one a NZ day (two on a Double Turns Day, all on Unlimited today): **18 school days of new play**. Three stars each (win, two boats afloat, quickly) and a look to win from each.
- **Long Voyage:** crew after crew with one fleet. Sunk boats stay sunk, but a right answer floats one again. Open any day.
- A **maths set** (5 questions) gives 2 points + 1 per right answer, inside the daily cap.

## Seas

Sunny Bay (plain), Coral Cove (coral no boat can hide on), Treasure Lagoon (chests with pearls), Iceberg Sound (9 by 9, five boats), Octopus Deep (ink: one ball fewer).

## Beatable

`node scripts/seabattle-sim.mjs` plays three pretend pupils against every captain on the real rules and fails if a beginner who has lost three times still wins under 1 in 4. 22 Dec 2026: a beginner wins 95% against Pip and about 20% first go against the last captains, and 68 to 97% after three losses (each loss makes that captain easier). A battle is 10 to 11 throws, about 3 minutes. Voyages reach 4 to 7 crews, best 8 to 11.

## Two devices on slow wifi

Two real browsers (computer and phone size) through `scripts/slow-wifi.mjs` (250 to 450 ms each way, 150 kbps), with the phone's wifi cut for 9 seconds: the computer stepped in, the phone got its seat back, and both ended on the same board and result. How to repeat it: `preview/seabattle/main.tsx`.

## Achievements, trophy, quests, boards

Migration `20261222220901_seabattle.sql`. Nine achievements (First Splash, Friendly Waters, Pearl Diver, Lifesaver, Boat Finder, Friendly Champion, Old Sea Dog, Back to Sea, Ruler of the Seas), the Golden Anchor Trophy (20 different days), quests Sea Day and Sea Week. All count the server's own tallies, never the device's save. Boards: wins against friends, captains beaten, longest voyage, most hits in a row (`beaten`, `voyage`, `streak` in the save: keep those names).

## Next ideas

Two crews of two; a class ladder of friendly wins; seasonal seas; theme music from the gaming PC.
