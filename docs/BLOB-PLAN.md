# Blob Knight (id `blob`): plan

**Status:** LIVE since 22 Dec 2026 NZ (PR #1649), switched on for every class with a 3-week New tag. Not yet played live by a signed-in pupil, nor on a real iPad or Chromebook.

James approved it on 22 Dec 2026 NZ (games list 14, PR 1604, `docs/handover/open-source-games.md`). Maths is ladder questions on top, never designed into the bopping.

## Where it comes from (licence)

Blob Knight by zixygit, **MIT licence** (copy in `public/blob/LICENSE.txt`). Plain JavaScript and canvas. We kept the top-down blob-with-a-sword play, the weapon and perk ideas and the boss-at-the-end shape, and rewrote the rest for our ages: the story, floors, bosses, menus, sounds, every picture and the music (none of the original's art or sound is used). Credited in How to play. Fredoka font: OFL (`public/blob/fonts/OFL.txt`).

| File | What |
|---|---|
| `public/blob/js/data.js` | heroes, foes, 16 bosses, 32 floors, weapons, gadgets, upgrades, dive powers, story |
| `public/blob/js/engine.js` | the rules (no drawing), also run by the playthrough bot |
| `public/blob/js/render.js`, `sound.js`, `app.js` | drawing (a simple shape stands in for any missing picture), sound, menus and controls |
| `public/blob/js/hub.js` | postMessage to `src/games/blob/BlobGame.tsx`, key `blob: 1`; save key `blob.save` |

`node scripts/blob-playthrough.mjs [floor]` plays every floor with a steady bot and a beginner bot, neither using the maths help; `node scripts/blob-playthrough.mjs dive` plays Deep Dive. Run it after any change to floors or rules: every floor should stay won by both, 15 seconds or longer. `?debug` exposes `window.__blob`.

## The short version

- A sticky gloom has leaked up from the depths and made everyone grumpy. A small blue blob in a helmet goes down 16 worlds (2 floors each: one of waves, one with a boss), bops the gloom out, and everyone floats home happy in a bubble.
- Bop, shoot, dash, hook, gadget and juice. Red glows warn of what lands; bosses go dizzy. Lamps to light, crates with a hidden gem, traps.
- The campfire shop (6 upgrades, 8 swords, 13 shooters, 3 gadgets), 3 heroes, 16 friendship badges with powers (one from each boss), 3 stars a floor.
- After floor 6, **Deep Dive**: endless floors with a pick of 1 of 3 powers after each. This is the replay part and the main leaderboard.
- A boss that has beaten a pupil a few times gets easier (`easing`), so nobody stays stuck.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Mega Blob!** (`power`) | gold button, once a floor | giant and twice as strong for 12 s | nothing |
| **Bubble up!** (`heal`) | gold button when low on hearts, once a floor | most of the hearts back | nothing |
| **Pop back!** (`revive`) | when burst, once a floor | up again with full hearts | try the floor again, free |
| **New hero!** (`hero`) | picking Fern or Starla the first time | unlocked for good | stays locked, ask again |
| **Golden chest!** (`bonus`) | at the end of every floor | double coins | the coins as they were |

Five moments make a **maths set** (`VISIT_QUESTIONS`): 2 points + 1 per right answer, inside 40 a day.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** all 32 floors (Gloom Breaker Trophy), then every star, badge and a deeper dive.
2. **Season game?** No.
3. **Play a day:** 2 new floors a day (4 on a Double Turns Day, no limit on Unlimited today); replays and Deep Dive are free.
4. **Progress:** the well map, stars, badges, deepest dive, five dots on the Goals button for the maths set.
5. **Achievements (10)** in the migration, for first floor, moments won, floors 6, 16 and 32, both heroes, 10 days. Trophy: **Gloom Breaker Trophy**, all 32.
6. **Leaderboard:** deepest dive, longest run of bops, creatures cheered up, fastest Chief Prickleback (floor 2).
7. **Home card:** the blob knight diving into a glowing well (`docs/BLOB-ART-PLAN.md`).
8. **Guide:** a 4-card welcome read by Bella, then a coach on floor 1 shows one thing at a time.
9. **Learning design:** maths at natural stops; Help me and Hear it from the shared pop-up; a wrong answer shows the right one and never costs anything; nothing ranks by maths.

New play lasts 16 school days (a new world each day), with Deep Dive, badges and stars after that.

**Teacher:** on/off switch (starts on), maths column line, Progress tab "floors finished" column, Site Pulse. **Class quests:** Down We Go (`blob-daily`), Gloom Busters (`blob-total`, 10 floors).

## Server, data and cost

Migration `20261222194829_blob.sql`: `blob_saves` (`stash` = `{ text }`, at most 20 KB; level, new floors today, tallies), `blob_visits` (closed over 60 days deleted), `blob_enabled`, `teacher_set_blob`, hub hooks, achievements, trophy (sort 757), 4 `game_measures`, Progress tab block, class quests (sort 636/637). Function `supabase/functions/blob/` (rules `shared/blob/server.ts`): it marks the maths and counts floors in order, at most 2 new a day and 15 s apart; the browser's stars, coins and dive depth are trusted, and nothing but its own boards reads them. Saves at most every 20 seconds.

## Stages

1. The whole game in one PR.

Ideas for later: a third floor in each world, costumes for the blob, a weekly dive with the same powers for everyone.

Preview: `PREVIEW=blob npx vite --config vite.game-preview.config.ts`.
