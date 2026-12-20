---
name: game-music-quality
description: How to check an ACE-Step game music track for "laggy"/stuttery dropouts; Diamond Drop track remade 27 Nov 2026 (PR #947)
metadata:
  type: project
  modified: 2026-11-27T07:19:26.893Z
---

27 Nov 2026 NZ: James said Diamond Drop music sounded "laggy". Cause was the track itself (game-diamond.mp3, seed 11117): short silent dropouts + beat hiccups in the first 3 s and ~33 s. The shared player (src/games/classlive/music.ts) and the game loop were fine. Remade on JamesGaming (James's gaming PC) via Remote Control (6 seeds, prompt adds "steady unbroken groove, continuous driving beat, no stops, no breaks"), kept seed 21001, merged PR #947.

**How to apply:** when a track sounds choppy, first check the file: `ffmpeg -i X.mp3 -af silencedetect=n=-40dB:d=0.08 -f null -` (normal tracks show 0-2 gaps, only at the ends) and librosa beat tracking for tempo drift. Make several seeds and pick by fewest dropouts and steadiest tempo. Takes are saved to C:\Users\Giant\Games Hub\showdown-art-out\<name>\ and staged from there after stopping RC (folder tools are withheld while RC runs).

Related: [[diamond-monsters]], [[diamond-menu]].
