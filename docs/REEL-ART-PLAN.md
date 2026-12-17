# Reel Bay: art plan

Every picture is listed with its prompt in [reel-art/config.json](reel-art/config.json) (34 pictures); `scripts/game_art.py reel`
paints them. The game draws stand-ins for all of them (`src/games/reel/renderer.ts`, `drawKit.ts`), so each painting can go
in on its own. Files go to `src/games/reel/art/paint/<file>.webp` (names in `src/games/reel/art.ts`), home card to
`src/assets/home/reel.webp` + `reel-small.webp`. Class quest pictures `quest-reel-daily` and `quest-reel-total` are in
`docs/quests-art/config.json`.

| Group | Pictures | Kind | Size |
|---|---|---|---|
| Fishing backdrops | spot-wharf, spot-beach, spot-rocks, spot-harbour, spot-deep | scene (edge to edge, sea in the lower half) | 1536×864 |
| Dock | dock-bay (the whole bay from above) | scene | 1536×1024 |
| Places | stand (Aunty Moana's fish stand), shed (Tama's tackle shed) | scene | 1536×864 |
| Fish | fish-<id> for the 22 catches (side view, facing left) | cut out of white | 1024×768 → 512 |
| People | gus (the gull), moana, tama | cut out of white | 1024×1024 → 512 |
| Home card | reel | card | 1536×864 |
| Fishing kit | float, rod (upright, reel 0.24 up), gull-fly (the gulls over the bay) | cut out of white | 1024 square, rod 640×1536 |

One try per picture first, then repaint only the weak ones (James, 14 Dec 2026).
