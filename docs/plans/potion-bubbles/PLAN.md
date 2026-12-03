# Potion Shop: rare bubbles and the Bubble Book

**Status:** built 3 Dec 2026 NZ (migration 20261203180358_potion_bubbles.sql). Asked for by James, 3 Dec 2026.

## What James asked for

Rare bubbles from 1 in 10 up to 1 in a million, each tier looking more amazing; a book where they are kept; Bella announces
a bubble that isn't in the book yet. James's corrections: add 1:200 and 1:750 (17 tiers), and rare bubbles **float up by
chance and drift off if not popped, like the wizard** (not "one after each right answer, waiting until popped").

## How it works

- **Tiers:** `RARE_BUBBLES` in `shared/potion/config.ts` (17, commonest first, only ever add to the end: saves keep counts by
  position). Odds 10, 25, 50, 100, 200, 250, 500, 750, 1,000, 2,500, 5,000, 10k, 25k, 50k, 100k, 250k, 1M.
- **When:** every `RARE_EVERY` (10) seconds of server time is one chance (`rareChance`). Whether chance k is rare, and which,
  comes from `rareTier(seed, k)`: a hash of a secret seed the server makes per pupil (`Saved.rareSeed`, never sent). Each
  reply carries `rares`: the rare bubbles of the next `RARE_AHEAD` (30 min), so the browser shows each one for `RARE_STAY`
  (14) seconds, rising out of the cauldron, then it's gone. No bubbles on a day with all 100 right answers done.
- **Popping:** `act` with `open: true, rareAt`. The server checks the time is a real rare chance for this pupil, is still
  in the cauldron by its own clock (`rareHere`, 2 s spare), and is newer than the last popped (`rareTaken`). Then it goes in
  the book (`shop.found`, `shop.foundOn`: kept for good, also through new shops) and `rare = { tier, slot }`.
- **Prize:** a right (not too quick) answer to that question adds `rarePrize`: the tier's `seconds` of full-speed coins (at
  least one small burst per 7 s, like the wizard). Prizes: 20 s, 45 s, 1, 3, 4, 5, 10, 12, 15, 30 min, 1, 2, 4, 8, 12 h,
  1 day, 3 days. A wrong answer keeps the book entry, no prize.
- **Points:** 2 hub points the first time each tier is found (`potion-bubble:<id>`).
- **Achievements:** measure `potion_book` (tiers found): Bubble Spotter (1), Bubble Collector (8), Complete Bubble Book (17).
- **Looks:** `src/games/potion/Bubbles.tsx` + `potion.css` (`.ps-rare`): glow grows with the tier; sparkles from tier 3,
  a trail from 6, light rays from 9, colour shift from 12, orbiting stars from 15. Paintings in `art/paint/bubbles/<id>.webp`
  (`docs/potion-art/config.json`, folder `bubbles`), drawn glass bubble until painted.
- **Bella:** `sayNewBubble(name)` for a first find (17 clips); repeat finds get a small card and a sound only.
- **Preview:** `PREVIEW=potion npx vite --config vite.game-preview.config.ts`, Preview tools, "Rare bubble" picks one to
  float up in a few seconds.

## Crazy bubbles (James, 3 Dec 2026)

- A rainbow "×2" bubble may float up at each 10 s chance, about 1 in `CRAZY_ODDS` (15, so about every 2.5 minutes; was 30, doubled by James 3 Dec 2026), rolled
  from the same per-pupil secret (`crazyAt`). Popping it asks no question: every bubble comes `CRAZY_TIMES` (2) as often for
  `CRAZY_SECONDS` (60). Popping another while one lasts doubles again and restarts the minute, up to `CRAZY_MAX` (x16).
- Rare chances sit on a fine grid of 16 per 10 s (`RARE_STEP_MS` 625 ms); a spell of level L opens every 16/L-th one
  (`rareOpen`), so x2 doubles the rare chances, x16 gives one every 0.625 s. Spells are saved (`Saved.crazy`, last 4) so a
  pop is checked against the level when its bubble floated up. Ordinary cauldron bubbles are drawn L times over (up to 8).
- Crazy bubbles themselves never speed up, so a stack stays rare: about 1 in 3 crazy bubbles reach x4, about 1 in 10 x8.
- Bella: "Crazy bubbles! Look at them all!" on a pop, and "A new rare bubble! Quick, pop it!" as a rare bubble the pupil
  hasn't got floats up (at most once each 20 s).
