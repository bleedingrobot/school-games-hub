# Squirm (id `squirm`)

**Status (20 Dec 2026 NZ):** built, painted and switched on for pupils in one PR (see the git log for the number).

James, 20 Dec 2026 NZ: build the re-picked open source games for fun ("stop trying to build the maths into the games, it's just
going to use the ladder"). Squirm was list 3, game 1 in `docs/handover/open-source-games.md`. Name kept: **Squirm**.

## Where it comes from (licence)

Squirm by Farzin Mirzaie, https://github.com/farzinmirzaie/squirm (commit f8438a3), **MIT licence**; three.js r128 (MIT), which
the original pins because later versions change its look. Both licences travel in `public/squirm/LICENSE.txt`; credited in How
to play and the game's own Settings > About. Every model is built in code and every sound and song is synthesised, so there are
no other assets. Its own font (Baloo 2) isn't downloaded: the hub never downloads fonts, so it falls back to the system's.

## How it fits together

- **Engine:** the original's files in `src/games/squirm/engine/src/` (`logic.js`, `levels.js` with all 390 patches, `game/**`,
  `shell.html`) plus `hub/host.js` (the bridge) and `hub/hub.js` (the maths moments, stubs). `node scripts/squirm-engine.mjs`
  joins them in the original's order into `public/squirm/` (checked by `scripts/squirm-engine.test.ts`; rebuild after any engine
  edit). Like Cinderwatch it runs in a full-window iframe; `SquirmGame.tsx` owns the bar (⌂ Hub, Goals, How to play, sound,
  full screen, the maths dots), the question pop-up, the guide and saving.
- **Save:** the game's `store` keeps every `squirm-` key in `HUB.data`, sent by the hub at start (`init`), so a shared iPad never
  mixes two pupils' gardens. Device-only keys (graphics level, comfort switches, theme, music, mute) stay in localStorage. Each
  change is posted back (`save`, debounced 1 s); the hub sends it to the server as `stash = { text }` at most every 20 s, straight
  away after a win or a maths reward, and when the page is left.
- **Taken out:** the anonymous stats pings, the service worker and install prompt, daily reminders, Race a friend (public Nostr
  relays and STUN servers), the app's own what's new, Share, save codes and the secret reset (holding the home worm). The back
  button stack lives in memory (no browser history inside the frame). The boot script that showed numbers saved on the device
  is gone (another pupil's on a shared iPad).
- Messages (same origin only): frame to hub `hello`, `ready`, `save {data, now}`, `ask {id, what, name}`; hub to frame
  `init {data, mute, config}`, `answer {id, ok}`, `mute {on}`.

## How the maths gets in (way A, from the pupil's ladder)

| Moment | When | Right answer | Wrong answer / Not now |
|---|---|---|---|
| **Hint** (`hint`) | Hint with no hint seeds left (hints stay free in chapter 1 and the meadow, as in the original) | the hint, no seed used | toast, try again |
| **Bonus seeds** (`bonus`) | a row on every win card while the pouch isn't full (pouch raised from 9 to 15) | +2 hint seeds | "no bonus this time" |
| **Garden gate** (`gate`) | the first patch of chapters 2 to 39; at most two new chapters a NZ day (`CHAPTERS_A_DAY`, James 20 Dec) | the chapter opens | gate stays shut, try again |
| **Try it on** (`wear`) | first wear of an earned hat, extra, colour or pattern (defaults are free) | it's yours for good | not worn |

When today's gate is used, the gate dialog offers today's patch and the meadow instead. A maths set = `VISIT_QUESTIONS` (5)
moments: 2 points + 1 per right answer (inside the 40 a day). Numbers in `shared/squirm/config.ts`.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** grow all 390 garden patches (39 chapters), 3 stars each, the wardrobe and the original's badges; the hub's
   achievements and the Golden Burrow Trophy. 2. **Season game?** No. 3. **Play a day:** no limit, two new chapters a day; the
   daily patch and the endless meadow are always open. 4. **Progress:** the original's map, stars and badges; the maths dots on
   the bar. 5. **Achievements:** First Wiggle, Bright Idea, Gatekeeper (5), Seed Saver (10), Dress Up (5), Seed Hoarder (25),
   Worm Scholar (25 sets), Garden Days (10 days). Trophy **Golden Burrow Trophy** (`squirm-trophy`), sets on 20 days.
6. **Home card:** the worm peeking out of its burrow on a garden patch (`docs/squirm-art/config.json`). 7. **Guide:** 5-card
   welcome (Bella), Skip, "Replay the guide" in How to play; the original's own first-patch tutorial and "Something new" cards.
8. **Learning design:** maths sits at stops, never mid-puzzle; Help me and Hear it come from the shared pop-up; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Progress tab "maths sets" column. **Class quests:** Wiggle Day (1 set on 5 of 7 days),
Wiggle Week (5 sets). Migration `20261220162021_squirm.sql` (copied from Paper Boat's), function `supabase/functions/squirm/`
(rules `shared/squirm/server.ts`).

Preview: `PREVIEW=squirm npx vite --config vite.game-preview.config.ts`.
