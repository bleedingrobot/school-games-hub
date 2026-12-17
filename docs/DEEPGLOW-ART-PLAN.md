# Deepglow: art plan

Drawn (code) art is the stand-in and stays as the fallback (`src/games/deepglow/tiles.ts`, `sprites.ts`, `items.ts`; ported
from WYRDLOOM's `src/fx/`). Paintings replace pieces when their files exist (`src/games/deepglow/art.ts`, file list in
[plans/deepglow/CONTRACT.md](plans/deepglow/CONTRACT.md) "Art files").

- **Game pictures:** [deepglow-art/config.json](deepglow-art/config.json): home card, 3 backdrops (map, camp, title), 3 heroes,
  8 critters, 3 bosses, 4 props (chest, open chest, rune door, stairs), 12 loot icons, Pip. Sprites are `cut` (painted on white,
  cut out with rembg), seen from the isometric three-quarter angle.
- **Trophies:** [deepglow-trophies-art/config.json](deepglow-trophies-art/config.json): Deepglow Trophy and Golden Lantern in
  bronze, silver and gold (`--style epic`, copy of Falcon's).
- **Class quests:** `quest-deepglow-daily` and `quest-deepglow-total` in [quests-art/config.json](quests-art/config.json).
- Floor and wall tiles stay drawn (a painted 2:1 diamond doesn't tile cleanly).

Paint on JamesGaming with one try each (`python3 scripts/game_art.py deepglow paint <inbox> --tries 1`), repaint only weak
ones (James, 14 Dec 2026), then `tidy` into `src/games/deepglow/art/paint/` and add `CREDITS.md`.
