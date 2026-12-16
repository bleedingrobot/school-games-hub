# Floor is Lava (Class Live activity `lava`)

**Status: ALL stages LIVE 25 Nov 2026 NZ: stages 1 and 2 (PR #837), stage 3 paintings made on James's PC (branch lava-art-inbox). Own music per map still to come (boss track for now).**

James's idea (25 Nov 2026 NZ, idea 1 of the Class Live shortlist): every pupil runs their hub avatar round a floor of tiles over lava. Each round some tiles glow, then crack away. Anyone left on a cracked tile falls onto the lava raft. Right answers earn bricks to rebuild the floor or rescue friends.

It is a Class Live map game built on Four Corners (docs/CORNERS-PLAN.md): same joystick, `classlive_move` positions, power-ups, big-screen drama, end stats, music and painted art. It uses the shared base from PR #832 (`classlive_activities` row, `PupilReward.extra`).

## James's answers (question cards, 25 Nov 2026 NZ)

| Question | Answer |
|---|---|
| Falling in | Out until a friend rescues you (or 5 right answers on the raft, Claude's extra so nobody waits forever) |
| Right answers | Earn bricks: 1 brick rebuilds a lava tile next to you, 2 bricks rescue a friend |
| How the floor cracks | A mix of patterns, harder each round |
| Winning | Most rounds survived |

## Rules (shared/classlive/lava.ts)

- Floor: 8 × 8 tiles over the unit square. Pupils start on solid tiles in the middle.
- A round: **power-up time** and a short ready (rounds 1, 4, 7... since 16 Dec 2026, below), **ready** (4 s, first round only), **run** (the teacher picks 5 to 10 s on the card, default 7), **crack** (2.2 s), **show** (3.8 s). Glowing tiles are chosen on the server when the round is made; positions are read when the run ends.
- Glow share rises from 30% to at most 60%, always keeping at least max(20% of tiles, players / 2 + 4) solid. Cracked tiles stay lava for 2 rounds (`COOL_ROUNDS`), then come back.
- Patterns by round: 1 patches, 3 rows, 4 checker, 5 ring, 6 cross, 8 islands, 10 wave; later rounds mix.
- Mechanics by round: 2 power-ups, 3 bubbles (slow), 5 crust (slide), 7 rolling fireball (knocks you flying), 9 late tiles (more tiles glow 3 s before the end). Each map renames them (`LAVA_WORDS`).
- Lava is a wall while you run (you can't walk onto it) unless you have Fire boots.
- Score: +1 a round you stay up (+2 with Double star). Most rounds up wins; ties share the podium.
- The raft: fall in and you sit on it. A friend can rescue you (2 bricks, or a Rescue rope), or answer 5 questions right on the raft to climb back at the start of the next round.
- Bricks: one right answer = one brick, at most 3. Build: tap a lava tile within reach (0.24). Since 16 Dec 2026 right answers earn bricks only in power-up time before rounds (below); games made before asked during the run, every 1.5 s at most.
- Power-ups (grab by running over; switched on by a tap on a big button since 16 Dec 2026, before that by a right answer): Fire boots (lava can't hurt you this round), Ice blast (cools glowing tiles near you), Speed boost (1.6× for 3 rounds), Double star, Rescue rope (frees a friend for free).
- Rewards: podium +2 points, achievements Lava Survivor (25 rounds), Lava Champion (1 win), Bridge Builder (20 tiles rebuilt), Lava Lifeguard (5 rescues). Counts go through `PupilReward.extra` (`lava_rounds`, `lava_wins`, `lava_built`, `lava_rescues`).

## Bricks earned before rounds (16 Dec 2026 NZ)

James: "kids have no time to answer maths questions during the moving games" (same change as Ghost Tag, docs/GHOST-PLAN.md).
Rounds are short (about 14 s), so power-up time is not before every round. It comes before **round 1 and then every 3rd
round (1, 4, 7, ...)**, `hasPowerUpTime(n)`. The teacher picks 15, 20 or 30 s on the card (20 recommended,
`lavaAskSeconds(body.ask)`, `game.askMs`):

- The round has `readyAt` and `askTo`; the run starts at `startAt = askTo + RUN_READY_MS` (3.5 s, a look at the floor), and
  `runEnd`, `crackEnd`, `showEnd` shift by that. Rounds 2, 3, 5, 6... have none and start as before.
- In power-up time a pupil's device shows only questions (no floor, no joystick); the next one comes by itself. Each
  right answer earns one brick (any ladder level earns the same), until they hold `MAX_BRICKS` (3); bricks left over
  carry on to the next round as before. Wrong answers cost nothing. An answer to a question asked in time still counts until the run
  starts (`lavaQuestionFor(..., late)`). The device shows the brick slots filling.
- The big screen shows a dark "Power-up time!" countdown panel and Bella's `lavaEarn*` lines. It never shows who earned
  what: an earned brick has no event. The floor is quiet meanwhile (no glow, power-ups or fireball until `askTo`).
- During the run and between runs there are no questions for pupils on the floor. Bricks are used by tapping: a lava tile
  within reach builds, 2 bricks rescue a friend. A power-up that was run over is switched on with a tap on a big button
  (`play` with `use: true`, `lavaUse`, from `startAt`), not a right answer.
- Pupils on the raft keep their way back: questions on the raft, also in the run (they are out of play, so they have time).
- A session that runs out of time before the run begins stops that round (`stopped`) and awards nothing for it.
- Pretend pupils answer in power-up time (about one question every 2 to 5 s), then build, rescue and tap power-ups.
- Games made before (no `askMs`) keep asking during the run.

## Wide map (27 Nov 2026 NZ)

James asked for the map to fill the screen. New games are `LAVA_COLS` (13) columns by 8 rows of square tiles: the board is
`LAVA_W` (13/8 = 1.625) wide and 1 high (`w` on the game and round; older games without it stay 8x8). A tile index is
`r * cols + c`; `tileAt`, `tileCentre`, `patternTiles` and the safe-spot and build helpers take `cols` (`colsOf(w)`), and
`stepLava` takes the width from its world. Rings, crosses, 2x2 islands and blobs are laid out over the 13 columns; a wide
floor gets about 1.6x the bubbles, ash patches, power-ups, late cracks and island/blob counts, and the fireball's travel
(`Fireball.span`) and period scale with the width. Start spots spread across the middle; the database's classlive_move
clamps to `classlive_activities.width` (1.625). Paintings: lake-<map>-wide (docs/lava-art/config.json), the square one
cropped until a wide one exists. Big screen: slimmer side panel; iPad landscape: floor edge to edge with the question
button and joystick over its bottom corners.

## Maps

Volcano Island, Dragon's Lair, Lava Forge, Lava Planet (the teacher picks, or a new one each game).

## Files

| File | What |
|---|---|
| `shared/classlive/lava.ts` | rules, rounds, moving, cracking, bricks, power-ups (pure) |
| `shared/classlive/lavaServer.ts` | server steps (grab, build, rescue, use, ask, answer) and the views |
| `shared/classlive/lavaPretend.ts` | pretend pupils for the preview page |
| `shared/classlive/lava.test.ts` | 1 test (rules + a pretend class of 20) |
| `src/games/classlive/LavaBoard.tsx`, `LavaScene.tsx`, `LavaPad.tsx`, `lava.css`, `lavaVoice.ts` | floor, big screen, pupil pad, look, Bella's lines |
| `supabase/migrations/20261125001000_classlive_lava.sql` | activity row, 4 measures, 4 achievements |
| `docs/LAVA-ART-PLAN.md`, `docs/lava-art/config.json` | paintings |

Small edits to shared files: server.ts, rewards.ts, pretendClass.ts, Projector.tsx, Controller.tsx, HowTo.tsx, CornersPad.tsx (exports Joystick, useKeys), voiceLines.ts, audio.ts, music.ts.

## Stages

1. Rules, server, pretend class, migration, test. Done.
2. Big screen, pad, How to play, sounds, Bella clips, music track fallback (boss). Done.
3. Paintings (docs/LAVA-ART-PLAN.md) on James's PC; own music tracks `lava-<map>` later.

## Later ideas

- Tune glow share and raft length after James tries it with a class.
- Own looping music per map (currently the boss track).
