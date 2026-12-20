---
name: game-voice
description: Read-aloud voice for ALL games is Kokoro af_bella (James, 4 Nov 2026); record with scripts/voice-clips.py
metadata:
  type: feedback
  modified: 2026-11-04T05:15:29.506Z
---

James, 4 Nov 2026: "Bella... thats the one i want for all games."

**Why:** one friendly recorded voice across the hub, instead of the browser voice.

**How to apply:** any game with read-aloud gets recorded clips via `scripts/voice-clips.py <game> [--all]` (Kokoro `af_bella`, speed 0.9, `SAY_AS` for te reo names), with a `voiceLines.test.ts` that writes `public/voice/<game>/lines.json`. Kokoro installs in a cloud container (uv venv + kokoro-onnx + model files from the kokoro-onnx GitHub release, then `KOKORO_DIR=`). Recorded so far: quick-looks, beanstalk, hop (LIVE 4 Nov, PR #188), pipi, korora, weka (numbers in English since 5 Nov, PR #232; te reo numbers didn't sound right to James), isles (Sky Isles, 5 Nov: key lines only, src/games/isles/voice.ts; only fixed lines are read, lines with changing numbers/names stay silent, maths questions are not read; 🔊 Voice on/off button in the top bar, on by default). Recording ~300 lines takes over 10 minutes in a container; run it in the background. Bond Match has screen-reader labels only (4 Nov). James, 5 Nov: a game doesn't need everything voiced; pick key lines. Pipi is said the te reo way, short i then long ee (James, 5 Nov 2026): SAY_AS 'Pippee' (pˈɪpiː); check spellings with Kokoro's `tokenizer.phonemize(text, 'en-us')` before recording. Related: [[quick-looks-review]].
