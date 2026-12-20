---
name: colour-clash
description: Colour Clash Class Live game (team floor painting, paint bombs): PR #834, plan docs/CLASH-PLAN.md, art plan, open steps
metadata:
  type: project
  modified: 2026-11-25T07:17:40.796Z
---

Colour Clash (activity key `clash`): teams paint a 24x24 floor; right answers drop paint bombs where the pupil stands. Built 25 Nov 2026 NZ, stages 1+2 LIVE 25 Nov 2026 NZ (PR #834), migration 20261125001200_classlive_clash.

James's picks (cards): teacher picks 2, 3 or 4 teams; short rounds with count-up reveals; bomb drops where you stand (streak = bigger); pupils stand still while answering.

Key facts: painting authority is in the DB (classlive_clash_paint wraps classlive_move); tiles keyed (room, round, idx) so nothing is deleted; events are prefixed clash_ so they don't clash with Four Corners' round/grab/power. Bella clips recorded in the cloud with Kokoro (pip install kokoro-onnx soundfile; models into ~/kokoro; python3 -I scripts/voice-clips.py classlive) — works without James's PC.

Art: 36 paintings + 8 map tracks (ACE-Step, music/MAKING.json) LIVE 25 Nov 2026 NZ (PR #845), painted on JamesGaming (James's gaming PC) via Remote Control. Tracks picked by measurement, not yet listened to. Next-part prompt on the work board (doc clash-next): play-test balance, end-of-game awards. Shared base: [[four-corners]].
