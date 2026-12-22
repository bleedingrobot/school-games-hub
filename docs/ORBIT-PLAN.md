# Spellbound Orbit (id `orbit`): plan

**Status:** live since 22 Dec 2026 NZ (PR 1661), switched on for every class with a 3-week New tag. Quest pictures and music follow when the gaming PC has painted them.

James approved it on 22 Dec 2026 NZ (games list 15, PR 1607, `docs/handover/open-source-games.md`). Maths is ladder questions on top, never designed into the play.

## Where it comes from (licence)

Spellbound Orbit by goodstuff2 (github.com/goodstuff2/spellbound-orbit, commit `ff5adbb`), **MIT licence** (copy in `public/orbit/LICENSE.txt`). Plain JavaScript and canvas, pixel art drawn in code. We kept the rules, the pixel wizards and foes, the spells, relics and helpers, and the made-in-code sounds. We added the 20 nights, 5 planets, new foes and bosses, goals and stars, the Spellbook, new menus for touch, friendlier words, painted wizards and skies, music and voice. Credited in How to play. Fonts: Press Start 2P and Nunito, both OFL (`public/orbit/fonts/`).

| File | What |
|---|---|
| `public/orbit/js/data.js` | wizards, foes, bosses, relics, helpers, Spellbook, the save (`orbit.save`) |
| `public/orbit/js/nights.js` | the 20 nights: planet, waves, foes, twist, goal, how tough |
| `public/orbit/js/game.js`, `spells.js`, `sprites.js` | the rules, drawing and pixel art (also run by the playthrough) |
| `public/orbit/js/ui.js`, `main.js`, `audio.js` | menus and controls, the clock, sound |
| `public/orbit/js/hub.js` | postMessage to `src/games/orbit/OrbitGame.tsx`, key `orbit: 1` |

`node scripts/orbit-playthrough.mjs [night] [hard|long] [x8]` plays the nights with three pretend pupils (steady, new, and one who never casts a spell), none using the maths help; it fails if a steady or new pupil needs more than 6 goes. Run it after any change to nights or rules. `?debug` exposes `window.__orbit`.

## The short version

- Night creatures drift in from every side of a small planet. Wizards circle it and fire by themselves. The pupil aims their spells, sets off the Big Bang, spends gold on the team between waves, and picks a relic after each wave.
- 20 nights over 5 planets (Earth, Moon, Mars, Snowball, Bloom), a boss on every fourth. Each night has 3 stars (win, over half full, a goal), and Hard once it has all 3.
- 8 wizards: 3 to start, 5 to invite. Crystals buy Spellbook power that stays.
- After night 3, the **Long Night**: endless waves with a boss every fifth. It is saved between waves, so it can be carried on another day. This is the replay part and the main leaderboard.
- Each loss makes that night's foes 10% gentler (`easing`), so nobody stays stuck. Foes pop in a puff of stars.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Starlight!** (`power`) | gold button, once a night (every 5 waves in the Long Night) | everyone twice as strong for 15 s | nothing |
| **Mend!** (`heal`) | gold button when the planet is under 45%, once a night | half its health back | nothing |
| **Second Dawn!** (`revive`) | when the planet is worn out, once a night | up again, and every foe blown away | the night ends, try again free |
| **New wizard!** (`hero`) | inviting one after nights 2, 4, 7, 10 and 14 | joins for good | ask again |
| **Two relics!** (`relic`) | picking a relic from wave 2, once a night | take two | pick one |
| **Double crystals!** (`bonus`) | the end of every go won, and every Long Night | double crystals | the crystals as they were |

Five moments make a **maths set** (`VISIT_QUESTIONS`): 2 points + 1 per right answer, inside 40 a day.

## Days of new play

| School days | What is new |
|---|---|
| 1 | nights 1 to 3, invite the Lantern Keeper, the Long Night opens |
| 2 to 6 | nights 4 to 8: King Grump, the Moon, Big Peeper, the Star Sage and Garden Druid |
| 7 to 10 | nights 9 to 12: Mars, Rattlewing, the Time Keeper |
| 11 to 14 | nights 13 to 16: Snowball, Queen Goo, the Dragon Caller |
| 15 to 18 | nights 17 to 20: Bloom, two bosses at once, the Void Emperor, the trophy |
| after | 60 stars, 20 Hard moons, the whole Spellbook, a longer Long Night |

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** all 20 nights (Sky Guardian Trophy), then every star, every Hard moon and a longer Long Night.
2. **Season game?** No.
3. **Play a day:** 3 nights on the first day, then 1 new one a day (2 on a Double Turns Day, no limit on Unlimited today); replays and the Long Night are free.
4. **Progress:** the planet map, stars and moons, wizards, Spellbook, best Long Night, the maths set on the Goals button.
5. **Achievements (10)** and the trophy are in the migration, the same list as `src/games/orbit/Goals.tsx`.
6. **Leaderboard:** longest Long Night, most popped in one go, night stars, fastest King Grump (night 4).
7. **Home card:** wizards round a glowing planet (`docs/ORBIT-ART-PLAN.md`).
8. **Guide:** a 4-card welcome read by Bella, then one line at the bottom says what to do next on the first nights.
9. **Learning design:** maths at natural stops; Help me and Hear it from the shared pop-up; a wrong answer shows the right one and never costs anything; nothing ranks by maths.

**Teacher:** on/off switch (starts on), maths column line, Progress tab "nights won" column, Site Pulse. **Class quests:** Night Watch (`orbit-daily`), Sky Guardians (`orbit-total`, 8 nights).

## Server, data and cost

Migration `20261222205748_orbit.sql`: `orbit_saves` (`stash` = `{ text }`, at most 20 KB; highest night, new nights today, tallies), `orbit_visits` (closed over 60 days deleted), `orbit_enabled`, `teacher_set_orbit`, hub hooks, achievements, trophy, 4 `game_measures`, Progress tab block, class quests. Function `supabase/functions/orbit/` (rules `shared/orbit/server.ts`): it marks the maths and counts nights in order, inside the day's new ones and 15 s apart; the browser's stars, crystals and waves are trusted, and nothing but its own boards reads them. Saves at most every 20 seconds.

## Stages

1. The whole game in one PR.

Ideas for later: a sixth planet, wizard hats to collect, a weekly Long Night with the same relics for everyone.

Preview: `PREVIEW=orbit npx vite --config vite.game-preview.config.ts`.
