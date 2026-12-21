# Cranky Coop art plan (docs/CRANKY-PLAN.md)

The original draws the whole farmyard in code (sky, hills, barn, hens, raccoons, wood, glass and stone blocks) and
synthesises every sound, and that stays: it is the look. Paintings add only what the hub needs around it.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/cranky-art/config.json` | a cranky hen flying from the slingshot at a raccoon fort | `src/assets/home/cranky*.webp` |
| Trophy | `docs/cranky-trophies-art/config.json` | Golden Egg Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-cranky-*`) | Coop Day, Coop Week | `src/quests/art/` |

No music file: the original has none (only synthesised effects). Painting: JamesGaming, `python3 scripts/game_art.py <config>
paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026). Then take `cranky` out of
`NOT_PAINTED_YET` in `src/games/art.test.ts`.

**Status (20 Dec 2026 NZ):** painted, one try each. Repainted once: the home card (try 2 used; try 1 had the hen standing on a
stool) and the bronze trophy (try 1 kept: in both tries the hen and the egg came out as one, and try 2 had an X for an eye).
