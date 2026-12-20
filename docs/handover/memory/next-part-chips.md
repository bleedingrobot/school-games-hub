---
name: next-part-chips
description: "Today's leaf is ready / Next leaf tomorrow" chips on Foundational daily games LIVE (PR #213, 4 Nov 2026): how a new game joins
metadata:
  type: project
  modified: 2026-11-04T19:41:37.131Z
---

4 Nov 2026, PR #213 (migration 20261105000500_next_part_chips.sql). Chip on the home page card and on each game's home screen (tap = Bella reads it) for Beanstalk (leaf), Hop (lily pad), Pipi (shell), Penguin Pairs (stepping stone). Quick looks has none: its stages open on mastery, not daily.

**How a new daily game joins:** `<game>_last_day(uuid) returns date` + `update hub_games set day_fn = ...`; `nextPart: { noun: WORDS.part }` in its GameDefinition; `<NextPartChip noun done onHear={say} />` on Home; add `nextPartWords(part, false/true)` to allVoiceLines and record clips (Kokoro installs fine in the cloud container: pip kokoro-onnx + model files in ~/kokoro).

Related: [[early-games-plan]], [[penguin-pairs]], [[pipi]].
