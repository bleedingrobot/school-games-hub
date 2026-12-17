# Harvest Hollow: art and music plan

The farm's buildings, crops and animals are 3D (CC0 models from Harvest Hollow, `src/games/hollow/models/`). The ground is painted
(James, 18 Dec 2026 NZ: "can we paint harvest hollow as well"): `tile-grass`, `tile-path`, `tile-soil` (seamless tiles) and `horizon`
(a countryside panorama on a ring round the farm) in [hollow-art/config.json](hollow-art/config.json) -> `src/games/hollow/art/paint/`,
drawn by `src/games/hollow/ground.ts` (plain colours until each file exists). The townsfolk
portraits, sounds and music come from Harvest Hollow too (MIT / CC0, credits in `src/games/hollow/art/CREDITS.md`).
Painted for Games Hub on JamesGaming (ComfyUI, Remote Control), **one try per picture first, then repaint only weak ones**:

- **Home card:** [hollow-art/config.json](hollow-art/config.json) `home-hollow` -> `src/assets/home/hollow.webp` + `-small`.
  Until painted, the card is a screenshot of the 3D farm.
- **Quest pictures:** `quest-hollow-daily`, `quest-hollow-total` in [quests-art/config.json](quests-art/config.json)
  -> `src/quests/art/`.
- **Trophy:** [hollow-trophies-art/config.json](hollow-trophies-art/config.json) `harvest-hollow-{bronze,silver,gold}`
  -> `src/avatar/art/trophies/` (TROPHY_ART `hollow-farm` -> `harvest-hollow`).
- **Music:** `src/games/classlive/music/game-hollow.mp3` ("Champ de tournesol", Komiku, CC0).

How: `python3 scripts/game_art.py <config> paint OUT --tries 1`, pick, then the config's install step writes the webp files.
