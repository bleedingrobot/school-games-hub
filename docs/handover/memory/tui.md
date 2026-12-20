---
name: tui
description: Tūī's Ten Tree (teen numbers, id tui): plan PR #205, help levels that follow the child, clay art script, painting status
metadata:
  type: project
  modified: 2026-11-04T16:58:55.956Z
---

4 Nov 2026: full plan in docs/TUI-PLAN.md + scripts/tui-art.py (30 pictures, Beanstalk clay words) on branch
`claude/project-thread-9jbwqi`, PR #205 MERGED 4 Nov 2026 (docs + script only).

- James 4 Nov: same art (Beanstalk clay) and Bella voice; fade supports slowly and carefully.
- Plan: six help levels (5 every berry counted in → 0 numbers only), move with results (2 good challenges in a row → down,
  hard one → up, new step → up two); wrong tap raises help for that go; arrow-cards moment never fades. Four steps
  (10+n, n+10, 10+?=1n, 1n−10). Existing `tenand` keys, no shared maths.
- Matched with Weka thread: two shades per ten, ten as one stand-out thing (kete), help Fades/Always/Off, stem sentences.
- James 4 Nov: help follows the child's results (not days); Bella says te reo numbers on help levels 5-3.
- Painting DONE 5 Nov: all 30 picks on branch `tui-art` (no PR; build thread merges it). Silver flower has no stalk (cut away). Style fix: tufts as a white clay bow at the throat. James 5 Nov: "repaint any weak ones" (standing OK to repaint weak pictures without asking). Board: `tui-paint` used, `tui-plan` (stage 1 build) ready.
- Weka (4 Nov): adds te reo SAY_AS entries (Tekau mā, whā, whitu...) to scripts/voice-clips.py and migration 20261105000400_weka.sql; Tūī reuses those SAY_AS and takes a migration number after it.
- 12 Nov 2026 (PR #438, live): "take the ten away" goes (help level 2+) first ask "How many berries are on the tree?" (not sent/marked), then the friend EATS the ten one berry at a time (James: slow it down, eaten not flying away), then the go. Friends got painted eat poses 12 Nov (PR #468, kererū pick mirrored to face right; board `tui-eat-poses` used). Kokoro installs fine in the cloud container (pip kokoro-onnx + model files from GitHub), so threads can record Bella clips themselves.
Related: [[early-games-plan]], [[work-board]], [[game-voice]].
