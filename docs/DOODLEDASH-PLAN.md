# Doodle Dash (id `doodledash`): plan

**Status (22 Dec 2026 NZ):** **live** since about 10:50pm (PR 1693), switched on for every class, with all six paintings. On the shared two-player rooms ([game-guide/12-two-player-live.md](game-guide/12-two-player-live.md)). Not yet played by two signed-in pupils, nor on a real iPad or Chromebook.

James approved all ten of list 18 on 22 Dec 2026 (`docs/handover/open-source-games.md`, "List 18"). Each child plays on their own device with their own ladder questions. (`doodle` is Doodle Drive, so this one is `doodledash`.)

## Where it comes from (licence)

[doodle-dash](https://github.com/chillshreyansh-netizen/doodle-dash) by chillshreyansh-netizen, **MIT** (copy in `src/games/doodledash/LICENSE`, credited in How to play). Kept: the race to be guessed, and Nib. Ours: everything on the screen, a new brain for Nib that knows more words and runs in plain TypeScript, tricks, pages, rivals, album and Marathon. Nib learnt from, and rivals draw with, Google's Quick, Draw! drawings (**CC BY 4.0**, credited in How to play and `art/CREDITS.md`).

## The short version

- **A word:** both see and hear it at the same moment ("Draw a cat!") and have 20 seconds. Nib says what it sees as they draw. The first drawing Nib gets wins 3 points; the other one then has 6 seconds left for 1 point. Then both drawings are shown side by side. The last word is double; a level match gets one more word (two at most).
- **Question break** before the first word and every second one after: both answer two of their own ladder questions at once. One right fills 2 ink pots, both right 3. If one finishes first they can scribble on the page and Nib guesses it.
- **Tricks**, one pot each, once a word: **Peek** (a faint drawing to trace), **Kind Nib** (easier to please), **Splat!** (ink over the other page for 3 seconds).
- **Friends:** pick a page, challenge from the game or the Lobby, 6 words. Set cheers only, no typing. If one drops out, the computer draws for them until they are back.
- **Doodle Street:** 24 rivals, four on each page, 4 words. Three can be met on day one, then one more a NZ day (two on a Double Turns Day, all on Unlimited today), so about 21 school days. Three stars each (win; Nib guessed every word; a word within 5 seconds) and a first-win pen or hat for Nib.
- **Marathon:** word after word on your own, a little less time for each, three misses and it's over. Two ladder questions every 5 words.
- **Word album:** every word Nib has guessed from you, with your quickest time.
- A **maths set** (5 questions) gives 2 points + 1 per right answer, inside the daily cap.

## Pages

Scrap Paper (plain), Vanishing Ink (lines fade), Wobbly Desk (the page rocks), One-Line Lane (the pen never lifts), Mirror Lake (left is right), Nib's Lab (a different one for each word). Only what the pupil sees changes; Nib always reads the ink itself.

## Nib

A small neural network (`shared/doodledash/brain.ts`, 230 KB of numbers) that gives the same answer in the page and in the match room. A page says "Nib got it" with its drawing; the room asks its own Nib before it counts, so a changed page can't win. The time comes from the drawing device, but never more than 0.8 seconds before the room heard, so slow wifi isn't a loss.

To change the words: `scripts/doodledash/` (`fetch.py`, `pictures.mjs`, `train.py`, `export.py`, `samples.mjs`; about 25 minutes of training on 4 processor cores), then look at every picked drawing before it goes in `samples.ts`. The order of the words is also the order of the pupils' albums.

## Safe drawings

A friend can see a drawing only while the match is on, nothing is kept or shown to anyone else, and the words are set. The same rules as board game challenges decide who can play whom.

## Achievements, trophy, quests, boards

Nine achievements (First Doodle, Art Buddies, Ink Filler, Speedy Pencil, Nib Knows, Doodle Champ, Street Artist, Doodle Days, Doodle Legend), the Golden Pencil Trophy (20 different days), quests Doodle Day and Doodle Week. Quick words and words guessed only count in friends' matches, because the room vouches for those. Boards: wins against friends, words in the album, best Marathon, fastest word (`board` in the save: keep those names).

## Next ideas

Teams of two on one page (co-op); themed word packs (space, farm, Aotearoa) once Nib is taught more; a class ladder of friendly wins.
