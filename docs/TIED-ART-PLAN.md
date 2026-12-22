# Tied Together art plan (docs/TIED-PLAN.md)

Noodle, Bean, the rope and the levels are drawn in code by the game; paintings add what the hub needs and a far backdrop for each world.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/tied-art/config.json` (`home-tied`) | tall blue Noodle and small red Bean on their yellow rope | `src/assets/home/tied*.webp` |
| World backdrops | same (`tied-garden`, `-toyshop`, `-frost`, `-treetops`, `-fair`) | the five worlds, far away | `src/games/tied/art/worlds/` (without one, a drawn sky and hills) |
| Quests | `docs/tied-quests-art/config.json` | Rope Day, Rope Week | `src/quests/art/` |
| Trophy | `docs/tied-trophies-art/config.json` | Golden Knot Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/tied-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
