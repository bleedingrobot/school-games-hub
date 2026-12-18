# Marble Rush: upgrade from Marble Loco

James, 18 Dec 2026 NZ: "Could we use Ball Fall, Marble Loco to improve Marble Rush?" Then picked **all 5 stages** on a card.

**Status:** L.1 LIVE (PR #1437), L.2 LIVE (PR #1438), L.3-L.5 + achievements and trophy in the PR after those. Paintings (two course backdrops, Machine Master trophy) painted on the gaming PC 18 Dec 2026 and wired in (`look.ts`, `courseArt.ts`, `TROPHY_ART`).

## Sources
| | Licence | Used |
|---|---|---|
| Marble Loco, github.com/johnwlockwood/marble-loco | MIT, no asset files, no ads or tracking | marble shader + sky ideas (code adapted in `src/games/marble/fx/`, credit in `src/games/marble/CREDITS.md`), tilt control ideas, tile ideas (crumble, boost, brake, moving platform, turnstile, sweeper) rewritten for our engine |
| Ball Fall, github.com/ohnotnow/ball-fall | MIT, silent, no art | nothing: its courses and enemies copy Marble Madness |

## Rule kept
`shared/marble/` stays our own deterministic engine (the server replays every run). New tiles only use + - * / sqrt floor %, and the sweeper's turn comes from a fixed 64-entry table, never Math.sin/cos. Their timing comes only from the step number (and, for crumbling tiles, the step they were touched, kept in `RunState.crumbles`).

## Stages
- **L.1 Look** (#1437): glass marble shader, sky dome, sparks, adaptive render scale.
- **L.2 Tilt** (#1438): Steer: Stick/Tilt toggle on touch screens, Level button; tilt becomes the same 8 directions.
- **L.3 Simple tiles**: `x` crumbling (`CRUMBLE`), `R L U V` boost strips (`BOOST`), `p` brake pads (surface `brake`).
- **L.4 Moving tiles**: `l`/`d` moving-platform lanes (`PLATFORM`, rectangle, platform 2 tiles), `r` turning bridge (`BRIDGE`, plus shape), `y` sweeper (`SWEEPER`). The bot waits for platforms and bridges (`mustWait`, `rideTarget` in `bot.ts`).
- **L.5 Courses**: Harbour Cranes (Port of Tauranga) and Steampunk Works (Steampunk HQ, Ōamaru), drawn by `scripts/marble-loco-courses.py` into `shared/marble/locoCourses.ts`; medals from `npm run marble:sim -- --write-medals` (only the new entries kept).
- **Achievements + trophy** (`supabase/migrations/20261218220807_marble_machines.sql`): Machine rider (finish one), Both machines (finish both), Machine Master trophy (gold on both). Server gold times there must match the courses (`courses.test.ts`).

## Art
`docs/marble-machines-art/config.json`: `harbour-cranes` and `steampunk-works` scenes (backdrop and course card: rename the 800 px copy to `<id>-small.webp`, then add the imports in `look.ts` and `courseArt.ts`), `marble-machines-{bronze,silver,gold}` trophy icons (shown by `TROPHY_ART` once the files exist).
