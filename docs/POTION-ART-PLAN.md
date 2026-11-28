# Potion Shop: art plan

**Status:** all 12 painted 29 Nov 2026 NZ on JamesGaming (2 tries each, picks in `docs/potion-art/picks.json`). The drawn SVG stand-ins in
`src/games/potion/art.tsx` stay as the fallback for any picture that is missing.

**Style `p`:** a warm storybook digital painting. Soft painterly brushwork, jewel colours with a gentle magic glow, rounded friendly shapes, no text.

**Files:**
- Every prompt is in [docs/potion-art/config.json](potion-art/config.json).
- Check them with `python3 scripts/game_art.py potion paint OUT --dry-run`.

**Painting:**
1. Paint with `python3 scripts/game_art.py potion paint ~/dragon-art-inbox/potion-art --tries 2`.
2. Record the chosen tries in `docs/potion-art/picks.json`.
3. `tidy` writes the `.webp` files into `src/games/potion/art/paint/<folder>/`, and the card into `src/assets/home/`.

| Picture | Kind | Size (kept at) | Used for |
|---|---|---|---|
| maker-cauldron ... maker-tower (8) | cut | 1024 (384) | the buy rows and the shop stage, one per maker kind, in `MAKERS` order |
| moonstone | cut | 1024 (256) | the moonstones panel and new-shop confirm |
| pip | cut | 896 × 1152 (512) | Pip the shop cat in the guide and the slow-speed line |
| back-shop | scene | 1536 × 864 | behind the shop stage, shown soft so the makers stand out |
| card | card | 1536 × 864 | the home page card (`src/assets/home/potion.webp` + `-small`) |

The numbers, bars, coins and buttons are always drawn in code, so they stay sharp.
