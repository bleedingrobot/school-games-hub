# Moon Touchdown (id `moon`): plan

**Status (20 Dec 2026 NZ):** LIVE with paintings (game PR #1515), switched on for pupils in the switch-on PR.

James, 20 Dec 2026 NZ: "Yes build them" (list 6 in `docs/handover/open-source-games.md`, game 2). Maths is ladder questions on top, never designed into the flying (James: "stop trying to build the maths into the games, it's just going to use the ladder").

## Where it comes from (licence)

Moon Touchdown by 499apps, https://github.com/499apps/game-moon-touchdown, **MIT licence** (copy in `src/games/moon/flight/LICENSE`, third-party list in `src/games/moon/flight/LICENSES.md`). Terrain heights are NASA LRO LOLA (public domain) in `public/moon/data/terrain/`. Everything else (lander, Earth, textures, icons, sounds) is drawn or synthesised in code. three.js (MIT) comes from the hub's own `node_modules`. Credited in How to play and on the game's own How to fly card.

- **Build:** `src/games/moon/flight/` is the original TypeScript (tests, e2e, docs and the kit's scripts left out), built by `node scripts/moon-flight.mjs` into `public/moon/` (`index.html` + `build/`), checked by `scripts/moon-flight.test.ts`. It runs in a full-window iframe; `src/games/moon/MoonGame.tsx` talks to it by postMessage (`flight/src/hub.ts`).
- **Changed:** the kit shell has no Games link, full screen, privacy or clear-data items and no service worker (`flight/src/kit/shell.ts`); the rail gets Hub, Goals and Sound; Extra fuel button, emergency fuel and lander paints (`flight/src/paint.ts`, `LanderModel.setFoil`, `Flight.addFuelSeconds`).

## The short version

- Pick one of six real Moon sites (Sea of Tranquility to Hadley Rille), fly the lander down with the engine slider and tilt pad, touch down under 2 m/s. Up to 3 stars (soft, in the ring, 30 s fuel left); a soft touchdown opens the next site.
- **Help** flies the engine for new pilots until they land softly once without it (the original's rule), so Years 1-3 can play from the start.
- A **mission** (`VISIT_QUESTIONS` = 5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

**Commander flights** (Dec 2026, so pupils don't run out): the same six real sites as harder missions (+200 m higher,
farther off, more drift and speed down, less fuel, a 25 m ring), open once the pupil has landed softly on all six. Own
3 stars, kept in the same `best` map as `<site>-commander` (so 36 stars in all), and they count towards the new site a
day. Help is not switched on for them (it uses more fuel than they carry). `scripts/moon-flight.test.ts` flies each one
with a scripted careful pilot to check the fuel is enough. Numbers: `COMMANDER_*` in `flight/src/sim/sites.ts`.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Extra fuel!** (`fuel`) | button on the ready screen, once a flight | +20 s fuel this flight (`FUEL_SECONDS`) | normal fuel |
| **Emergency fuel!** (`rescue`) | the tank runs dry above 4 m, once a flight; the flight waits | +25 s fuel (`RESCUE_SECONDS`) | falls as in the original |
| **New paint!** (`paint`) | first pick of each of 6 lander colours (gold is free) | colour unlocked and worn | stays locked |

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** all six sites and their six Commander flights with three stars, every paint; achievements and the Golden Lander Trophy.
2. **Season game?** No. 3. **Play a day:** no limit (points stop at 40). 4. **Progress:** site stars, the debrief, and five dots for the mission's maths.
5. **Achievements:** First Mission (1 mission), Topped Up (5 extra fuel), Saved in Space (1 emergency fuel), Spray Painter (3 paints), Fuel Master (25 extra fuel), Moon Days (10 days), Full Colour Fleet (6 paints), Moon Commander (25 missions). Trophy: **Golden Lander Trophy**, a mission on 20 different days.
6. **Home card:** a little gold lander touching down on the grey Moon with the blue Earth in a starry sky (docs/moon-art/config.json).
7. **Guide:** a 4-card welcome read by Bella (Replay in Goals), plus the original's own Help-on start, ready tips and How to fly card.
8. **Learning design:** maths at stops (ready screen, a held flight, the site list); Help me and Hear it from the shared pop-up; a wrong answer shows the right one; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "missions" column. **Class quests:** Touchdown Day (1 mission on 5 of 7 days), Moon Week (5 missions).

**1 new site a day** (James, 21 Dec 2026): a pupil can land softly on at most `NEW_SITES_A_DAY` (1) site they haven't landed on before each NZ day (9 sites); sites already landed on are free to fly again. The flight counts them in its save (key `moon-touchdown:day`, saved with the rest); the server's `load` sends `newSites` (1, 2 on a Double Turns Day, null on Unlimited today, from `settings_of` via `turnDay`) and `today`, and `MoonGame.tsx` passes them to the flight with a `limit` message when it says `ready`. Moon is in `UNLIMITED_GAMES`. A site locked for today shows a moon.

## Server, data and cost

Migration `20261220212638_moon.sql` (copied from Deep Salvage's): `moon_saves` (`stash` = `{ text }`: the game's `g499:moon-touchdown:*` keys; + tallies fuel/rescue/paint/visits/days), `moon_visits` (closed over 60 days deleted), `moon_enabled`, `teacher_set_moon`, hub hooks, 8 achievements, the trophy, Progress tab block, class quests. Function `supabase/functions/moon/` (rules `shared/moon/server.ts`). The stash saves at most every 20 s while it changes and on leaving: under 60 requests a pupil a lesson.

## Stages

1. Port the flight, hub screen, maths moments, server, migration, tests (code switch off)
2. Paintings (docs/MOON-ART-PLAN.md) on JamesGaming
3. Check live, switch on

Preview: `PREVIEW=moon npx vite --config vite.game-preview.config.ts`.
