# Toybox Crew art plan (docs/TOYBOX-PLAN.md)

The builders, blocks, places, lorry, seagulls and skip are drawn in code by the game (`src/games/toybox/site/`); paintings add the cards and what the hub needs.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/toybox-art/config.json` (`home-toybox`) | three toy builders round a tower that is falling over | `src/assets/home/toybox*.webp` |
| Place cards | same (`toybox-site`, `-table`, `-island`, `-moon`) | one for each place on the Job Board | `src/games/toybox/site/art/worlds/` (without one, the place's own colours) |
| Quests | `docs/quests-art/config.json` (`quest-toybox-*`) | Toybox Day, Toybox Week | `src/quests/art/` |
| Trophy | `docs/toybox-trophies-art/config.json` | Golden Hard Hat Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Music | `src/games/toybox/site/music/MAKING.json` | the game's theme, a bouncy loop (ACE-Step on JamesGaming) | `src/games/toybox/site/music/theme.mp3` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/toybox-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026). Music: check for dropouts with `ffmpeg -i theme.mp3 -af silencedetect=n=-40dB:d=0.08 -f null -`.
