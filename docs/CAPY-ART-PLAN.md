# Capy Duel art plan (docs/CAPY-PLAN.md)

The capybaras, islands, water, splashes and feathers are drawn in code by the game (from the original's own drawing code); paintings add what the hub needs and a banner for each island on the Hot Spring Road.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/capy-art/config.json` (`home-capy`) | two capybaras in a pillow fight, an orange on each head | `src/assets/home/capy*.webp` |
| Island banners | same (`capy-meadow`, `-ice`, `-mud`, `-tide`, `-spring`) | the five islands | `src/games/capy/art/islands/` (without one, the island's own colours) |
| Quests | `docs/capy-quests-art/config.json` | Capy Day, Capy Week | `src/quests/art/` |
| Trophy | `docs/capy-trophies-art/config.json` | Golden Yuzu Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |

Soft weapons only: a foam pool noodle and a pillow. Nothing sharp, no metal.

Painting: JamesGaming, `python3 scripts/game_art.py docs/capy-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
