# Booster Draft pictures

Every picture in `back/` and `cards/` is a painted picture made by an image AI model (Z-Image Turbo, run through ComfyUI) on
James's gaming PC, from the prompts in `docs/booster-art/config.json` (plan: docs/BOOSTER-ART-PLAN.md). `scripts/game_art.py`
fixes each picture's random seed, so a try can be painted again exactly.

- Which try of each picture is used: `docs/booster-art/picks.json`.
- Sizing: `scripts/game_art.py docs/booster-art/config.json tidy` shrinks each one and saves it as `.webp`.
- The home page card (`src/assets/home/booster.webp`, `booster-small.webp`), the three trophies
  (`docs/booster-trophies-art`) and the two quest pictures (`docs/booster-quests-art`) are made the same way.
- The creatures are our own: nothing is copied from another card game.
- Painted in December 2026.
