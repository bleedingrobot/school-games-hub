# Sky Bashers art plan (docs/BASHERS-PLAN.md)

The heroes, arenas and effects are made in code (`src/games/bashers/engine/`). Nothing from Avatars Battleverse's art, models, sounds or characters is used: its licence keeps them all rights reserved. Paintings add the skies and what the hub needs around the game.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Worlds | `docs/bashers-art/config.json` (`world-*`) | a painted backdrop for each of the ten worlds (a colour sky from the code shows until it loads) | `src/games/bashers/art/worlds/` |
| Home card | same (`home-bashers`) | kiwi, sheep and tuatara superheroes on a floating arena | `src/assets/home/bashers*.webp` |
| Quests | `docs/quests-art/config.json` (`quest-bashers-*`) | Bash Day, Bash Week | `src/quests/art/` |
| Trophy | `docs/bashers-trophies-art/config.json` | Golden Basher Trophy in bronze, silver, gold (a boxing glove punching out of a cloud) | `src/avatar/art/trophies/` |
| Music | `src/games/classlive/music/MAKING.json` | `game-bashers` (menu and fights) and `game-bashers-boss` (ACE-Step) | `src/games/classlive/music/` |

Painting: JamesGaming, one try each, repaint only weak ones. Music: check for dropouts with `ffmpeg -i X.mp3 -af silencedetect=n=-40dB:d=0.08 -f null -`.
