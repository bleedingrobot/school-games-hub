---
name: classlive-powerup-time
description: Class Live moving games earn power-ups BEFORE rounds, tap during play (16 Dec 2026); the pattern and where
---

James, 16 Dec 2026 NZ: kids have no time to answer maths questions while running in moving Class Live games. Rule now: **questions only in a "power-up time" before rounds; during play kids only tap to use what they earned.** A right answer at any level earns the same (mixed-ability class); the big screen never shows who earned what; a pupil who earns none still plays. Apply this to any new moving Class Live game.

- Ghost Tag (#1279, LIVE): before every round, 20/30/45 s (30 default), up to 3 power-ups.
- Musical Thrones, Floor is Lava, Colour Clash (#1280): Thrones + Lava before rounds 1, 4, 7 (short rounds), Clash before every round; 15/20/30 s (20 default). Thrones: power-ups go in a bag (max 3); Lava: bricks (max 3); Clash: paint bombs (max 3 a round). Courtyard (Thrones) and raft (Lava) keep their questions: those kids are out of play.
- Pattern in code: `askMs` on the game, `askTo` on the round, `ask` in the open body (teacher chips on the card), old games without `askMs` keep the old way; time up during power-up time stops the round with no score. Pads show a questions-only screen (`gt-earn` / `mt-earn` style) with slots filling; next question comes by itself.
- Bella lines must be unique across classlive voice lines (the voice test fails on duplicates). Kokoro can be installed in the cloud container (pip kokoro-onnx + model files from GitHub) and `python3 -I scripts/voice-clips.py classlive` records there.
