---
name: marble-art-plan
description: Marble Rush ("Marble Maths") graphics upgrade: new look live on all 8 courses 29 Oct (PR #90, #95); G.4 scenery in progress, straight to live
metadata:
  type: project
  modified: 2026-10-29T16:12:28.519Z
---

28 Oct 2026: James asked to plan a graphics upgrade of Marble Rush (he calls it "Marble Maths"). 29 Oct: Boulder Beach look + new course cards LIVE (PR #90); other 7 courses got their own track/wall looks in PR #95 (live 29 Oct). G.4 scenery started 29 Oct: props are made in code (kenney.nl is blocked from the cloud container), placed on small islands beside the track (src/games/marble/scenery.ts, props.ts). Try-out page https://claude.ai/artifact/RcupzmvDcKC98bsmeSXq82 . Picker: maths + read time always on (teacher 'Students choose' = On); Teacher page still lists 'Students choose' (could be tidied).

- Plan: `docs/MARBLE-ART-PLAN.md` on `main` (PR #81), copy in project files `marble-art/`.
- 29 Oct for G.4 James said "just push through to live, i dont need to approve": no try-out stop needed for marble graphics stages; check screenshots yourself and ship.

Players are almost all on iPad, Chromebook or iMac. Related: [[ask-with-question-cards]], [[agent-models]], [[going-live-approval]].

ComfyUI isn't reachable from the cloud container: paint via a Remote Control session on James's Mac (Tailscale), which pushes JPEGs to branch `marble-art-inbox` (art-inbox/marble/, not for main). Tell RC sessions "paint and push to the inbox branch only, build nothing, no PRs, no merges" (one once opened a duplicate PR #93).
