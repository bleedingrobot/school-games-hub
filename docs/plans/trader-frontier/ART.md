# Star Trader frontier + alien invasion: painting plan

Everything from stages A.1-A.9 and B.1-B.6 (see PLAN.md) runs on emoji and drawn stand-ins until these paintings are in.
The list is `docs/stories-art/trader-frontier.json`: **187 pictures** (`art_dir` is `src`, each picture names its full folder).

| Group | Pictures | Folder |
| --- | --- | --- |
| Invasion (signal 0-4, arrival, aliens, hive, crystal, raid, Queen 0-3, endings, Rift planets 0-7, codex 8) | 34 | `games/trader/art/paint/invasion` |
| Relics | 24 | `.../paint/relics` |
| Crew | 20 | `.../paint/crew` |
| Ranks | 10 | `.../paint/ranks` |
| Pets | 8 | `.../paint/pets` |
| Events | 6 | `.../paint/events` |
| Ships (side) + top-down (hold) for Dragonfly, Stag Beetle, Moth, Queen Ant, Glim Skimmer | 5 + 5 | `.../paint/ships`, `.../paint/top` |
| Wanted posters, Cutlass flight, bosses, specials (tractor, cloak) | 3 + 3 + 2 + 2 | `.../paint/...` |
| Forge: buttons 14, planets pizza/hive 0-3, moons 8 and 9, Sunglasses sun, party-hat ring | 26 | `games/trader/forge/art/paint/...` |
| Trophies (13 trophies x bronze, silver, gold) | 39 | `avatar/art/trophies` |

## Tonight on JamesGaming (Remote Control, folder `C:\Users\Giant\Games Hub`)

1. Pull `main`, start ComfyUI, then **one try each** (James, 14 Dec 2026):
   `python3 scripts/game_art.py docs/stories-art/trader-frontier.json paint ~/stories-art-inbox/trader-frontier --tries 1`
2. Look at every try; repaint only the weak ones (`<names> --force`). Record picks in `docs/stories-art/trader-frontier-picks.json`.
3. `tidy` into `src/`, fetched by the thread itself (never ask James to move files).
4. Code still to wire once the files exist:
   - `src/games/trader/art/ships.ts` `PAINTED`: engines, gun and length for the 5 new ships (measure on the paintings), and the hold layouts in `holdLayout.ts` (stand-ins now).
   - `src/avatar/paintedArt.ts` `TROPHY_ART`: trader-fleet-admiral: fleet-admiral, trader-admiral-stars: admiral-of-the-stars, trader-pet-collector: pet-collector, trader-armada-breaker: armada-breaker, trader-queen-cutlass: queen-cutlass, trader-kraken-tamer: kraken-tamer, trader-relic-hunter: relic-hunter, trader-star-santa: star-santa, trader-first-contact: first-contact, trader-liberator: liberator, trader-xenologist: xenologist, trader-alien-ace: alien-ace, trader-galaxy-guardian: defender-of-the-galaxy.
   - Party-hat ring strip: resize to the other ring strips' height (64 px).
   - Ship `-card` copies: `shipArt` falls back to the full picture, so optional.
5. `npx vitest run src/games/art.test.ts scripts/picture-sizes.test.ts`, then PR, merge, check "Test and publish".
