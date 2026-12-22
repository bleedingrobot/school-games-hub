# Toot Together art plan (docs/TOOT-PLAN.md)

The hippos, raft, rivers, hazards and hats are drawn in code, in 3D; paintings add only what the hub needs. All painted 22 Dec 2026, first tries kept.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/toot-art/config.json` | the blue and orange hippos on their raft | `src/assets/home/toot*.webp` |
| Quests | `docs/toot-quests-art/config.json` | Raft Day, Raft Week | `src/quests/art/` |
| Trophy | `docs/toot-trophies-art/config.json` | Golden Raft Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/toot-art/config.json paint <inbox> --tries 1`, then `tidy`.
