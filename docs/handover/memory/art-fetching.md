---
name: art-fetching
description: James 12 Nov 2026: fetch painted art from his Mac/PC yourself, never ask him to drag or upload files
metadata:
  type: feedback
  modified: 2026-11-12T04:58:32.186Z
---

James, 12 Nov 2026: "next time, get them yourself". When art is painted on his gaming PC (ComfyUI, driven from the Mac via a Remote Control session), get the files into the repo yourself. Never ask him to drag, upload or find them.

**Why:** he had to hunt for the files on the wrong computer, and that wasted his time.

**How to apply:** in the Remote Control brief, have the Mac session save the picks straight into the repo checkout at `<James's Mac folder>/Games Hub` (allow that up front: don't say "don't change the repo"), then commit and push them on the thread's branch. Folder-access requests for ~/Desktop were refused by the permission classifier on 12 Nov. Related: [[home-art-plan]].

- 13 Nov 2026: worked well: one RC session on the Mac painted both sets and pushed to the thread branch; extra briefs go via start_remote_control `instructions`. If James is gaming on the PC, ComfyUI drops from ~30 s to ~5 min a picture (VRAM); tell him.
- James, 14 Dec 2026 (STANDING RULE): whenever painting on the gaming PC, do ONE try per picture first, then repaint only the weak ones. Never 4 tries each. Other threads may be painting on the same PC at once (shared GPU, slow).
