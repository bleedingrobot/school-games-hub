---
name: work-board
description: Where threads post work updates: "Games Hub Prompts" artifact (collection `prompts`), replacing the old work board from 3 Nov 2026
metadata:
  type: reference
  modified: 2026-11-03T23:51:52.872Z
---

From 3 Nov 2026 James wants work updates on the **Games Hub Prompts** page: https://claude.ai/artifact/H9XZJbsYM8Dop3UamV9xnc (a copy, in this account, of his page https://claude.ai/artifact/1M6n6BYqdZDBvuiar82GJ7, which lives in another organisation so Claude can't read or write its data).

- Data: artifact db, collection `prompts`, one doc per prompt. Fields: title, game, text (the copy-ready prompt James pastes into project chat), status (`ready` | `used`), created, updated (ISO times).
- The page shows ready prompts first; James taps Copy, Mark used, Edit, Delete.
- The old "Games Hub work board" (VXxvMtvzZKGxKvgmHLSMwH, collection `work`) returned "no such artifact" on 3 Nov 2026; don't use it.

**How to apply:** when a thread finishes a part and another part follows, `set` a new doc in `prompts` (status `ready`) with the next-part prompt; when a prompt is started, update it to `used` (`get` first, then `update` with `if_version`). Project instructions still mention the old board; this page replaces it.
