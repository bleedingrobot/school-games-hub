# Whisker Trap art plan (docs/WHISKER-PLAN.md)

The original draws everything in play as pixel art in code (the mouse, cats, crates, furniture, cheese, five themed rooms)
and synthesises every sound, and that stays: it is the look. Paintings add only what the hub needs around it.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/whisker-art/config.json` | a mouse pushing crates past sleeping cats, cheese glowing | `src/assets/home/whisker*.webp` |
| Trophy | `docs/whisker-trophies-art/config.json` | Golden Cheese Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-whisker-*`) | Cheese Day, Cheese Week | `src/quests/art/` |

No music file: the original has none (only synthesised effects). Painting: JamesGaming, `python3 scripts/game_art.py <config>
paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026). Then take `whisker` out of
`NOT_PAINTED_YET` in `src/games/art.test.ts`.

**Status (20 Dec 2026 NZ):** not painted yet (James said painting can happen now).
