# Five Lands (id `lands`): plan

**Status (24 Dec 2026 NZ):** live since 23 Dec, switched on for every class (PR #1734), with every painting and the theme music. Not yet played by two signed-in pupils, nor on a real iPad or Chromebook.

James asked for open source card games like the big one and said "Let's add all three" (23 Dec 2026). This is the first of the three. Each child plays on their own device with their own ladder questions, on the shared two-player rooms ([game-guide/12-two-player-live.md](game-guide/12-two-player-live.md)).

## Where it comes from (licence)

[Monks and Mages](https://github.com/lijim/monks-and-mages) by Jimmy Li, **MIT** (copy in `shared/lands/LICENSE`, credited in How to play). Kept: put down lands to grow your magic, call up creatures, cast spells, and decks of two kinds. Ours: the code, every card, name and word, sparks from maths, the wizards, tower, looks and screens. Its pictures are other people's photos, so none are used. **Nothing from Magic: The Gathering** (names, words, symbols, colours of mana, card frame).

## The short version

- 20 hearts each. On your turn: **one land** (one more magic every turn), then creatures and spells, then attack. New creatures wait a turn unless Quick. An attacked creature hits back. **Guards** must be attacked first, **Flyers** go past them, **Throwers** are never hit back, a **Bubble** stops one hit.
- Each land plays its own way: Whispering Grove (big creatures, extra lands, healing), Ember Peak (quick, hot sparks), Singing Tide (cards, and waves that send creatures home), Stone Hills (guards), Starlight Moor (flyers and tricks).
- **Question break** before turn 1 and every third round: two of your own ladder questions, both players at once. Right answers win **sparks**: one spark is one extra magic, two draw a card.
- **Decks:** two lands and 24 cards, two of each at most. 35 cards to start, **25 more to win**, one from each wizard. "Make it for me" builds a fair deck; a deck is kept for each pair of lands.
- **25 wizards**, no clock. Three on day one, then one new one a NZ day (two on a Double Turns Day, all on Unlimited today): **22 school days of new play**. Three stars each. A wizard who beats you gets easier next time (up to three times).
- **Wizard Tower:** floor after floor with the hearts you have left. A right answer between floors wins 6 back. Open any day.
- **Friends:** challenge from the game or the Lobby. 45 seconds a turn, turns alternate, and the computer steps in for somebody who drops out.
- A **maths set** (5 questions) gives 2 points + 1 per right answer, inside the daily cap.

## The first duel (25 Dec 2026)

James asked for a slow start and clear resources. Until Button is beaten, that duel is **guided** (`guided` on the setup, `src/games/lands/coach.ts`): it starts with a turn, not questions, the first hand always holds a creature that costs 1, and a coach gives one short line at a time. For everyone: magic is numbers beside each land's picture (🌿 1/2), a card shows which land its magic must come from, and a card you can't play says why ("It needs 1 🔥 from Ember Peak").

## Beatable

All numbers are in `shared/lands/config.ts`. `node scripts/lands-sim.mjs wizards|tower|decks` plays pretend pupils on the real rules, and `wizards` fails if a beginner who has lost three times still wins under 30%. 24 Dec 2026: a beginner wins 80% against Button and about 10% first go against the last wizard, and 33 to 100% after three losses. A duel is 6 to 12 turns, about 3 to 5 minutes for a pupil. Every pair of lands wins 39 to 67% of its games against the others. The tower's middle climb is 4 floors for a beginner, 7 good, 9 sharp.

## Achievements, trophy, quests, boards

Migration `20261122000400_goblinstorm_storm_lands.sql
20261218093812_cinderwatch_more_lands.sql
20261223191702_lands.sql`. Nine achievements (First Spell, Wizard Friends, Bright Spark, Heart Healer, Creature Tamer, Friendly Duellist, Card Sharp, Back for More Magic, Ruler of Five Lands), the Golden Wizard Hat (20 different days), quests Wizard Day and Wizard Week. All count the server's own tallies, never the device's save. Boards: wins against friends, wizards beaten, highest tower floor, most hearts left (`beaten`, `floor`, `proud` in the save: keep those names).

## Next ideas

A sixth land with its own 12 cards; a draft duel (both pick from the same cards); a card book with every painting.
