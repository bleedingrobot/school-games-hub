# Three word games (James, 26 Dec 2026: "All three, in that order", teachers only at first)

They live in `src/literacy/` and open from cards on the home page while Literacy is picked (`src/literacy/games.ts`; each has its own address, `/word-battle`), for whoever literacy is open to: teachers, and a class once a school admin opens it. They save to accounts with points, achievements, a trophy each and leaderboards (`../literacy-in-hub/PLAN.md`, stage 6). A new word game needs an entry in `games.ts`, a `SaveKind` in `src/literacy/wordSaves.ts`, and a migration like `20261227080117_word_games.sql` for its row in `hub_games`, `word_game_saves`' list of games, its counts, measures and trophy.

Try them without signing in: `PREVIEW=literacy npx vite --config vite.game-preview.config.ts`, then `/preview/literacy/index.html#/word-battle`.

## 1. Word Battle (`src/literacy/word-battle/`)

Make words from 16 tiles to beat nine monsters in three lands. Adapted from Lexicell (MIT) in shape, with our own monsters, powers and rules.

- **Letter teams** are the learning: each land has one (igh, tch, tion…), its gold tile is always joined up, and words with it hit twice as hard. A boss only goes once the pupil hears a team word and spells it from memory; a miss shows the word, and the same word is asked again after the boss is knocked down a second time.
- **Words that count:** `words.txt`, SCOWL's British and Australian lists up to size 60, 3 to 10 letters, rude words taken out, a few kupu Māori and Kiwi words added. Edit it by hand from now on (first line: everyday words, used for hints; second: the rest). Kupu that need a macron are left out because the tiles have none.
- **How hard:** `node scripts/word-battle-sim.mjs 60 easy|normal|hard` plays whole games with three kinds of speller. Aim: on Normal a pupil who only finds 3 and 4 letter words wins now and then, one who finds 5 letter words mostly wins.
- **Voice:** `finishLine` in `teams.ts`, recorded with `scripts/voice-clips.py word-battle` (the Word Wizards voice).
- **Art:** drawn in `Beast.tsx`; a painting dropped in `art/<id>.webp` (or `art/land-<land>.webp`) takes over by its file name.

## 2. Word Factory

`src/literacy/word-factory/`. Customers order a word by its meaning; the pupil builds it from parts (un + break + able) and pulls the lever for how it joins (just join, drop the e, double the last letter, change y to i). The idea of a word factory comes from Word Builder Lab (MIT); the words, rules and screens are our own.

- **Twelve shifts in four wings** (`WINGS` in `words.ts`): simple parts; drop the e and doubling; y to i; mis, dis, pre, able, ment. The last shift of each wing is a boss fight with sentence gaps instead of meanings. Every shift ends in a 45 second word rush.
- **Mistakes:** the first one explains, the second shows the word and it comes round again at the end. Making a different real word is never a miss (`isReal`). No whole word is ever shown spelled wrong.
- **New words:** add them to `WINGS`, use `KEEP_OFF` in `rules.ts` for parts that would make a second good answer, run a blind check (someone answers without the key), then record the clips (`scripts/voice-clips.py word-factory`).
- **Coins** buy eight machines that change play a little (`MACHINES`).

## 3. Sentence builder: Mega Mech (`src/literacy/mega-mech/`)

- A giant robot does what your sentence says. Tap Who, Did what, Where, When, How and Joining word cards in any order that makes a proper sentence, then FIRE. Every proper order is taken; a wrong one says what it needs (`check` in `cards.ts`).
- Joined sentences, a when/where/how starter, a shape not used yet in this fight and the monster's weak spot all hit harder, so the same short sentence gets weaker.
- Every third turn is a Mega Blast (`blasts.ts`): join two short sentences. Every good joining word, place and order counts; a missed one comes back.
- Twelve monsters in three cities, a new card after each, then they come back bigger. Losing keeps every card.
- The finished sentence is read by the device's voice, since it could be any of thousands. No recorded clips.
- To add a card: any Who must go with any Did what (past tense). Say "the monster" in a Did what card and the second one turns into "it", so the words must still read well with "it".
- The Mega Blast pairs and cards had a blind check by Fable on 26 Dec 2026.
