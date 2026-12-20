---
name: quick-looks-review
description: Quick looks (subitising) 4 Nov 2026: review fixes (#166), garden (#169), 7 stages (#170) LIVE; Missing Spots + binary starting check + voice re-record LIVE (#185); Q.A2 art painted 13 Nov (PR #487)
metadata:
  type: project
  modified: 2026-11-04T00:36:54.217Z
---

4 Nov 2026: James asked for a review of the subitising training ("Quick looks" in Training), then added "include a graphical upgrade if appropriate".

- Review + findings + ranked next steps: `docs/SUBITISING-REVIEW-PLAN.md`. Fixes LIVE via PR #166 (random answer-button position, dice one colour, keyboard 0 = 10, focus, screen-reader help text, migration 20261104000300 keeps `typing.q` settings and never lowers `f`).
- LIVE via PR #185 (4 Nov): Missing Spots question on Get ready + tinted empty squares; starting check = 6-picture binary search over 7 stages; all Quick looks clips re-recorded with `scripts/voice-clips.py` (Bella, same as beanstalk). Kokoro can be installed in a cloud container (uv + model files from kokoro-onnx releases, `KOKORO_DIR=`). Still open: more picture variety, "going well" flash timing.
- Graphics: `docs/QUICK-LOOKS-ART-PLAN.md`. Painted garden look chosen as recommended (decision card sent, not answered when built). Q.A1 code with stand-ins LIVE 4 Nov (PR #169). Q.A2 paintings: `docs/prompts/quick-looks-art.md`, art goes in `src/subitising/art/<name>.webp` and replaces stand-ins by name. Prompt on the work board ([[work-board]]). Related: [[home-art-plan]].
- **7 stages LIVE 4 Nov (PR #170), James's order:** A few dots, Ten-frame to 5, Dice and dots, Five-frames, Ten-frame to 10, Empty squares (spaces only), Mix it up (dots + spaces, scattered). Spec: `docs/SUBITISING-PLAN.md` section 15. Key stage = activity + type (`stageOfKey`); settings `q.v: 2`, old v1 remapped once. Garden has 7 plants (35 art pictures in the art plan).
- **Home card LIVE 4 Nov (PR #200):** Quick looks has a big art card in Foundational skills (`ActivityCard` in src/components/GameCard.tsx). Clay painting LIVE 5 Nov (PR #229, `scripts/quick-looks-card-art.py`, ladybird in yellow scarf). To reach ComfyUI, start a Remote Control session on the Mac (`<James's Mac folder>/Games Hub`); the cloud container and Mac folder VM can't reach the Tailscale IP.

- **Q.A2 painted 13 Nov 2026 (PR #487):** `scripts/quick-looks-art.py` (clay), 7 plants x 5 steps sharing one seed picture, Dot the ladybird. Garden scene has NO beds; `Garden.tsx` draws painted `bed.webp` under each plant (painted beds in the scene couldn't line up with the code's row / 4+3 phone grid).
