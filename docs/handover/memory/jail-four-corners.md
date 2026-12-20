---
name: jail-four-corners
description: Real-life Four Corners (Class Live id `jail`, hybrid real-room game with iPad jail stations), LIVE 27 Nov 2026 NZ (PR #941)
metadata:
  type: project
  modified: 2026-11-27T05:07:21.746Z
---

Real-life Four Corners: Class Live game `jail` (James's hybrid idea, 27 Nov 2026). Kids play Four Corners for real in the room; the projector runs countdown + dice (look of artifact AsFYTDr4fBKNLQ2puJevxn, te reo corners Tahi/Rua/Toru/Whā). Shared iPads are jail stations listing the whole class; an out pupil taps their name (no sign-in, "Not you?" undo), gets N right (teacher picks 3/5/10, default 5, not in a row), projector flashes their name and Bella says they're back in. Maths + points go to the tapped pupil. Teacher can free a pupil (`jailfree`). Achievement "Jailbreak" (classlive_jail_backs, goal 10).

Merged PR #941 (27 Nov 2026 NZ). Plan: docs/JAIL-PLAN.md. New picker group "Real-life games". Picker tile repainted (four clear quarters, try 3, docs/jail-art/).

Own station backdrops (jail/station-<map>) + 8 own tracks (music/jail-<map>[-hot]) LIVE 27 Nov 2026 NZ (PR #945). Big screen still uses Four Corners maps/backdrops/dice by design. Nothing left to build.

16 Dec 2026 NZ: "Start with my class" (James: an EXTRA way to start, old sign-in start kept as default): card option, class list loads, teacher taps away pupils on the big-screen lobby, code + QR -> any iPad at /#/station becomes a station with NO sign-in (no-token `station: true` calls to the classlive function). No "Join now?" pop-up for these games. PR #1281. Don't touch Shark Bay for this.

**Why:** James wanted a classroom game mixing real movement with Games Hub maths.
**How to apply:** related to [[four-corners]] and [[four-corners-room]]; reuse the `as` (station answers for a pupil) pattern for other shared-device games.
