---
name: glyph-gates
description: Glyph Gates (id glyph), equivalent fractions jungle temple game: stages 1-6 merged 13-14 Nov 2026 (PRs #493, #495), switch-on PR #498; only Escape run left
metadata:
  type: project
---

13 Nov 2026: from James's mock-up (project files glyph/glyph-mockup.png). He likes that art style and wants an adventure temple escape-room feel (keep it original: no film names or likenesses).

James's choices 13 Nov: glyphs appear only after "Light the runes" (stops shape-copying); optional Escape run (timed) after temple 3, temples themselves calm; build stages 1-3.

Merged PR #493 (squash f9c5bbc0): plan docs/GLYPH-PLAN.md, rules shared/glyph/, function `glyph` (load/start/finish/guide-seen, server replays every go from the seed), migration 20261113000800_glyph.sql (glyph_enabled default true, teacher_set_glyph, 9 achievements), screens src/games/glyph/ + preview/glyph/. Code switch `glyphOn()` false. Records each wall as `equiv:same-as` (own walls, not the focus, like Order Up). Test budget: the whole game shares 8 tests (rules 3, handler 2+up-to-date, screens 2).

Art: docs/glyph-art/config.json + picks.json; style `t` scenes/card, style `c` cut-outs on plain white. Painted art, home card, Bella voice (35 lines, public/voice/glyph) and teacher part merged in PR #495 (migration 20261114000300_glyph_teacher.sql; teacher_progress_other_games holds orderup + glyph blocks, keep both when re-creating).

Switch on (glyphOn true) in PR #498. Left: stage 7 Escape run (optional timed run after temple 3). Board prompt: glyph-gates-build. Related: [[art-fetching]], [[work-board]].
