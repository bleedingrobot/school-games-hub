# Merry's Big Escape (id `merry`)

**Status (20 Dec 2026 NZ):** built (game, server, migration `20261220162150_merry.sql`, tests); code switch off until checked live, then switched on. Paintings wait for James's go (stand-ins until then).

James, 20 Dec 2026 NZ: pick open source games for fun, engagement and variety; "stop trying to build the maths into the games, it's just going to use the ladder". Merry's Big Escape was the first of five re-picked games (docs/handover/open-source-games.md, list 3).

## Where it comes from (licence)

Merry's Big Escape by Chris--A, https://github.com/ucdev-io/merrys-big-escape (commit 9db5285), **MIT licence**, copy in `src/games/merry/engine/LICENSE` and `public/merry/LICENSE.txt`, credited in How to play. Sounds in `public/merry/sfx/` are CC0 recordings from freesound.org (thank-yous in `public/merry/sfx/CREDITS.md` and the game's own Thanks and credits page); emoji pictures in `public/merry/emoji/` are Microsoft Fluent Emoji (MIT, `public/merry/emoji/LICENSE.txt`); the font is Patrick Hand (SIL OFL, `public/merry/fonts/`, from @fontsource; no Google Fonts call).

- The whole game (about 55,000 lines of JS, three.js) is kept as it is in `src/games/merry/engine/` and built by `node scripts/merry-engine.mjs` into `public/merry/` (`index.html`, `build/`). `scripts/merry-engine.test.ts` fails while the build is older than the engine. The pictures, sounds and font sit straight in `public/merry/` (about 4 MB).
- It runs in a full-window frame on the same site (`MerryGame.tsx`), like Cinderwatch. The hub page owns the maths and the saves; the two talk by postMessage (`engine/src/hub/bridge.js`).
- **Changed for the hub:** always the web version (`core/demo.js`: no home server, no packs, no LAN, no QR codes or share links, no error beacons); title screen without What's new, the phone QR and the link out; the game never asks for full screen (the hub's button does it, else the frame would hide the hub buttons); NZ seasons (`game/seasonRules.js`: December is summer; Christmas comes only if picked, as the game ties it to winter); the "heists" (taking food from the baker, butcher, a windowsill pie and a barbecue) are reworded as **Sneaky Snacks**, a Grandma's Footsteps game the grown-ups are in on (same play, words only); the dev-only tuning panel is gone.

## How the maths gets in

Older-pupil route, **way A** (copied from Paper Boat): the `merry` function makes every question from the pupil's focus and marks it. Maths sits on top of the game; the game itself is unchanged.

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Double stars!** (`bonus`) | the game awards 10 or more stars at once (a job, a game won, a trip); an offer shows for 9 s, at most one each 75 s | those stars again | play on |
| **Talk Doug round!** (`escape`) | Doug the dog warden nets the dog (`game/town/catcher.js`) | he lets her off | off to the Sunny Paws rescue centre, as in the original (a game of its own) |
| **Treat tin!** (`tin`) | fills over 3 minutes of play (game showing, no card up); tap it | a quarter of the way to the next level in stars (at least 15) | the tin starts filling again |

A **walk** (`VISIT_QUESTIONS` = 5 maths moments) gives 2 points + 1 per right answer (inside 40 a day). Every number is in `shared/merry/config.ts`. While a question or a hub card is up, the game's world waits (`pause` message).

## The save

The game keeps everything in localStorage under `merry.*`. `MerryGame.tsx` clears those keys and writes the pupil's own save (from `merry_saves.stash.text`, all `merry.*` keys as JSON, at most 150 KB) before the frame opens, saves them when the game says they changed (at most every 30 s, one save at a time) and on leaving, then clears them, so two pupils on one iPad never share a dog. The save decides nothing that counts.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** the game's own (escape, the town, pals, levels, outfits, days out, medals) plus the achievements and the Golden Bone Trophy.
2. **Season game?** No. 3. **Play a day:** no limit (points stop at 40). 4. **Progress:** five dots (this walk) and the Treat tin bar at the top.
5. **Achievements:** First Walkies, Double Treat, Talked Round, Treat Tin (10), Star Pup (25 doubles), Smooth Talker (10 escapes), Good Dog (25 walks), Daily Walkies (10 days). Trophy: **Golden Bone Trophy**, a walk on 20 different days.
6. **Home card:** a whippet squeezing out of the garden gate onto a sunny village street (`docs/merry-art/config.json`).
7. **Guide:** 4-card welcome (Bella), Skip, "Replay the guide" in How to play.
8. **Learning design:** maths at pauses, never mid-chase; Help me and Hear it from the shared pop-up; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "walks" column. **Class quests:** Walkies Day (1 walk on 5 of 7 days), Walkies Week (5 walks).

## Stages

1. Engine port, bridge, hub screen, Sneaky Snacks, NZ seasons ✓
2. Server, migration, tests, voice ✓
3. Go live with the code switch off, check, switch on
4. Paintings (docs/MERRY-ART-PLAN.md) on JamesGaming when James says go

Preview: `PREVIEW=merry npx vite --config vite.game-preview.config.ts` (the frame's `window.__game` is the game's state).
