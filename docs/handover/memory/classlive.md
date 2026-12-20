---
name: classlive
description: Class Live (id classlive, whole-class games Star Web, Serpent Chain, Mystery Mural): stages 1-2 LIVE and switched on 24 Nov 2026 NZ; ALL stages LIVE 24 Nov 2026 NZ incl. art, Bella voice and rewards (#771-#782)
metadata:
  type: project
  modified: 2026-11-23T13:38:07.547Z
---

Class Live (docs/CLASSLIVE-PLAN.md), started 23 Nov 2026 from James asking for more creative whole-class games beyond [[class-showdown]].
- Three activities in one live room: Star Web (derived facts from one fact, e.g. 6×7=42), Serpent Chain (snake maths chain of operations), Mystery Mural (each pupil's own way-A maths earns tile flips on a hidden picture; guess the picture).
- Stage 1 PR #771 (room, Star Web, migration 20261124000100), stage 2 PR #772 (Serpent Chain), switch-on PR #773 (code switch src/games/classlive/switch.ts, group complex-maths). Stage 3 migration 20261124000700 (classlive_questions, save with claim).
- Pattern: server steps in shared/classlive/server.ts shared by edge fn `classlive`, tests and preview (`npx vite --config vite.classlive-preview.config.ts`, ?pretend=30). Projector reads one teacher-only row classlive_screens (full game + names + last 40 events), not a feed table.
- Test budget: 6 of 8 used after stage 3.
- Gotcha: after new .webp files arrive, clear node_modules/.vitest-cache or import.meta.glob results stay stale in tests.

- James, 24 Nov 2026 NZ: stop after Mural is live; start no new games. Stage 4 and more activity ideas are on the Prompts board (classlive-s4, classlive-more-ideas) for later.

- Stage 4 rewards LIVE (PR #782, migration 20261124000800): points paid once per session via classlive_finish, 8 trophies; progress_access.test.sql counts include them.

- 24 Nov 2026 NZ (#786): pupil devices poll the 'look' step every 2 s (no watchRoom: a class of devices hit Realtime's messages/s limit, as Showdown). Star Web lag hints (laggingArm, lagHint, useHeldLag 12 s). #788: 3 takes per sound and per Bella line (voiceLines next(key)).
- Serpent makeover LIVE (#791): painted serpent/* + back/jungle-awake, painted('serpent', ...) with drawn fallbacks. #793: HowTo.tsx how-to-play screen (Start -> HowTo -> Let's play), Bella HOWTO lines; serpent ends when every pupil reaches the head (why 'heads'); answer speech bubble.
- Gotcha: `git merge -s ours origin/main` on a branch BEHIND main keeps the branch's old copies of main's newer files; only use -s ours to absorb an old already-squashed branch.

- 24 Nov 2026 NZ: Serpent Chain has 8 levels (sprout, leaf, green, jade, gold, amber, ruby, fire; RULES table in shared/classlive/serpent.ts; green/gold/fire unchanged) PR #797. Mystery Mural: no answer list on the projector or thumbnails on iPads; a riddle per picture (CLUES in mural.ts) shown and read once guessing opens (James: list too easy). Painted picker page (pick/hall, stars, serpent, mural) PR #799 merged. Then (James): mural tiles flip at random on a right answer (no pupil tile picker), 18x12=216 tiles, 40 pictures (30 new, painted on PC) each with a riddle.

**How to apply:** continue from the plan's Status line; stage 4 = rewards/achievements, Bella voice lines, art plan (docs/CLASSLIVE-ART-PLAN.md).
- Later changes (timers, end guess, lobby games, one Class Live page): [[classlive-changes]]
