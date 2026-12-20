# Blocky Survivors art plan (docs/BLOCKY-PLAN.md)

The original's robots, blocks, bosses and item icons are PixelLab pixel art made for that game (MIT, `src/games/blocky/engine/CREDITS.md`), and its weapons and effects are drawn in code: that stays, it is the look. Paintings add the parts the hub needs.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/blocky-art/config.json` | three little cube robots back to back against a swarm of blocks | `src/assets/home/blocky.webp` |
| Trophy | `docs/blocky-trophies-art/config.json` | Golden Block Trophy in bronze, silver, gold | `src/avatar/art/trophies/` (then `'blocky-trophy'` in `src/avatar/paintedArt.ts`) |
| Quests | `docs/quests-art/config.json` (`quest-blocky-*`) | Block Buster Day, Block Buster Week | quests art |

Music: the original's ACE-Step opening theme (title screen) stays; the rest of its sound is made in code, so no new track. Painting: JamesGaming, `python3 scripts/game_art.py docs/<set>/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026). James, 20 Dec 2026: painting waits for his go that evening. When painted, take `'blocky'` out of `NOT_PAINTED_YET` in `src/games/art.test.ts`.
