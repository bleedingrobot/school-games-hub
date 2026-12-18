# Citty art plan (docs/CITTY-PLAN.md)

James, 18 Dec 2026 NZ: keep Citty as close to the original as possible and improve it by painting. The 3D models stay Kenney's (CC0); paintings go where the original was plain.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card + cover + portraits | `docs/citty-art/config.json` | home card, loading cover, 24 round portraits for the story cards and fights (Lumia, Ollie, the six shopkeepers, Pip, Lord Umbra, Bramble Shade, 9 monster kinds, 3 shard guardians). The original used emoji. | `src/assets/home/citty*.webp`, `src/games/citty/art/{scenes,portraits}/` |
| Painted textures | `docs/citty-paint-art/config.json` | Kenney's 64 px tiling textures repainted at 512 px (cobblestone x3, planks, roof, water), same names; `world/assets.ts` swaps them in as the models load. Atlases (details, barrel, fence, tree) stay Kenney's. | `src/games/citty/art/paint/` |
| Trophy | `docs/citty-trophies-art/config.json` | Moon-Lantern Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-citty-*`) | Night Walk, Lantern Week | quests art |
| Music | `src/games/classlive/music/MAKING.json` (`game-citty`) | spooky-cute night town tune (ACE-Step on JamesGaming) | `src/games/classlive/music/game-citty.mp3` |

Painting: on JamesGaming (ComfyUI 127.0.0.1:8188) with `python3 scripts/game_art.py docs/<set>/config.json paint <inbox> --tries 1`, then `tidy`. One try each; repaint only weak ones (James, 14 Dec 2026). A picture not painted yet shows its emoji (portraits) or Kenney's texture.

Music prompt: "spooky but cute night-time town tune for kids, pizzicato strings, celesta, soft bassoon, glockenspiel, gentle music-box melody, light playful mystery, 96 bpm, instrumental, no vocals, video game soundtrack, kids game music, friendly, cinematic, high quality, loopable, steady tempo, steady unbroken groove, no stops, no breaks". Check for dropouts with silencedetect (memory game-music-quality).
