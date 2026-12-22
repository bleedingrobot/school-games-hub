# Doodle Dash art plan (docs/DOODLEDASH-PLAN.md)

Nib, the rivals, pages, pens and hats are drawn in code, so paintings only add what the hub needs.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/doodledash-art/config.json` (`home-doodledash`) | a robot and doodles on paper | `src/assets/home/doodledash*.webp` |
| Quests | `docs/doodledash-quests-art/config.json` | Doodle Day, Doodle Week | `src/quests/art/` |
| Trophy | `docs/doodledash-trophies-art/config.json` | Golden Pencil Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/doodledash-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
