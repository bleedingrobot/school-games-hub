# Squirm art plan (docs/SQUIRM-PLAN.md)

The original builds every 3D model in code (garden, worm, critters, 45 hats, 30 extras, colours and patterns) and draws its own
stickers, and that stays: it is the look. Paintings add only what the hub needs around it.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/squirm-art/config.json` | the worm peeking out of its burrow on a garden patch | `src/assets/home/squirm*.webp` |
| Trophy | `docs/squirm-trophies-art/config.json` | Golden Burrow Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-squirm-*`) | Wiggle Day, Wiggle Week | `src/quests/art/` |

No music file: the game composes its own songs as you play. Painting: JamesGaming, `python3 scripts/game_art.py <config> paint
<inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
