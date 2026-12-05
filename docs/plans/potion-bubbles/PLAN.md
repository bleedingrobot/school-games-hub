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
- Bella: "Crazy bubbles! Rare bubbles are twice as likely now!" on a pop (James, 4 Dec 2026 NZ; was "Look at them all!"), and "A new rare bubble! Quick, pop it!" as a rare bubble the pupil
  hasn't got floats up (at most once each 20 s).

## More bubbles (James, 4 Dec 2026 NZ: "Do 1, 6, 7, 9 and 10")

From a brainstorm of ten ideas, James picked these five. No migration: all of it lives in the shop save.

- **Lucky bubble** (green, clover): rolled like a crazy bubble (`specialAt(seed, 'lucky', k)`, 1 in `LUCKY_ODDS` 25 ten-second
  chances, so about every 4 min), popped with no question (`luckyAt`, checked like `crazyAt`, `Saved.luckyTaken`). Adds
  `LUCKY_ANSWERS` (5) to `Saved.lucky` (at most `LUCKY_MAX` 15); each right, unhurried answer while it's above 0 pays its
  burst again (`marked.lucky`) and uses one.
- **Rush bubble** (orange, ⚡×3): rolled the same way (`RUSH_ODDS` 25, `rushAt`, `Saved.rushTaken`). Pops `Shop.rushFrom` /
  `rushUntil`: for `RUSH_SECONDS` (30) every maker makes `RUSH_TIMES` (3) x full speed, magic or not (`advance` works the rush
  out as its own part, so the browser animates it too). Another while one runs adds 30 s.
- **Streak bubble** (🔥 and the streak): `Saved.streak` counts right, unhurried answers in a row (a wrong one sets 0;
  too-quick ones change nothing). Every `STREAK_EVERY` (5) the server puts up `Saved.streakBubble {at, size}` for
  `STREAK_STAY` (20) s; popping it (`streakAt`, must match, once) pays `STREAK_SECONDS` (10) s of full-speed coins per answer
  in the streak (streak counted up to `STREAK_MAX` 50).
- **Seasonal bubbles**: `SEASONAL_BUBBLES` in config (the Christmas bauble bubble, December only, 1 in 30 open chances, 6 min
  prize). Its tier is `RARE_BUBBLES.length + j` (`ALL_BUBBLES`); `rareTier` rolls it first with its own draw in its NZ months,
  so the other bubbles' rolls are unchanged. Kept in `Shop.seasonFound` / `seasonFoundOn` (not `found`, so `potion_book`
  and the Complete Bubble Book stay at 17). Own page in the Bubble Book. Painting `bubbles/bauble.webp` (drawn stand-in until
  then).
- **Shiny bubbles**: about 1 in `SHINY_ODDS` (20) rare bubbles is shiny (`shinyAt(seed, k)`, sent as `shiny: true` in
  `rares`). Gold sparkles (`.ps-rare__shiny`), `SHINY_TIMES` (3) x the prize, `Shop.shiny[tier]` counts them for the book;
  2 hub points the first time each kind is found shiny (`potion-shiny:<id>`).
- Bella: four new lines (lucky, rush, streak bubble up, shiny), plus "a new bubble" for the bauble.
- Preview tools: Crazy / Lucky / Rush bubble, "Streak of 4", and every rare bubble shiny or not.

## The pause and the effects strip (James, 4 Dec 2026 NZ)

- **Pause while a question is open.** Bubbles run on game time: server time − `Saved.paused`. Opening a question sets
  `Saved.openAt`; an answer, `close: true` (Back to the shop without answering), a new question or a page load ends it
  (`endPause`, at most `PAUSE_MAX` 120 s): `paused` grows by the time it was open, and the wizard (`wizardAt`) and a running
  rush (`rushUntil`) are moved on by the same. Rares, crazy/lucky/rush bubbles, crazy spells and the streak bubble are all in
  game time, so none of them come, run out or drift off while a pupil answers. The views carry `paused`; the browser holds
  its game clock still while asking. The shop keeps making coins meanwhile.
- **Effects strip** (crazy, rush, lucky, streak) moved out of the cauldron zone to a small strip under the top buttons, so it
  never covers the bubbles.
- Bella on a crazy pop: "Crazy bubbles! Rare bubbles are twice as likely now!"

## Fast fingers bubble (James, 6 Dec 2026 NZ)

"Fast fingers bubble, last 30 seconds, pop as many bubbles as you can and get paid for them all at the end with one question. Normal bubbles one tap to pop, special bubbles 5 taps."

- Special kind `fast` (FAST_ODDS 30, about every 5 minutes), pink 👆 bubble, one tap to start. `fastAt` pop; server keeps `fast: { until }` (game time) and `fastTaken`.
- For FAST_SECONDS (30): ordinary bubbles pop with one tap and are counted in the browser (no question each, at least 3 lots drawn); crazy/lucky/rush/streak/rare bubbles need FAST_TAPS (5) taps and do their usual thing. A rare one is sent as `catchAt`: into the Bubble Book now, queued for the end question. Wizard bubble, burst and call wait.
- Time up: the browser opens a question with `fastBubbles`; the server caps it at FAST_MAX (120) and a right answer pays FAST_EACH (1) s of full-speed coins per bubble plus every caught rare's prize. A miss pays none of it. The count is the browser's word, so the cap is the guard: at most 120 s of coins every ~5 minutes, and only with a right answer.
