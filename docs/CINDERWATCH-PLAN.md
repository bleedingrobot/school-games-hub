# Cinderwatch (id `cinderwatch`)

**Status:** LIVE and on for pupils 18 Dec 2026 NZ (build PR #1369, switch-on PR next). Switch `src/games/cinderwatch/switch.ts`; teachers can turn it off per class.

3D tower defence from [kevintngo/cinderwatch](https://github.com/kevintngo/cinderwatch) (MIT, commit 6640b81; credit kept in
`public/cinderwatch/LICENSE.txt`, the game.js header and How to play). Years 3-6, easy-maths.

## How it fits together
- Engine: original JS in `src/games/cinderwatch/engine/src/` + `05-host.js` (postMessage bridge). Built by
  `node scripts/cinderwatch-engine.mjs` into `public/cinderwatch/` (checked by `scripts/cinderwatch-engine.test.ts`; rebuild
  after any engine edit). Runs in an iframe; the hub page (`CinderwatchGame.tsx`) owns the map, questions and results.
- Hosted changes: AI commander off, 20 s calm start, speed 1x/2x, no fullscreen button, no crumble or next land, the
  commander plate leaves to the map.
- A battle = one land, 5 waves, boss on wave 5. Lands unlock in order: Ashen Pass, Frostfall, Mirefen, Emberscar, Duskmesa.

## Maths (way A)
Building or upgrading a tower asks one ladder question (QuestionModal). Right = it builds; wrong = no build, gold kept.
The server makes 60 questions per battle, marks each once and records answers. Finish checks: a win needs 5 waves, at
least 1 flame left and 2 right answers; at least 8 s per wave. Points: 1 a wave + 3 a win + 5 first win of a land, first 8
battles a day. No daily turn limit.

## Server and data
Migration `20261217235154_cinderwatch.sql`: `cinderwatch_saves`, `cinderwatch_battles`, teacher switch
`teacher_set_cinderwatch`, 10 achievements, trophies `cinderwatch-keeper` + `golden-beacon`, quests `cinderwatch-daily`
(Daily Watch, 1 battle on 5 of 7 days) and `cinderwatch-total` (Beacon Week, 6 battles), Progress tab + Pulse rows.
Function `supabase/functions/cinderwatch`, logic in `shared/cinderwatch/server.ts`.

## Preview
`PREVIEW=cinderwatch npx vite --config vite.game-preview.config.ts` (trial server in memory).

## Art
[CINDERWATCH-ART-PLAN.md](CINDERWATCH-ART-PLAN.md).
