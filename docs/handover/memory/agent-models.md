---
name: agent-models
description: James wants helper agents on Sonnet for routine work, with the main (Opus) session steering and reviewing — agents are welcome
metadata:
  type: feedback
---

James, 28 Oct 2026: "feel free to use agents", and helper agents should use Sonnet (Agent tool `model: "sonnet"`) for routine work like tests and searches, while the main session (Opus) steers and reviews their output. Repeated later the same day: "remember to use sonnet agents if possible" (after stage 5 was built mostly by the main session).

**Why:** cheaper and faster for routine work; he still wants Opus judgement on the result.

**How to apply:** default to delegating the building itself, not just tests: the main session writes a short design/contract (file paths, function shapes, wording), spawns Sonnet helpers (e.g. one for database + pgTAP, one for website + tests, in parallel on disjoint files), then reviews their diff, runs the checks and does the visual check before committing. Related: [[going-live-approval]].
