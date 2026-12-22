# Hyper Ping Pong art plan (docs/PINGPONG-PLAN.md)

The table, net, ball, paddles and robot players are made in code by the game (`src/games/pingpong/table/`); paintings add the places around them and what the hub needs.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/pingpong-art/config.json` (`home-pingpong`) | a red paddle hitting a blazing ball over the net to a cheerful round robot | `src/assets/home/pingpong*.webp` |
| Backdrops | same (`pingpong-backyard`, `-beach`, `-neon`, `-snow`, `-space`) | one place per cup, behind the table | `src/games/pingpong/table/art/backdrops/` (without one, the game draws a plain sky) |
| Quests | `docs/quests-art/config.json` (`quest-pingpong-*`) | Ping Pong Day, Ping Pong Week | `src/quests/art/` |
| Trophy | `docs/pingpong-trophies-art/config.json` | Golden Paddle Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Music | `src/games/pingpong/table/music/MAKING.json` | the game's theme, an upbeat loop (ACE-Step on JamesGaming) | `src/games/pingpong/table/music/theme.mp3` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/pingpong-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026). Music: check for dropouts with `ffmpeg -i theme.mp3 -af silencedetect=n=-40dB:d=0.08 -f null -`.
