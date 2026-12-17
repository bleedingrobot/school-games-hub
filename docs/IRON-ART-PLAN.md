# Iron Thunder: art plan

*Written 2 Dec 2026 from section 13 of [IRON-PLAN.md](IRON-PLAN.md). Painted the same day on the gaming PC (ComfyUI, `scripts/game_art.py iron`).*

**Status: all 40 pictures painted and wired in 2 Dec 2026 (Stage 5, PR #1112). Prompts in [iron-art/config.json](iron-art/config.json), picks in [iron-art/picks.json](iron-art/picks.json).**

## The one rule

Cars, tracks, weapons in flight and effects stay **drawn in three.js**; the paintings set the mood around the race. Since 17 Dec 2026 the cars wear painted skins and door badges (see "Car skins" below). A painting that is missing falls back to what was drawn before (Chief falls back to his SVG in `Chief.tsx`).

## Look

Bold, loud industrial racing: rust, chrome and fire, sunset and floodlight colours, sparks and dust, painterly digital art, no text.

| Track | Colours |
|---|---|
| Scrapyard | rust orange, sunset, stacks of crushed cars |
| Steel Foundry | molten orange, black iron, sparks |
| Desert Canyon | red rock, dust, hard blue sky |
| Night Docks | navy night, floodlights, wet steel |

## The pictures (40)

Under `src/games/iron/art/paint/`, each 1600 px webp with an `-800` copy for phones, loaded by `src/games/iron/paintings.ts` (`import.meta.glob`, so no import lines).

| Group | How many | Style | Files | Used for |
|---|---|---|---|---|
| Home card | 1 | card | `src/assets/home/iron.webp` | the hub card (complex-maths) |
| Landing | 1 | scene | `landing/` | full-window Garage and menus |
| Podium | 1 | scene | `podium/` | results screen |
| Car + driver portraits | 9 | portrait | `cars/<car>` | the Garage portrait and car buttons |
| Track pictures | 4 | scene | `tracks/<track>` | the track picker |
| Loading screens | 4 | scene | `loading/<track>` | shown while a track's files load |
| Skies | 4 | sky | `skies/<track>` | the race's sky dome |
| Chief | 1 | cutout | `chief/` | the pit boss in the guided first go |
| Weapon icons | 10 | icon | `weapons/<weapon>` | the weapon slot in the race |
| Cups + Iron Crown | 5 | icon | `cups/<cup>` | the cup road and the podium trophy |

Checked by `src/games/art.test.ts` (every painting has its phone copy and is used).

## Car skins (17 Dec 2026)

James asked for the cars to look better by painting them. The cars stay three.js boxes (so the Garage, live races and the
physics are untouched); `src/games/iron/cars.ts` now wraps every part in a painted texture and puts a painted badge on each door.

- **Skins (7)**, `skins/<kind>.webp`, 512 px, seamless (`kind: texture`, `blend`): `sprint`, `muscle`, `heavy` (body paint by
  car class), `dark` (grille, chassis), `chrome`, `glass`, `tread` (tyres). Each is made light grey by
  `python3 -I scripts/iron-skins.py` after tidying, so the part's own colour tints it: the Garage's paint jobs and decals still
  recolour the car. One mesh per skin kind a car uses.
- **Door badges (9)**, `emblems/<car id>.webp`, 256 px cut-outs on white (`cut_by: white`), one round mascot badge per car,
  placed on both sides of the car's biggest painted box, over any Garage decal.
- A missing skin or badge leaves that part plain (the old look), so code and paintings can go live separately.

Painted 17 Dec 2026 NZ (sprint, dark, glass, tread, muscle repainted once; muscle is still near flat, which suits glossy paint). Paint (on JamesGaming, `C:\Users\Giant\Games Hub`, one try each first, then repaint weak ones):
`python scripts/game_art.py iron paint <out> skin-sprint skin-muscle skin-heavy skin-dark skin-chrome skin-glass skin-tread emblem-mudlark emblem-sandflea emblem-barebones emblem-inferno emblem-chromedome emblem-nighthawk emblem-bigstomp emblem-roadtitan emblem-hookjaw --tries 1`
then add the picks to `iron-art/picks.json`, `game_art.py iron tidy`, `python3 -I scripts/iron-skins.py`.
