# Falcon Flight: art and music plan

Painted on James's gaming PC in the evening (James, 17 Dec 2026: "save painting for tonight"). Until then every screen draws
its own stand-in (`src/games/falcon/renderer.ts`, `sprites.ts`), and each painting replaces its drawing as soon as the file
exists (`src/games/falcon/art.ts` lists the expected names). Nothing to wait on: the game is playable without any of it.

- **List and prompts:** [falcon-art/config.json](falcon-art/config.json), 25 pictures: 3 tall seamless ground strips (one
  per sector), 3 screen backgrounds (map, Hangar, results), 18 cut-out sprites (plane, wingmate, 9 Swarm robots, 3 bosses,
  crate, star, Kea) and the home card.
- **Style:** bright storybook, top-down from high above, sunny, friendly purple robots (never scary), the house home card
  look. No text, no people, nothing from any other game.
- **How:** `python3 scripts/game_art.py falcon paint OUT --tries 1` through ComfyUI on JamesGaming (Remote Control), **one try per
  picture first, then repaint only the weak ones** (James, 14 Dec 2026). Fetch the files yourself into the repo (memory note
  `art-fetching`). Every picture under 400 KB (.webp). Then take `falcon` out of `NOT_PAINTED_YET` in `src/games/art.test.ts`.
- **Ground strips** must tile top to bottom: check the seam by stacking two copies before keeping one.
- **Music:** two ACE-Step tracks, `game-falcon.mp3` (bright adventurous flying tune) and `game-falcon-boss.mp3` (bigger,
  drums), checked for dropouts with `silencedetect` (memory note `game-music-quality`).
- **Trophies:** Falcon Flight Trophy (a golden falcon plane on a stand) and Golden Falcon (a gold medal with wings), painted
  like the other trophies.
- **Voice:** Bella clips from `src/games/falcon/voiceLines.ts` with `python3 -I scripts/voice-clips.py falcon`, then switch
  `voiceLines.test.ts` to `voiceLinesSuite`.
