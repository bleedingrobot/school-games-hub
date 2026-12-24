# Tower Tussle (id `tussle`): plan

**Status (23 Dec 2026 NZ):** live and switched on for every class (PR #1735), with Bella's clips, all its paintings and its theme music. Not yet played by two signed-in pupils, nor on a real iPad or Chromebook.

James asked for open source card games on 23 Dec 2026 and said "Let's add all three"; this is the third. Each child plays on their own device with their own ladder questions, on the shared two-player rooms ([game-guide/12-two-player-live.md](game-guide/12-two-player-live.md)).

## Where it comes from (licence)

[ArcoMage HD](https://github.com/arcomage/arcomage-hd) by Tom Chen, **MIT** (copy in `shared/tussle/LICENSE`, credited in How to play). The licence covers the code only: the original game's name, cards and pictures belong to its owners, so **none are used**. Kept: three things to spend, a wall in front of a tower, playing or swapping a card, "play again" cards and how the computer scores a card. Ours: the 44 cards, both choosing at once, stars and powers, lands, rivals, the climb, looks and every screen.

## The short version

- Each round both sides are given bricks, stardust and acorns, then **choose a card at the same moment**. All building lands first, then all bumping. First tower to the land's finish line wins, or knock theirs flat. After 30 rounds the taller tower wins.
- **Question break** before the first round and after every fourth: two of your own ladder questions, at the same time. One right: 2 stars, both: 3. Stars buy a parcel (1), a new hand (1), a double card (2) or a bubble that stops bumps (2).
- **Friends:** all 44 cards for both, so it's fair. 35 seconds to choose, and once one has chosen the other has 12 more. If one drops out, the computer plays for them until they are back. The room never sends the other hand.
- **20 rivals** in five lands, no clock. Three on day one, then one new one a NZ day (two on a Double Turns Day, all on Unlimited today): **18 school days of new play**. Each gives a new card for your deck and up to three stars (win, 5 blocks of wall still up, quickly). Stars win bricks, roofs and flags for your tower.
- **Sky Climb:** rival after rival with one tower. A right answer mends it between floors. Open any day.
- A **maths set** (5 questions) gives 2 points + 1 per right answer, inside the daily cap.

## The first match (25 Dec 2026)

James asked for a slow start and clear resources. Until Dozy is beaten, his match is **guided** (`guided` on the setup, `src/games/tussle/coach.ts`): it starts with a card to pick, the first questions come after round 4, the star powers stay hidden until there are stars, and a coach gives one short line at a time. For everyone: the pots have names, cards say "you get 1 more brick every round", and tapping a star power says what it does before a Use button spends the stars.

## Beatable and fair

`node scripts/tussle-sim.mjs` plays three pretend pupils against every rival on the real rules (`150 cards` also checks every card pulls its weight). 23 Dec 2026: a beginner wins about 80% against Dozy and 20% first go against Queen Ember, and 52% or more against everyone after three losses (each loss makes that rival easier). Matches are 10 to 21 rounds, about 2 to 4 minutes. Between friends neither side has an edge, and no card is a dud (42 to 67% wins).

## Two devices on slow wifi

Two real browsers (computer and phone size) through `scripts/slow-wifi.mjs` (250 to 450 ms each way, 150 kbps), with the phone's wifi cut for 9 seconds: the computer stepped in, the phone got its seat back, and both ended on the same result. How to repeat it: `preview/tussle/main.tsx`.

## Achievements, trophy, quests, boards

Migration `20261223195003_tussle.sql`. Nine achievements (First Bricks, Friendly Neighbours, Star Stacker, Tower Fixer, Big Bumper, Friendly Giant, Busy Builder, Brick by Brick, Ruler of the Towers), the Golden Tower Trophy (20 different days), quests Tower Day and Tower Week. All count the server's own tallies, never the device's save. Boards: wins against friends, rivals beaten, highest floor, biggest bump (`beaten`, `climb`, `bump` in the save: keep those names).

## Next ideas

Choose your own deck; a new land with its own cards; a class ladder of friendly wins.
