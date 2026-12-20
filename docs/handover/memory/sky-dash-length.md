---
name: sky-dash-length
description: Sky Dash used to stop dead at ~wall 143 (5-min cap); now runs up to 20 minutes (PR #886, 26 Nov 2026)
metadata:
  type: project
---

26 Nov 2026 NZ, James: "Sky dash seems to crash for kids at wall 143". Cause: the dash shared the levels' 5-minute cap (MAX_RUN_STEPS) and its course was built for 5 minutes (~150 walls), so pupils who never bumped were stopped at ~143-146. Fix PR #886: Course.maxSteps (optional), Sky Dash uses DASH_MAX_SECONDS = 20 min (~600 walls, ~40 checks).

**How to apply:** tests must never botRun a whole dash course (now 4x longer): it made a handler test 8 s and starved CI screen tests (TrainingPage, App dashboard). Cut the course or check caps directly. See [[toon-flap]], [[test-suite-health]].
