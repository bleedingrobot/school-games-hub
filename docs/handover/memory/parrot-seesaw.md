---
name: parrot-seesaw
description: Parrot's See-saw 11 Nov 2026: new home line, mirrored right-pan placement, big slow "Let's look together" LIVE (PR #377)
metadata:
  type: project
  modified: 2026-11-11T00:23:38.709Z
---

James, 11 Nov 2026 asked for three Parrot's See-saw changes, merged and live in PR #377:
- Home line: "<Name> wants the see-saw to balance so it's the same on both sides. Can you help <Name>?" (Bella clips).
- Right pan items are right-aligned (end as far in from the right end as the left starts), in `SeeSaw` (src/games/parrot/art.tsx).
- "Let's look together" uses `lookScript()` (voiceLines.ts): each side highlighted + its count, "The heavier side goes down", add/take stones one at a time with Bella counting (≥1.5 s each), sum written as it grows, ends "Now it is level" + model line. Kit `useLookTogether` gained optional `waitForVoice`, `countStartMs`, `endLine`.

**Why:** James found the old help too small and fast, and the right boxes sat by the pivot.
**How to apply:** open point: stones in the help are still smallish on phones. Related: [[game-voice]], [[maths-review-2]].

12 Nov 2026 (PR #475): James asked for a bigger see-saw. Stage now up to 980px, `.pr-saw` up to 860px / 44dvh, and the main see-saw viewBox starts at y=60 (cuts empty sky; 20 tilted stones still fit). Laptop plank ~430px -> ~740px.
