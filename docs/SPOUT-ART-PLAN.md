# Spout Town art plan

The 3D town is drawn in code (Snack Hole's low-poly props). To keep the published site small (GitHub Pages 1 GB cap, Dec 2026), Spout Town reuses every Snack Hole painting that shows no hole (`src/games/spout/town/art.ts`): the 7 map postcards and 9 shop icons (cashValue, roundTime, growth, combo, golden, offline, dash, headStart, hawking). Pip the pūkeko on the welcome cards is Tiny Town's painting (`src/games/tinytown/art/paint/guide/pip.webp`).

To paint (JamesGaming, ComfyUI, one try each, then repaint weak ones; check with James first on a school day):

| Config | Pictures | Goes to |
|---|---|---|
| docs/spout-art/config.json | home card `spout` (1536x864); 10 shop icons: startSize, speed, magnet (Long Spray), vortex (Sprinkle Burst), mega (Mega Spout), eventHorizon (Bright Star), denseCore (Strong Spout), quantumHelpers (Spout Twins), gravityWell (Wide Spray), wormhole (Keep the Map) | src/assets/home, src/games/spout/art/icons |
| docs/spout-trophies-art/config.json | Spout Town Cup, bronze/silver/gold | as Snack Hole Cup (`spout-town-cup` in src/avatar/paintedArt.ts) |
| docs/quests-art/config.json | quest-spout-daily, quest-spout-total | as the other quest pictures |

Every picture WebP and under 400 KB. Until painted, the game shows the emoji icons and the drawn SVG card icon.
