# Merry's Big Escape art plan (docs/MERRY-PLAN.md)

The original paints everything itself (a watercolour shader over shapes made in code, and its own painted icons in `public/merry/pics/`), and that stays: it is the look. Paintings add the parts the hub needs.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/merry-art/config.json` | a whippet squeezing out of the garden gate onto a sunny village street | `src/assets/home/merry.webp` |
| Trophy | `docs/merry-trophies-art/config.json` | Golden Bone Trophy in bronze, silver, gold | `src/avatar/art/trophies/` (then `'merry-trophy'` in `src/avatar/paintedArt.ts`) |
| Quests | `docs/quests-art/config.json` (`quest-merry-*`) | Walkies Day, Walkies Week | quests art |

The original has its own music (`engine/src/core/music.js`, made in code), so no ACE-Step track. Painting: JamesGaming, `python3 scripts/game_art.py docs/<set>/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026). James, 20 Dec 2026: painting waits for his go that evening.
