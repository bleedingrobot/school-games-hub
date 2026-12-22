# Penalty Shootout: art plan

Short on purpose (the painting queue is long). Everything has a drawn stand-in, so nothing waits for a picture. Painted with `scripts/game_art.py` from three configs, one try each, then only the weak ones again.

| Order | Pictures | Config | Used |
|---|---|---|---|
| 1 | Home card | `docs/penalty-art/config.json` `home-penalty` | the hub's card and the opening screen |
| 2 | Two class quests | `docs/penalty-quests-art/config.json` | the quest cards |
| 3 | Golden Gloves Trophy, bronze, silver, gold | `docs/penalty-trophies-art/config.json` | the trophy shelf |
| 4 | Four grounds: school field, beach, snow, final stadium | `docs/penalty-art/config.json` `penalty-*` | the backdrop behind the goal (`src/games/penalty/art/grounds/`) |

The goal, net, white lines, ball and all 20 animals are drawn in code (`src/games/penalty/draw/`), so the grounds are painted **empty**: grass in the lower half, scenery across the middle, no goal and no lines. The scenery has to meet the grass at about half way down.
