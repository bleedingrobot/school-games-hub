---
name: ladder-y1
description: Year 1 ladder skills: all 10 LIVE on the ladder 4 Dec 2026 NZ (PR #1176); picks page T7rVkA5QYb5skt37Ms365a
metadata:
  type: project
  modified: 2026-12-03T17:35:44.118Z
---

Year 1 ladder review (James 3 Dec 2026 NZ, run beside the Year 2 and Year 3 reviews). Plan docs/plans/ladder-y1/PLAN.md + picker.html, PR #1176 (branch claude/project-thread-3gmz7h). Picks page https://claude.ai/artifact/T7rVkA5QYb5skt37Ms365a (db collection `picks`, doc id = skill id; doc `_place` = where they go: ladder / beside / mix).

- Curriculum source: maths-alignment-tool repo (add_repo works) data/curriculum/teaching-sequence/year-0-1.md.
- 10 proposed: before-after-20, pattern-repeat, days-week, ordinals, teens-add, count-on-back-100, te-reo-30, oclock, equal-groups-20, shapes-2d-3d.
- Split agreed with the Year 2 thread: story sums, half/quarter of a set, coins and notes, comparing numbers, units of time are in Year 2's list; Year 2 clock starts at half past.
- James chose ALL ON THE LADDER (decision card 4 Dec 2026 NZ). Picks 4 Dec 6:38am NZ: ALL 10 YES; equal-groups-20 "with really good help"; te-reo-30 "really good help and numbers less than 20".
- BUILT + LIVE 4 Dec 2026 ~7:15am NZ (PR #1176, Test and publish green, 27 year-1 rows in maths_content_years). te-reo-30 built as te-reo-20. Cards skillPacks/y1Number.ts + y1Other.ts, oracles shared/maths/y1/, help shared/maths/help/year1.ts, migration 20261204070929_maths_content_year1.sql. Solids are words only (Year 2 thread may add a 'solid' figure kind; then give shp1:solid a picture). Bella's te reo pronunciation not yet checked by ear.
- Board card `ladder-y1-build` marked used.

Related: [[ladder-skills-process]], [[ladder-y4]].

- Read-aloud (4 Dec 2026 NZ): no ladder question was ever read aloud (`spoken` was screen-reader only). James chose the device's own voice, not Bella clips: every question box has a 🔊 Hear it button (src/maths/readAloud.ts, PR #1189, LIVE). Nothing auto-reads. Help me cards get 🔊 buttons in parts (~110 chars each) for pupils in Years 1-3 (year cached on device as sgh-my-year by YearGate), PR #1192. Device voice = nicest installed English voice (Premium/Enhanced/Siri/Natural/Google first, en-NZ first, no novelty voices), rate 0.85, src/speech.ts bestVoice, PR #1197 (James 4 Dec: default iMac voice was very poor).
