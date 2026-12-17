# Cozy Island art plan

The island, Mochi, fish and birds are drawn in code (3D), so only three paintings are needed:

| Picture | Where | Prompt |
|---|---|---|
| Home card `cozy` (1536×864) | src/assets/home/cozy.webp, cozy-small.webp | docs/cozy-art/config.json `home-cozy` |
| Quest banner `quest-cozy-daily` | src/quests/art | docs/quests-art/config.json |
| Quest banner `quest-cozy-total` | src/quests/art | docs/quests-art/config.json |

One try each (James, 14 Dec 2026), repaint only weak ones. Until painted the card shows the icon band and the quests a gradient.

## Part 2 (18 Dec 2026 NZ)

- **Trophy:** Cozy Island Cup (`cozy-island-cup`), a cup with a little palm island, cottage and leaping fish on its rim, in bronze, silver and gold (docs/cozy-trophies-art/config.json, --style epic). One try each, all kept.
- **Music:** `src/games/classlive/music/game-cozy.mp3`, calm ukulele and marimba, 84.6 s, -18 LUFS, no dropouts (silencedetect); prompt in MAKING.json.
- Achievements keep their emoji in the shared painted medallion frames, like every other game.

## Looks better (18 Dec 2026 NZ)

James: "can we paint cosy island so it looks better". The 3D island stays code-made (its low-poly look is the game);
the plain parts were the journals (colour swatches and "? ? ?"). Now painted (docs/cozy-collect-art/config.json, one try
each, 3 repainted for cut-off edges): 21 fish, 12 birds, 8 dishes, 9 plants as cut-outs in src/games/cozy/art/, shown in
the fish journal, bird journal and cookbook (dark shapes until found) and in new-find messages, plus a painted loading
cover. Journals moved clear of the Hub buttons.

## Painted island tiles (18 Dec 2026 NZ)

10 texture tiles (grass, sand, foliage, pine, bark, wood, roof, wall, stone, soil), config docs/cozy-paint-art/config.json, one try each, foliage repainted once (visible grid). Applied by island/paint.ts by palette colour (PAINT_KINDS in world.ts).

## Painted distance + clouds (18 Dec 2026 NZ)

James on the Sunset view: "can we paint something better for this?". docs/cozy-sky-art/config.json (one try; islands repainted once): mountains, hills, islands (cut-outs, left/right edges faded to see-through after tidy), cloud-big, cloud-long. island/sky.ts puts a far ring of mountains/hills (r ~130) and a near ring of islands (r ~100) on the sea, with scene fog + night dimming, and 9 clouds inside the sky dome. The old grey pyramids only show if the pictures are missing.
