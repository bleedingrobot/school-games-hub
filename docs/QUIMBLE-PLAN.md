# Quimbleshaw (id `quimble`)

**Status (20 Dec 2026 NZ):** built with the code switch on and drawn stand-in art (see the git log for the PR). Paintings
in docs/QUIMBLE-ART-PLAN.md.

James, 20 Dec 2026 NZ: "build them" (list 5 of `docs/handover/open-source-games.md`, game 5), "you dont have to swap the
bomb": the lit keg stays as the original has it. Maths only from the ladder, on top. Name kept: **Quimbleshaw**.

## Where it comes from (licence)

Quimbleshaw by Marcus Quinn, https://github.com/marcusquinn/quimbleshaw, **MIT licence** for code and art (kept in
`public/quimble/LICENSE.txt`, credited in How to play and the frame's head). Font Press Start 2P, SIL Open Font Licence
(`public/quimble/fonts/press-start-2p-LICENSE.txt`). Taken: `public/js/sim.js`, `art.js`, `render.js`, `room.js` and the
font. Left out: the SEO and meme site page (`public/index.html` text, FAQ, structured data, sitemap), the share card
(`card.js`), the name box, the title pictures, `wrangler.jsonc`, `checks/`.

## How it fits together

- **Ballroom:** the original's ES modules in `public/quimble/js/` (no build step), served as `public/quimble/index.html` in
  a full-window iframe like CatDuck Pinball. `QuimbleGame.tsx` owns the bar (⌂ Hub, Goals, How to play, sound, full
  screen, maths dots), the question pop-up, the guide and saving.
- **Changed from the original:** `main.js` (was `game.js`): menus are page panels (Play, Lucky start, coats), results
  panel (no share card), the touch pad sits over the picture (left: run, right: drop and jump), the picture fits the
  window. `sim.js` takes `startHats` (lucky start). `art.js` has `setOutfit` (coat colour). One ballroom a day counts from
  20 Dec 2026. `hub.js` is the bridge (copied from CatDuck, message key `qs`).
- **Save:** `quimble-save` (JSON text: rank, feathers, rounds, wins, best, coat, coats tried) in `HUB.data`, sent by the
  hub at start (`init`); each change goes back (`save`), and the hub sends it to the server as `stash = { text }` at most
  every 20 s, at once after a round. Messages (same origin only): frame to hub `hello`, `save {data, now}`,
  `ask {id, what, name}`; hub to frame `init {data, mute, config}`, `answer {id, ok}`, `mute {on}`.

## How the maths gets in (way A, from the pupil's ladder)

| Moment | When | Right answer | Wrong / Not now |
|---|---|---|---|
| **Lucky start** (`lucky`) | menu, before a round | start with `LUCKY_HATS` (3) hats on your head | try another question, or just play |
| **Keep your feathers** (`rescue`) | results, after a round that lost feathers | the feathers (and rank) are put back | the loss stands |
| **Bonus feather** (`bonus`) | results, after a 1st or 2nd place | +1 feather | no bonus |
| **New coat** (`wear`) | the first time a coat unlocked by rank is worn | the coat is yours | not worn |

Results get one maths moment a round. A maths set = `VISIT_QUESTIONS` (5) moments: 2 points + 1 per right answer (inside
the 40 a day). Numbers in `shared/quimble/config.ts`; the server is CatDuck's, copied (`shared/quimble/server.ts`).

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** climb the seven ranks (Commoner to Quimbleshaw) against the bots, unlock all seven coats; the hub's
achievements and the Golden Hat Stand Trophy.
2. **Season game?** No. 3. **Play a day:** no limit (three-minute rounds; maths is optional). 4. **Progress:** rank and
feathers on the menu, maths dots on the bar. 5. **Achievements:** Hat Trick, Feather Saver, Head Start (5), Fine Feathered
(10), Best Dressed (5), Unshakeable (10), Lord of the Ballroom (25 sets), Ballroom Regular (10 days). Trophy **Golden Hat
Stand Trophy** (`quimble-trophy`), sets on 20 days. 6. **Home card:** the lord's hat tower in the ballroom
(`docs/quimble-art/config.json`). 7. **Guide:** 5-card welcome (Bella), Skip, "Replay the guide" in How to play. 8.
**Learning design:** maths sits at stops (menu, results), never mid-round; Help me and Hear it come from the shared
pop-up; nothing ranks pupils (the rank is against the bots only).

**Teacher:** on/off switch (starts on), Progress tab "maths sets" column. **Class quests:** Hat Day (1 set on 5 of 7 days),
Hat Week (5 sets). Migration `20261220213925_quimble.sql` (copied from CatDuck's), function `supabase/functions/quimble/`.

Preview: `PREVIEW=quimble npx vite --config vite.game-preview.config.ts`. Bots-only sim check: none kept (the original's
`checks/` was left out; `sim.js` is unchanged apart from `startHats`).

**10 rounds a day** (James, 21 Dec 2026): a pupil can start at most `ROUNDS_A_DAY` (10) rounds each NZ day. The game counts
them in its save (`turns {date, n}`, counted when a round starts); the server's `load` sends `turns` (10, 20 on a Double
Turns Day, null on Unlimited today, from `settings_of` via `turnDay`) and `today`. Used up: Play is locked with a moon note.
Quimbleshaw is in `UNLIMITED_GAMES` (label "rounds").
