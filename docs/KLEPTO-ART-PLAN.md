# KleptoKitty art plan (docs/KLEPTO-PLAN.md)

James, 18 Dec 2026 NZ: keep it as close to the original as possible and improve it by painting. The original draws everything from one 32-pixel sprite sheet (`src/games/klepto/heist/sheet.gif`, MIT), which stays as the stand-in for any picture not painted yet (`heist/render.ts` swaps each painting in by name).

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card + sprites + hats | `docs/klepto-art/config.json` | home card; the cat, guard dog, key, 4 loot kinds (the original's 4 tints), camera, spikes, door shut/open; 10 Wardrobe hats | `src/assets/home/klepto*.webp`, `src/games/klepto/art/`, `art/looks/` |
| Mansion textures | `docs/klepto-paint-art/config.json` | floor, wall top and brick wall front for each of the original's four palettes (G B S R) | `src/games/klepto/art/` |
| Trophy | `docs/klepto-trophies-art/config.json` | Golden Paw Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-klepto-*`) | Heist Day, Heist Week | quests art |
| Music | `src/games/classlive/music/MAKING.json` (`game-klepto`) | sneaky cartoon heist tune (ACE-Step on JamesGaming) | `src/games/classlive/music/game-klepto.mp3` |

Painting: on JamesGaming (ComfyUI 127.0.0.1:8188) with `python3 scripts/game_art.py docs/<set>/config.json paint <inbox> --tries 1`, then `tidy`. One try each; repaint only weak ones (James, 14 Dec 2026). Sprites are cut out of a white background (kind `cut`); the cat and dog face right (the game mirrors them).

Music prompt: "sneaky cartoon heist tune for kids, tiptoeing pizzicato strings, walking upright bass, soft brushed jazz drums, muted trumpet, vibraphone, playful spy mystery, 112 bpm, instrumental, no vocals, video game soundtrack, kids game music, friendly, cinematic, high quality, loopable, steady tempo, steady unbroken groove, no stops, no breaks". Check for dropouts with silencedetect (memory game-music-quality).
