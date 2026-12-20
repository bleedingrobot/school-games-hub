---
name: toon-relay
description: Toon Flap Relay (Class Live team flappy relay, id relay) LIVE 26 Nov 2026 NZ (PRs #864, #881); paintings LIVE (PR #884); big screen = one painted race track, no lane copies, LIVE 2 Dec 2026 (PR #1123)
metadata:
  type: project
---

LIVE 26 Nov 2026 NZ (7:21 AM publish green). Game PR #864, migration renumber PR #881. Plan docs/RELAY-PLAN.md (PR #861, 19 James answers in its table), art plan docs/RELAY-ART-PLAN.md + docs/relay-art/config.json.

- In Class Live picker group "Team races". On with the Class Live switch; NOT in set-time (auto) games.
- Migration 20261126000700_classlive_relay.sql (activity row sort 16 + trophies classlive-relay-champ, classlive-relay-helper "Relay Helper", classlive-relay-trouble "Trouble Maker"; classlive-team-player already existed).
- Code: shared/classlive/relay.ts (flyStep = Toon Flap stepRun + effects), RelayScene.tsx (big screen lanes via LanePlayer/relayDraw.ts), RelayPad.tsx (flyer flies on own iPad, helpers answer for sparks), relay.css (tr-). 74 Bella clips.
- Paintings (card, back, bunting, 12 fx icons) painted on JamesGaming (James's gaming PC) via Remote Control 26 Nov, tries on branch relay-art-inbox, picks in docs/relay-art/picks.json, merged PR #884. Lesson: "a game power-up icon" in a prompt paints plus signs; say "a cute storybook sticker". James was annoyed the art was left unpainted at go-live: paint art straight after a game goes live, don't leave it as a board card.
- Left: the Stadium Sky (new Toon Flap world); own music relay-stadium (falls back to skyclimb). Screenshots in /mnt/project-files/relay-shots/.
- Lesson: migration number clashed 4 times with parallel threads; fixed by clock-based numbers (see [[live-deploy-pipeline]]).

- 2 Dec 2026 NZ: James said the big screen lagged (a Toon Flap copy per team + race bar). Replaced with one canvas race track (src/games/classlive/relayTrack.ts `TrackPainter`): painted race-wide backdrop, painted bird tinted 6 team colours, nest, clouds, crown/confetti/trail. React redraws words 4x/s. LIVE PR #1123 (Test and publish green). Painted on JamesGaming (James's gaming PC) via RC same day. Screenshot /mnt/project-files/relay-shots/big-screen-track-2dec.png.

See [[toon-flap]], [[saboteur-crew]], [[classlive-auto]].
