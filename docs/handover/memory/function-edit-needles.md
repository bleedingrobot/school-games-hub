---
name: function-edit-needles
description: Migrations that patch a live function via pg_get_functiondef + replace must not put line endings in the needle (live defs have \r\n)
metadata:
  type: feedback
  modified: 2026-11-12T05:53:04.719Z
---

12 Nov 2026: migration 20261112000900_home_my_games.sql (dashboard D2) failed on main with "did not match exactly once". Live `my_home_page()` has \r\n line endings, but the needle ended in \n. Nothing published from D2 (#442) until the fix in #450.

**Why:** the CI database tests passed because the test database has \n endings. Only the live publish failed, and that is easy to miss after merging.

**How to apply:** when a migration edits a function's text, keep needles to a single line with no line ending, or normalise \r\n first. After merging, check that the "Test and publish" run on main is green before you tell James something is live. Related: [[live-deploy-pipeline]].
