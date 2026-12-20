---
name: going-live-approval
description: James's standing OK (28 Oct 2026) to carry work through to live — merge PRs, apply migrations, publish — without asking each step
metadata:
  type: feedback
  modified: 2026-10-28T03:01:42.048Z
---

James said on 28 Oct 2026: "i am happy for you to keep working right through to getting things live". Merging PRs, applying migrations to the live database and publishing are pre-approved.

**Why:** He hands off work and checks in later; waiting on him for each live step stalls threads.

**How to apply:** Carry finished, tested work through to live yourself (follow docs/GAME_DEVELOPMENT_GUIDE.md section 8 order and checks). Still ask first before deleting anything or a destructive database change (dropping functions/tables, bulk deletes, data-changing one-off steps). Report what went live afterwards.
