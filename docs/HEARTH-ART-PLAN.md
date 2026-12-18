# Hearthlight: art plan

Hearthlight draws its own pixel art and makes its own music and sound in code (the original's look is kept, as James asked). The hub only needs two paintings, both painted on James's PC on 18 Dec 2026 NZ (first tries, both kept):

| File (under `src/games/classlive/art/paint/`) | Size | Used for |
|---|---|---|
| `pick/hearth` | 1536 × 864 | the Class Live picker card |
| `hearth/back` | 1536 × 864 | the crewmates' spark pad backdrop (calm, dark middle) |

Prompts: `docs/hearth-art/config.json`; picks `docs/hearth-art/picks.json`. Repaint with `python scripts/game_art.py hearth paint "C:/Users/Giant/Games Hub/hearth-art-out" --tries 1`, then `tidy`.
