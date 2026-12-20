---
name: classlive-no-question-30nov
description: 30 Nov 2026 NZ Class Live trouble (Lava + Real-life Four Corners) was NOT the database: untimed-ladder pupils got no questions; jail stuck on "already answered"
metadata:
  type: project
  modified: 2026-11-29T23:18:10.108Z
---

30 Nov 2026 ~11:50am-12:05pm NZ (rooms 70-71 jail, 72 lava on Cloudflare, 34 pupils). Database healthy: no 5xx at the API, RPCs ~20-30 ms, no Postgres errors.

- All 196 classlive 503s came from just 2 pupils (grouped by JWT subject in function_edge_logs). Cause: their ladder skills were untimed (rounding, factor pairs); `makeQuestion` in shared/classlive/server.ts skips untimed questions, and its seed (`seed:who:answered`) only changes after an answer, so it returned null forever -> "We couldn't make a question" every 2 s. Fix: fall back to AUTO_FOCUS pack, then TimesTables (as shared/showdown/server.ts already did).
- Jail station (JailPad): a lost reply after a saved answer left the pupil on the same question, every retry 409 "already answered". Fix: on 'answered' clear the question so the ask effect fetches the next.
- Fixes LIVE 30 Nov 2026 ~12:56pm NZ (PR #1045). Same cause hit 3 pupils in Mystery Mural (room 74) that day.

**How to apply:** for "kids couldn't reach the server" in Class Live, group non-200s by `request.sb.jwt.authorization.payload.subject` first; a few pupils looping = a per-pupil logic bug, not load. function_logs here don't show console.error lines.

Related: [[db-crash-26nov]], [[classlive-edge]], [[floor-is-lava]], [[jail-four-corners]]
