---
name: shark-bay
description: Shark Bay Class Live map game (activity shark, Four Corners variant, Simon the shark): ALL stages LIVE 25 Nov 2026 NZ (PR #835 game, #849 paintings + music)
metadata:
  type: project
---

James, 25 Nov 2026 NZ (thread "Build Shark Bay class game"): one of five map games built side by side (Floor is Lava, Musical Thrones, Colour Clash, Ghost Tag) on the shared base PR #832 (classlive_activities table; game migrations only INSERT rows).

- Activity `shark`; runs on Four Corners' engine: CornersGame with `variant: 'shark'`, `bay` (shared/classlive/shark.ts, isShark()). server.ts picks sharkAdvance/sharkQuestionFor/sharkJump by isShark. Plan docs/SHARK-PLAN.md, art plan docs/SHARK-ART-PLAN.md + docs/shark-art/config.json (46 pictures).
- James's picks: quarters spin round a round bay; boats with seats, nearest fit; 4 bays (lagoon, reef, pirate, icy); Shark's Cave jail like Four Corners; strike style leap/spot mixed; the shark is called **Simon** (James, not Chomper).
- Trophies via PupilReward.extra (shark_safe/boats/wins/escapes), migration 20261125001400; progress_access.test.sql counts +4.
- Shark Bay test folded into the Four Corners test in shared/classlive/classlive.test.ts.
- Stage 2: Remote Control on JamesGaming (James's gaming PC) started 25 Nov ~07:00 UTC painting + 8 ACE-Step tracks (shark-<bay>, -hot) into branch shark-art-inbox; music.ts falls back to corners tracks until then.
- Gotcha: after renaming voice lines run `WRITE_VOICE_LINES=1 npx vitest run src/games/classlive/voiceLines.test.ts` before scripts/voice-clips.py, else old lines get recorded.
Related: [[four-corners]], [[classlive-changes]].
- When the paintings PR merges, message the thread "Show new Class Live games gallery" with the PR number (it re-shoots James's gallery).
- 25 Nov: paintings + 8 tracks LIVE (PR #849). James hasn't listened to the tracks (no vocal check possible on the PC). map-icy had a penguin painted out by hand; cave-icy repainted as a real ice cave at James's ask (PR #853, 25 Nov).
