# Snowball Siege art plan (docs/SIEGE-PLAN.md)

The penguins, forts, snowmen, hats and snowballs are drawn in code by the game (`src/games/siege/fort/js/art.js`); paintings add the grounds, the bosses, the cards and what the hub needs. Nothing from the original's cover or icon is used.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/siege-art/config.json` (`home-siege`) | penguins throwing snowballs over snow forts | `src/assets/home/siege*.webp` |
| Place cards | same (`siege-bay`, `-pines`, `-cave`, `-lights`) | one for each place on Siege Road | `src/games/siege/fort/art/worlds/` (without one, the place's own colours) |
| Grounds | same (`ground-*`) | the snow seen from above | `src/games/siege/fort/art/grounds/` (without one, drawn snow) |
| Bosses | same (`boss-*`) | walrus, yeti, snow blower, ice dragon, cut out | `src/games/siege/fort/art/bosses/` (without one, a drawn boss) |
| Quests | `docs/siege-quests-art/config.json` | Snowball Day, Snowball Week | `src/quests/art/` |
| Trophy | `docs/siege-trophies-art/config.json` | Golden Snowball Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Music | `src/games/siege/fort/music/MAKING.json` | the game's theme (ACE-Step on JamesGaming) | `src/games/siege/fort/music/theme.mp3` |

Painting: JamesGaming, `python3 scripts/game_art.py siege paint`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026). Music: check for dropouts with `ffmpeg -i theme.mp3 -af silencedetect=n=-40dB:d=0.08 -f null -`.

The yeti and the snow blower had their cut-out edges fixed by hand, and the night ground a squiggle painted over: never run `tidy --force` on them.
