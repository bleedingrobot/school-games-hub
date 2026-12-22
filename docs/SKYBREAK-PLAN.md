# Skybreak Protocol (id `skybreak`): plan

**Status (22 Dec 2026 NZ):** built with paintings, its own theme music and Bella's clips, and switched on for pupils in one PR (James, 21 Dec 2026: new games on by default, with a 3-week New tag).

James, 22 Dec 2026 NZ, approved games list 11 ("Yup do all 5", `docs/handover/open-source-games.md`, "List 11", game 2). Maths is ladder questions on top, never designed into the flying (James 20 Dec 2026: pick games for fun; maths always comes from the pupil's ladder).

## Where it comes from (licence)

Skybreak Protocol by Larryzpl123, https://github.com/Larryzpl123/Skybreak--Protocol, **MIT licence** (copy in `src/games/skybreak/protocol/LICENSE` and `public/skybreak/LICENSE.txt`). Plain JavaScript and three.js (MIT, from the hub's own `node_modules` instead of unpkg); the world, planes, enemies and sounds are made in code. The original's `music/theme.mp3` has no stated source, so the theme is our own (ACE-Step, `protocol/music/MAKING.json`). Credited in the hangar and in How to play.

- **Build:** `src/games/skybreak/protocol/` is the original `index.html` and `js/` (server.py, start.command, icons, manifest, music folder and README left out), built by `node scripts/skybreak-protocol.mjs` into `public/skybreak/`, checked by `scripts/skybreak-protocol.test.ts` (also: no STUN, unpkg or workers.dev address in the build). It runs in a full-window iframe; `src/games/skybreak/SkybreakGame.tsx` talks to it by postMessage (`protocol/js/hub.js`, message key `skybreak`, save key `skybreak.save`). Hub screen copied from Kaiju Dokan. `?debug` (or `window.__sbDebug = true` before load) exposes `window.__sb`.
- **Taken out:** online leaderboard and pilot callsigns (`leaderboard.js` never has an address), multiplayer co-op/versus/quick match (`net.js` has no server or STUN list, so `available` is false), "Build with AI" chat prompt, the "My songs" folder player (`music.js` is now a theme-only loop), save.txt and `server.py` (the save is localStorage only, kept by the hub), the Home Screen install tip, the stale-build self check, Copy stats and Copy link. Their elements stay hidden in `index.html` (one CSS rule) so the code still finds them.
- **Changed:** "kills" in shown text are "knock-outs", "kamikaze drones" are "dive drones"; at most 12 saved planes and 5 recent runs (keeps the save small); Hub and Goals buttons in the hangar; the gold maths-moment button in flight (keys 1 and 2).

## The short version

- Build a plane from blocks in a hangar (frames, wings, propellers, jets, cannons, missile pylons, armour, railguns, ailerons, blades; a load budget; 16 sample planes; AI Test and Design duel), then fly it against endless waves: 5 enemy types, 10 power-ups, a boss every 5 waves, weather and daily maps, flight training on the first go, and the AI Ladder (1v1 against a computer pilot, a level a win).
- A **maths set** (`VISIT_QUESTIONS` = 5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Power up!** (`power`) | gold button 20 s into a wave run (key 1), once a run | a random power-up (shield, rapid fire, twin cannon, afterburner, missiles, focus, piercing, wingman) | nothing |
| **Patch up!** (`heal`) | gold button once the hull is under 35% (key 2), once a run | half the hull repaired | nothing |
| **Mission bonus!** (`bonus`) | when a run ends with a score, before the results | +20% on the score (and the best) | the score as it was |
| **Ace plane!** (`plane`) | first pick of each of the 6 ace sample planes (Railhawk, Razorback, Aerobat, Lancer, Longbow, Swordfish); the other 10 are free | unlocked for good and loaded | stays locked (Random never picks a locked one) |

Not in training, test flights or the AI Ladder. Everything waits while a question or card is up.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** best score and wave, every ace plane, AI Ladder levels; achievements and the Golden Skybreak Trophy.
2. **Season game?** No. 3. **Play a day:** play is never stopped (points stop at 40 a day); the ace planes are paced, see "Days of new play". 4. **Progress:** the original's results card, best score and per-plane bests, five dots for the maths set.
5. **Achievements:** First Set (1 set), Powered Up (5 power ups), Patched Up (1), Ace Hangar (3 ace planes), Bonus Pilot (10 mission bonuses), Sky Days (10 days), Full Squadron (6 ace planes), Power Ace (25 power ups), Sky Commander (25 sets). Trophy: **Golden Skybreak Trophy**, a set on 20 different days.
6. **Home card:** a chunky block plane between clouds, robot drones far off (docs/skybreak-art/config.json).
7. **Guide:** a 4-card welcome read by Bella (Replay in Goals), plus the original's flight training and hangar tips.
8. **Learning design:** maths at stops; Help me and Hear it from the shared pop-up; a wrong answer shows the right one; nothing ranks by maths.

### Days of new play

A maths day is a day with a finished maths set, counted by the server (`skybreak_saves.days`). `ACE_DAYS` in `shared/skybreak/config.ts`.

| Maths days finished | What's new |
|---|---|
| 0 | first ace plane (Railhawk) can be won |
| 3, 6, 9, 12 | Razorback, Aerobat, Lancer, Longbow |
| 10 | Sky Days achievement |
| 15 | Swordfish, the last ace plane (Full Squadron) |
| 20 | Golden Skybreak Trophy |

So a pupil who plays every school day has something new for about 4 weeks. The map and weather also change daily. No cap on runs yet: the shared daily turn limits (PR 1591) were being taken back out while this was built.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "sets" column, Site Pulse "maths sets". **Class quests:** Sky Patrol Day (1 set on 5 of 7 days), Sky Patrol Week (5 sets).

## Server, data and cost

Migration `20261222062809_skybreak.sql` (copied from Kaiju Dokan's): `skybreak_saves` (`stash` = `{ text }`: the game's `skybreak.*` key, at most 60 KB; + tallies power/heal/plane/bonus/visits/days), `skybreak_visits` (closed over 60 days deleted), `skybreak_enabled`, `teacher_set_skybreak`, hub hooks, 9 achievements, the trophy (sort 655), Progress tab block, class quests (sort 508/509). `20261222140947_skybreak_save_limit.sql` lifts the database's own save limit to the same 60 KB (it was 20,000). Function `supabase/functions/skybreak/` (rules `shared/skybreak/server.ts`). The stash saves at most every 20 s while it changes and on leaving.

## Stages

1. Port the game, hub screen, maths moments, server, migration, tests, paintings, theme music, switched on with a New tag (one PR)

Preview: `PREVIEW=skybreak npx vite --config vite.game-preview.config.ts`.
