---
name: hall-of-fame-names
description: Hall of fame + New trophies strip show approved own names (not "A classmate"), LIVE 28 Nov 2026 NZ (PR #979)
metadata:
  type: project
  modified: 2026-11-27T20:44:37.835Z
---

James, 28 Nov 2026 NZ: Hall of fame (first five dragon slayers, pictures) and the New trophies strip now show a pupil's teacher-approved own name as it is. Before, `hall_name()` kept made-up names only, so own names showed "A classmate". PR #979 made `hall_name(n)` return n.

James: kids may use their real names if they want. Own names go through the Name Scroll request flow (teacher says Yes, see 20261112002800_own_names.sql); nothing is auto-approved. Don't add rules that hide approved own names. See [[live-names]].
