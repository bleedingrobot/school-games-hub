# Kuma & Tora art plan (docs/KUMA-PLAN.md)

Kuma, Tora and everything in the levels are drawn in code; paintings add what the hub needs and a backdrop for each world.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/kuma-art/config.json` (`home-kuma`) | Tora riding on Kuma's head, a campfire ahead | `src/assets/home/kuma*.webp` |
| World backdrops | same (`kuma-hill`, `-forest`, `-cliffs`, `-frost`, `-river`) | the five worlds, far away and soft | `src/games/kuma/art/worlds/` (without one, a drawn sky and hills) |
| Quests | `docs/kuma-quests-art/config.json` | Paw Day, Paw Week | `src/quests/art/` |
| Trophy | `docs/kuma-trophies-art/config.json` | Golden Paw Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/kuma-art/config.json paint <inbox> --tries 1`, the home card first; one try each, repaint only weak ones (James, 14 Dec 2026).
