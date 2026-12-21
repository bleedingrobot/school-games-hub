# Skybreak Protocol art plan (docs/SKYBREAK-PLAN.md)

The 3D world, the block planes, robot drones, bosses, sky and weather are made in code by the game (MIT, `src/games/skybreak/protocol/`); paintings add what the hub needs around them, and the theme music is our own.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/skybreak-art/config.json` | a chunky toy-like block plane zooming between clouds, robot drones far off, a gold ring, no people, bright flat storybook style, no text | `src/assets/home/skybreak*.webp` |
| Quests | `docs/quests-art/config.json` (`quest-skybreak-*`) | Sky Patrol Day, Sky Patrol Week | `src/quests/art/` |
| Trophy | `docs/skybreak-trophies-art/config.json` | Golden Skybreak Trophy in bronze, silver, gold (a little block plane rising from a cloud, on a stand) | `src/avatar/art/trophies/` |
| Music | `src/games/skybreak/protocol/music/MAKING.json` | the game's theme, replacing the original's `music/theme.mp3` (no source given): an upbeat sky-adventure loop (ACE-Step on JamesGaming) | `src/games/skybreak/protocol/music/theme.mp3` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/skybreak-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026). Music: check for dropouts with `ffmpeg -i theme.mp3 -af silencedetect=n=-40dB:d=0.08 -f null -` (project memory `game-music-quality`).
