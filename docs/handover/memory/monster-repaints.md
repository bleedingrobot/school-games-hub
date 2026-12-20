---
name: monster-repaints
description: How to repaint one Maths Monsters monster picture (Sumsplash done 26 Nov 2026, PR #888)
metadata:
  type: project
---

26 Nov 2026: Sumsplash (`plusplash-2`, plain + shiny) repainted as one creature (old one had an otter carrying it). LIVE via PR #888.

Flow that worked (~15 min): Remote Control on JamesGaming (James's gaming PC) (`C:\Users\Giant\Games Hub`) paints 4 tries each with local ComfyUI, saves to `showdown-art-out/<name>/`; stop RC (folder tools are withheld while it runs), stage files, run `scripts/monsters-art.py --src DIR monster-<family>-<stage>[-shiny]` with rembg in a scratch venv in the container (pip install works here), commit the webps.

The original Maths Monsters ComfyUI PNGs (with graphs) are NOT on the PC (they're in the Mac's ~/dragon-art-inbox); RC used the showdown Z-Image Turbo graph instead. New pictures look slightly smoother/more cartoony than the originals but fit.

Quotipeng (`divvy-2`, plain only; shiny was fine) repainted as one penguin, LIVE same day (PR #889). With folder tools unavailable, the RC session pushed its tries to the thread branch under art-inbox/<name>/ and the thread removed them in the same PR. `digibud-2` was trimmed earlier. Related: [[art-fetching]].
