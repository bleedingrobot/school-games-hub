# Rumblewild (id `rumble`): plan

**Status (23 Dec 2026):** live and on for every class once this file is on main, with paintings, Bella's clips and theme music. Not yet played by two signed-in pupils, nor on a real iPad or Chromebook.

James asked for three open source card games like Magic on 23 Dec 2026 ("Let's add all three"). This is the one made from Duelyst: cards that turn into pieces on a board. Each child plays on their own device with their own ladder questions, on the shared two-player rooms ([game-guide/12-two-player-live.md](game-guide/12-two-player-live.md)).

## Where it comes from (licence)

[Open Duelyst](https://github.com/open-duelyst/duelyst), **CC0** (copy in `shared/rumble/LICENSE`, credited in How to play). Kept: the idea of a card battle on a grid with a champion to protect, a hand, and more to spend each turn. Ours: the name, the code, every card, crew, rival, land and picture. None of its names, art, sounds or card texts are used.

## The short version

- A 7 by 5 board. Each side has a **champion** (20 hearts) and 20 cards. Cards cost **sparks**: 2 on turn one, 1 more each turn, up to 8. A card lands beside your side as a critter, or is a one-off trick. Critters move up to 2 squares, then **bonk** a neighbour, who bonks back. Take all the champion's hearts to win. Critters go "pop"; nobody is hurt.
- **Maths:** one of your own ladder questions while the other side takes its turn. Right: 1 extra spark next turn. Nobody waits: a question is only ever asked while it isn't your go.
- **55 cards**: four crews of six (Emberpaws fast, Mossbacks tough, Tidetails tricks and ice, Stormwings fly) and 30 wild ones. Seven keywords, each with its own picture and one plain sentence.
- **25 rivals** in five lands. Five on day one, then one new one a NZ day (two on a Double Turns Day, all on Unlimited today): **21 school days of new play**. Each gives a card or a crew the first time, and three stars (win, 10 hearts left, quickly).
- **My cards:** pick which 20 each crew plays with (at most two of each), or "Fill it for me".
- **Wild Run:** battle after battle with one champion's hearts. After each win, a right answer gives 5 hearts back and there is one treasure of three to pick. Open any day.
- **Friends:** pick a land and challenge from the game or the Lobby. Each plays their own crew and cards. If one drops out, the computer plays for them until they are back. The other side's hand is never sent, only how many cards are in it.
- A **maths set** (5 questions) gives 2 points + 1 per right answer, inside the daily cap.

## The first battle (25 Dec 2026)

Until Squeak is beaten, that battle has a coach (`src/games/rumble/coach.ts`): one short line at a time about sparks, cards, the two numbers, waking up, moving, bonking, spark stones, the power and swapping. In every battle, both first hands hold a critter that the first 2 sparks can pay for (`cheapFirst`), and hearts are red on the board as they are on cards.

## Lands

Sunny Meadow (spark stones), Mossy Woods (stumps in the way), Bubble Shore (pools give a bubble that soaks up one bonk), Berry Peaks (berries make a critter bigger), Crystal Crown (all of them).

## Beatable and fair

`node scripts/rumble-sim.mjs` plays pretend pupils on the real rules (`rivals`, `crews`, `run`). 23 Dec 2026: a beginner beats Squeak 92% of the time and the last rivals 13 to 29% on a first go, and 68 to 99% after three losses (each loss makes that rival easier). Between friends the first player wins 52%, and the four crews win 53, 51, 50 and 49%. The Wild Run's middle is 3 battles for a beginner, 7 for a good player, 13 for a sharp one, best 21.

The side that goes second gets one extra spark a turn between friends (`shared/rumble/duo.ts`); without it the first player won 65 to 73%.

All 25 rivals were also played through the real buttons in a browser, over laptop, iPad and phone sizes.

## Two devices on slow wifi

Two real browsers (laptop and phone size), the phone through `scripts/slow-wifi.mjs` (250 to 450 ms each way, 150 kbps) with its wifi cut for 9 seconds: the computer stepped in, the phone got its seat back, and both ended on the same result. How to repeat it: `preview/rumble/main.tsx`.

## Achievements, trophy, quests, boards

Migration `20261223210042_rumble.sql`. Nine achievements (First Rumble, Friendly Rumble, Bright Spark, Second Helping, Critter Popper, Top Card, Card Shark, Wild at Heart, Ruler of the Wild), the Golden Paw Trophy (20 different days), quests Rumble Day and Rumble Week. All count the server's own tallies, never the device's save. Boards: wins against friends, rivals beaten, longest Wild Run, biggest bonk (`beaten`, `best`, `bonk` in the save: keep those names).

## Next ideas

A fifth crew; a draft match where both friends pick cards from the same pile; a class ladder of friendly wins; seasonal cards.
