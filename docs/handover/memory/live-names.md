---
name: live-names
description: Class Live + Showdown player names rule (own name, else made-up first word + number "Brave 7"), shared/liveNames.ts, LIVE 25 Nov 2026 (PR #868)
metadata:
  type: project
  modified: 2026-11-25T14:41:49.982Z
---

James, 25 Nov 2026 NZ: every Class Live game shows a pupil's approved own name as it is, otherwise the first word of their made-up name plus its number ("Brave Kiwi 7" -> "Brave 7"). If two in one game clash, both show the whole made-up name. "First name" here = first word of display_name (James: "first part of their name" clashes), NOT the real name from email (teachers only).
Helper shared/liveNames.ts (liveName, liveNames per room, liveNameAmong at join); used in shared/classlive/server.ts (screen people + playerView) and shared/showdown/server.ts join. Saboteur Crew uses its own fun names (own thread). New Class Live games (e.g. Toon Flap Relay [[toon-relay]]) must use the helper, not firstName.
See [[classlive]], [[saboteur-crew]].
