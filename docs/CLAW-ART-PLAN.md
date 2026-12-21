# Claw Machine art plan

The claw, cabinet and toys are 3D and made in code. Painted: the home card, six album toy pictures, the trophy and two quest pictures. Until painted the home card is the SVG icon, album toys show emoji, and the trophy and quests show their emoji.

To paint (JamesGaming, ComfyUI, one try each, then repaint weak ones; check with James first on a school day):

| Config | Pictures | Goes to |
|---|---|---|
| docs/claw-art/config.json | home card `claw` (1536x864), toy-kiwi/sheep/penguin/pukeko/kea/kakapo, plus 34 stage 3 toys (toy-<key> for every toy in shared/claw/config.ts) | src/assets/home, src/games/claw/art |
| docs/claw-trophies-art/config.json | Golden Claw and Legend Hunter, bronze/silver/gold | src/avatar/art/trophies (`claw-golden-claw`, `claw-legend-hunter` in src/avatar/paintedArt.ts) |
| docs/quests-art/config.json | quest-claw-daily, quest-claw-total | as the other quest pictures |

Every picture WebP and under 400 KB. After the home card lands, take `claw` out of `NOT_PAINTED_YET` in src/games/art.test.ts.
