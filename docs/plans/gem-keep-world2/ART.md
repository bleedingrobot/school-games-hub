# Gem Keep World 2: painting list (stage W.9)

Everything in W.1-W.8 runs on drawn stand-ins until these are in (nothing waits for art). Paint on JamesGaming **only when James
says the PC is free**, **one try per picture** (James, 14 Dec 2026), then repaint only the weak ones. Look: Crystal Night, as
World 1 (`docs/prompts/gem-keep-art.md`), but underground: deep blues and violets, gems and lanterns are the light.

| Group | Pictures | How | Lands in |
| --- | ---: | --- | --- |
| Level boards 11-20 | 10 | img2img over each level's night base, like World 1 (see below) | `src/games/gem-keep/art/boards/board-level-N` 1600 + `-800` |
| World 2 map `campaign-2` | 1 | `docs/gem-keep-world2-art/config.json` | `art/campaign/campaign-2` |
| Sprites: purple gem, bat, slime, slimeling, beetle, Rockjaw, Gem Thief, Amplifier, rubble, lava vent | 10 | same config, cut out | `art/sprites/` |
| Keep looks: treehouse, lighthouse, crystal tower, mushroom house | 4 | same config, cut out | `art/sprites/keep-<look>` (the castle is `keep`) |
| Story pages: chapters 11-20, Tales 11-20, Gem Thief (4), Home Again (3) | 27 | same config | `art/story/` 1600 + `-800` |
| Trophies: Deep Crown, Heart Gem, Prism Collection, Endless Keeper, bronze/silver/gold | 12 | `docs/gem-keep-world2-art/trophies.json` | `src/avatar/art/trophies/` 512 + `-small` |
| **Total** | **64** | | |
| Music: `game-gem-keep-deep` | 1 | ACE-Step | `src/games/classlive/music/` |

## Runs

- Config pictures (42): `python3 scripts/game_art.py docs/gem-keep-world2-art/config.json paint ~/dragon-art-inbox/gem-keep-world2 --tries 1`,
  pick into `picks.json`, then `~/.cache/rembg-venv/bin/python scripts/game_art.py docs/gem-keep-world2-art/config.json tidy`.
- Trophies (12): the same with `trophies.json` / `trophy-picks.json`.
- Boards (10): as World 1's Stage B: `~/dragon-art-inbox/tools/gem-keep-base.py <level json> OUT night-ground` for each of
  `shared/gem-keep/levels/level-11..20.json`, then `~/dragon-art-inbox/tools/gem-keep-art.py` at about 0.74 with each level's own
  words (cave floor, glowing mushrooms for 12, a stone bridge over a chasm for 13, mine tracks for 14, crystal lake for 15, roots
  for 16, lava for 17, forge for 18, ice for 19, a red-lit chamber for 20; rubble `#` tiles as loose rock, lava `*` tiles as
  vents). Road check every board; then `python3 scripts/gem-keep-art.py board IN.png N`.
- Music: ACE-Step like the other game tracks (`src/games/classlive/music/MAKING.json`): "mysterious underground cave adventure,
  dripping echoes, marimba and glockenspiel, deep soft bass, twinkling crystal arpeggios, gentle steady drums, 100 bpm" plus the
  house words and the Diamond Drop fix (steady unbroken groove, no stops). Check with silencedetect.

## Code to switch on with the art (one small PR)

- `src/games/gem-keep/art.ts`: `BOARD_LEVELS` 1-20; add the new sprite names to `SPRITES` and `ART_NAMES` (the art test checks
  every listed file exists, so add names only for files that are in); draw enemies `bat`/`slime`/`slimeling`/`beetle`/`mole`/`thief`
  from their sprites (`enemyPicture` already looks up any kind in `SPRITES`); `gemSpriteUrl('purple')` works once `gem-purple` is in;
  Amplifier, rubble and lava vent sprites in `render/draw.ts` where the code shapes are drawn.
- `CampaignMap.tsx`: World 2 uses `campaign-2` as a painted map, with its own 10 markers (like `CAMPAIGN_MARKERS`).
- Keep looks: nothing (`keepLookUrl` already finds `keep-<look>`).
- Trophies: add `gk-deep-crown`, `gk-heart-gem`, `gk-prisms`, `gk-endless` to `src/avatar/paintedArt.ts` (per-metal names).
- Music: `GemKeepCampaign` plays `game-gem-keep-deep` in World 2 levels and the Endless Depths (World 1 keeps `game-gem-keep`).
