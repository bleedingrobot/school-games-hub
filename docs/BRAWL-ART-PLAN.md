# Bolt Brawlers: art and music plan

Painted on James's gaming PC in the evening. Until then every screen draws its own stand-in (`src/games/brawl/sprites.ts`,
`renderer.ts`: chunky cartoon toy robots, neon arena backdrops per league), and each painting replaces its drawing as soon as the
file exists (`src/games/brawl/art.ts` lists the expected names). Nothing to wait on: the game is playable without any of it.

- **List and prompts:** [brawl-art/config.json](brawl-art/config.json), 23 pictures: the home card, 3 league arena backdrops
  (Rookie Yard, Neon City, Sky Tower), the ladder, Garage and results backdrops, 12 rival portraits, the player's robot, Sprocket
  Sue and 2 trophies (Bolt Brawlers Belt, Golden Gloves).
- **Style:** bright cartoon video-game art for children, chunky toy robots, neon pink / purple / cyan lights, friendly (never
  scary: no blood, no people, nothing from another game). No text in any picture; signs in the city are blank glowing shapes.
- **How:** `python3 scripts/game_art.py brawl paint OUT --tries 1` through ComfyUI on JamesGaming (Remote Control), **one try per
  picture first, then repaint only the weak ones**. Fetch the files into the repo yourself. Every picture under 400 KB (.webp).
  Then take `brawl` out of `NOT_PAINTED_YET` in `src/games/art.test.ts` once the home card is in.
- **Arenas** are drawn 16:9 and shown edge to edge (`cover`); keep the middle third calm so the robots read clearly, and leave the
  bottom fifth as floor.
- **Rival portraits** face left (toward the player) on white, cut out with rembg: each keeps its colour and shape from
  `shared/brawl/rivals.ts` (`look`), so a painted rival still matches the one in the fight.
- **Trophies** are `icon` pictures (`style: "epic"`) like Falcon's: when tidied, move them to `src/avatar/art/trophies/` (and add the
  bronze / silver / gold tints the same way `docs/falcon-trophies-art/config.json` does).
- **Music:** one ACE-Step track, `game-brawl.mp3` in `src/games/classlive/music/` (an upbeat neon-arcade fight tune with a driving
  beat, loops cleanly), checked for dropouts with `silencedetect`. `GameMusic id="brawl"` and the 🎵 button pick it up by name.
- **Voice:** Bella clips from `src/games/brawl/voiceLines.ts` with `python3 -I scripts/voice-clips.py brawl`, then switch
  `voiceLines.test.ts` to `voiceLinesSuite`.

## Painted fighters (18 Dec 2026)

James found stitched painted parts (head, body, glove, boot) strange, so they were removed. Each fighter is now its one whole painting (hero/robot, rivals/<n>), moved as a whole by `drawWhole` in src/games/brawl/sprites.ts: lunge and lean for punches, lean back for kicks, squash to duck, stretch to jump, a shield to block, a wobble when hit, a tip-over with dizzy stars for a power-down, plus swooshes and hit bursts. The hero painting's orange is recoloured to the pupil's paint. The drawn robot shows until the painting loads.
