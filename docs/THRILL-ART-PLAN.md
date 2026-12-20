# Thrill Park art plan

The park itself is OpenCoaster's own sprite art (vendor/opencoaster, shrunk to 1x and WebP by build.sh). Painted on JamesGaming via
Remote Control, one try per picture, repaint only weak ones. **Not painted yet** (James, 20 Dec 2026: painting waits until he says
go); the game uses stand-ins (Kiri is an SVG, the home card and trophy use the default pictures).

| Config | Pictures | Goes to |
| --- | --- | --- |
| docs/thrill-art/config.json | `guide-kiri` (Kiri the kea, cut-out), `home-thrill` (home card) | src/games/thrill/art/paint/guide/kiri.webp, src/assets/home/thrill.webp |
| docs/thrill-trophies-art/config.json | `thrill-trophy-bronze/silver/gold` (Golden Coaster Trophy) (`--style epic`) | src/avatar/art/trophies/ |
| docs/quests-art/config.json | `quest-thrill-daily`, `quest-thrill-total` | src/quests/art/ |

After painting: KiriFace in ThrillGame.tsx should show `artUrl('guide/kiri')` when it exists (as Tiny Town shows Pip).
