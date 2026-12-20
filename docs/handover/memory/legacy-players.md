---
name: legacy-players
description: Year 6 leavers keep their account via a new Google email (sign-in "Keep my account", Admin → Leaving pupils), PR #1168, 4 Dec 2026 NZ
metadata:
  type: project
  modified: 2026-12-03T16:30:33.453Z
---

James, 4 Dec 2026 NZ: Year 6 pupils leaving DPS keep their account by linking a new Google email. Only school admins approve (not teachers); approved pupils move into "Legacy class of <year left>". PR #1168, plan docs/plans/legacy-players/PLAN.md.

Design choice: the new email makes a profile-less account that reads nothing; the `legacy` server function swaps it into the old account with a one-time key (like QR badges). The old account's auth email is NOT changed, so is_school_user() and the security locks are unchanged.

**How to apply:** the new email must be a Google account (sign-in is Google only). End of year: don't archive "Legacy class of …"; admin_delete_leavers refuses approved legacy players. Related: [[badge-sign-in]], [[pupil-years]].
