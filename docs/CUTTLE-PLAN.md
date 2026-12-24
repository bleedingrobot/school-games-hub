# Cuttle Cove (id `cuttle`): plan

**Status (23 Dec 2026 NZ):** live since about 10:12pm, on for every class (PR #1740); the card creatures followed. Not yet played by two signed-in pupils, nor on a real iPad or Chromebook.

James picked this from a list of open source card games on 23 Dec 2026 ("Do 1, 2 and 3"; this is number 1). Each child plays on their own device with their own ladder questions, on the shared two-player rooms ([game-guide/12-two-player-live.md](game-guide/12-two-player-live.md)).

## Where it comes from (licence)

The rules are Cuttle, a two-player battle with an ordinary pack of cards, from [cuttle-cards/cuttle](https://github.com/cuttle-cards/cuttle), **MIT** (copy in `shared/cuttle/LICENSE`, credited in How to play). The code, sea theme, rivals, pearls, Deep Dive, looks and every screen are ours. Because it is a real card game, pupils can play it at home with real cards.

## The short version

- One thing each turn: play a card for points, **scuttle** a smaller card, play its trick or helper power, or take a card. First to 21 wins; kings lower the goal, jacks steal, queens guard, 8s show the other hand. A 2 can **snip** a trick as it is played, and the other player can snip back.
- **Question break** before the first turn and after every fourth turn each: two of your own ladder questions, at the same time. One right: 2 pearls, both: 3. Pearls buy an extra card (1), a peek at their hand (1) or a bubble that saves one card (2).
- **Friends:** the easy pack (numbers, J, Q, K) or the whole pack. 45 seconds a turn; if one drops out, the computer plays for them until they are back. The room never sends a hidden hand.
- **24 rivals** in six seas, no clock. The first nine each bring in one or two new cards, so nobody has to learn 13 powers at once. Three on day one, then one new one a NZ day (two on a Double Turns Day, all on Unlimited today): **22 school days of new play**. Up to three stars each (win, keep them under 8, quickly). Stars win card backs and tables.
- **Deep Dive:** rival after rival, 100 metres deeper each time, with 2 breaths of air. A right answer after a win gives one back. Open any day.
- A **maths set** (5 questions) gives 2 points + 1 per right answer, inside the daily cap.

Tapping Extra, Peek or Bubble says what it does and what it costs; a Use button in that box spends the pearls (25 Dec 2026).

## Beatable and fair

`node scripts/cuttle-sim.mjs` plays three pretend pupils against every rival on the real rules (also `dive` and `friends`). 23 Dec 2026, 40 goes each: a beginner wins about 73% against Pippa Prawn and 3% first go against Captain Inkwell, and 45% or more against everyone after three losses (each loss makes that rival easier). A match is 4 to 16 turns, half a minute to three minutes plus questions. A dive ends about 100 metres down for a beginner, 600 for a good player, 1200 for a sharp one. Between friends, going first wins 40 to 53%.

## Two devices on slow wifi

Two real browsers (computer and phone size) through `scripts/slow-wifi.mjs` (250 to 450 ms each way, 150 kbps), with the phone's wifi cut for 9 seconds: the computer stepped in, the phone got its seat back, and both ended on the same result. How to repeat it: `preview/cuttle/main.tsx`.

## Achievements, trophy, quests, boards

Migration `20261223210315_cuttle.sql`. Nine achievements (First Deal, Table for Two, Pearl Diver, Deep Breath, Super Scuttler, Friendly Shark, Card Collector, High Tide, Ruler of the Cove), the Golden Cuttlefish trophy (20 different days), quests Cove Day and Cove Week. All count the server's own tallies, never the device's save. Boards: wins against friends, stars, deepest dive, fastest win (`total`, `deep`, `quick` in the save: keep those names).

## Next ideas

A card puzzle a day ("win this turn"); three-in-a-row matches between friends; a class ladder of friendly wins.
