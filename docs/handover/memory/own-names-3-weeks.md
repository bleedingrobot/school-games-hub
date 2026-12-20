---
name: own-names-3-weeks
description: Typed own names (from a Name Scroll) last 3 weeks then revert to a made-up name; unused scrolls never expire (PR #980, 28 Nov 2026 NZ)
metadata:
  type: project
  modified: 2026-11-27T21:12:12.686Z
---

James, 28 Nov 2026 NZ: a pupil's own name made with a Rename/Name Scroll lasts 3 weeks from the teacher's Yes, then goes back to their made-up name, "so there is more incentive to earn them again". He chose (decision card) the NAME expiring, NOT unused scrolls: unused scrolls never run out. Teachers' names never run out.

Built in PR #980: migration 20261128100105_own_names_last_3_weeks.sql (`own_name_ends` table set by a trigger on profiles.display_name, `end-own-names` cron every 10 min, `typedUntil` in my_name_status / teacher_name_scrolls). Names held on 28 Nov got 3 weeks from then (go back ~19 Dec 2026). Pupil sees "Your own name lasts N more days".

James, 29 Nov 2026 NZ: "teachers should not need approval": a teacher's typed name goes in straight away, no scroll, no Yes (PR #1015, migration 20261129143958). Pupil requests show on Teacher > Today "Needs you" + badge on the Teacher nav link.

Related: [[hall-of-fame-names]], [[badge-sign-in]]
