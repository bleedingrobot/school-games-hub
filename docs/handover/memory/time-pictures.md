---
name: time-pictures
description: Time question pictures checked against their questions 4 Dec 2026 NZ (PR #1201): 4 fixes, test guards every ladder clock
metadata:
  type: project
  modified: 2026-12-04T05:45:22.027Z
---

James, 4 Dec 2026 NZ: "check all the time questions to make sure the picture matches the question". Merged PR #1201.

- 43 time-related ladder types checked (Y1-Y7). Fixed: Y5 `clock5:words` quarter-to short hand drawn an hour late; Y1 `oc1:later` prompt said "What time does the clock show?" (now "The clock shows the time now. What time will it be / was it?"); every clock face now has 60 minute marks (Y4 "marks past the 7"); Y6 `time-24` two-ring clock now has hands at the question's time (picture `clock-24` has optional `time`).
- Guard: `clockMismatches()` in shared/maths/pictures/pictures.test.ts checks every ladder clock figure/picture against the question words and, for "What time does the clock show?", the answer. A new clock wording must be parseable there (timeInWords/timeInAnswer).
- Maths test budget is full (35), so the check sits inside the existing picture test.

Related: [[help-me-review]].
