# Menagerie art plan

The 3D animals are the original game's own Blender models (Fidget Robot, MIT), and the scene is drawn in code, so only the hub pictures need painting. Until they are painted the home card is the drawn SVG icon and the trophy and quests show their emoji.

To paint (JamesGaming, ComfyUI, one try each, then repaint weak ones; check with James first on a school day):

| Config | Pictures | Goes to |
|---|---|---|
| docs/menagerie-art/config.json | home card `menagerie` (1536x864) | src/assets/home |
| docs/menagerie-trophies-art/config.json | Menagerie Cup, bronze/silver/gold | as Snack Hole Cup (`menagerie-cup` in src/avatar/paintedArt.ts) |
| docs/quests-art/config.json | quest-menagerie-daily, quest-menagerie-total | as the other quest pictures |

Every picture WebP and under 400 KB. After the home card lands, take `menagerie` out of `NOT_PAINTED_YET` in src/games/art.test.ts.
