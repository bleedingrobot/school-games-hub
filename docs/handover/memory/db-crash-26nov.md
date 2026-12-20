---
name: db-crash-26nov
description: 26 Nov 2026 ~12pm NZ the Supabase database crashed during Ghost Tag (iPads piling up position calls); fix PR #885; database is the small 1 GB size
metadata:
  type: project
  modified: 2026-11-25T23:10:15.686Z
---

26 Nov 2026 12:01-12:02 NZ (23:01 UTC 25 Nov): Postgres crashed and restarted ("not properly shut down"). Class of 28 started Ghost Tag (room 27) while another class played Showdown. GhostPad sent classlive_ghost_move every 0.25-0.4 s with no wait for the last reply (~75/s), plus 2 s pupil looks; DB slowed, calls piled up, ~10k 520/521/525 in 5 min, crash. Realtime pool errors after.

Fix PR #885 (client only): liveLink `gated()` = one position call at a time per kind, 2 s rest after a failure; pupil `look` in Class Live + Showdown Controllers one at a time with 4-8 s rest after 5xx. Ghost near-cadence 0.3 s.

Database is small (shared_buffers 256 MB, max_connections 60 = Micro 1 GB). Busy Class Live games with 2+ classes at once are near its limit; a bigger compute size is the other lever (costs money, James's call).

Second incident 12:28-12:33 NZ: no crash, everything hit statement timeouts at only ~45 calls/s (Shark Bay, 28 pupils); pupils got signed out, then Google re-logins. Home page timed directly = ~0.15 s (not the cause); hub_here 1 ms direct vs 151 ms mean live. Likely throttled shared CPU on Micro after a heavy morning (unconfirmed). Told James to move to Small. Scaling plan doc: https://claude.ai/artifact/Bdgkc4FdtP4AEziaFBjAK9

Limits LIVE 26 Nov: James then asked for ONE live game of any kind across the school (PR #891, replaced #890's one-joystick/two-in-all); locked tiles on the teacher picker; set-time games follow them (shared/classlive/limits.ts, classlive_open_games()).

**How to apply:** any new fast-polling pad must go through `gated()` or wait for its last reply; never setInterval a network call without an in-flight guard. Logs: query_logs edge_logs by request.path per minute finds the flood fast.

See [[classlive]], [[classlive-changes]], [[ghost-tag]].
