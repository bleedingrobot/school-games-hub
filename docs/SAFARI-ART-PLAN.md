# Snap Safari art plan (docs/SAFARI-PLAN.md)

The original draws its six animals in code and synthesises every sound, and that stays: it is the look. Paintings add the
six New Zealand animals and what the hub needs around the game.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/safari-art/config.json` (`home-safari`) | a jigsaw giraffe coming alive and stepping off the board | `src/assets/home/safari*.webp` |
| New Zealand animals | `docs/safari-art/config.json` (`cut`, 640 px) | kiwi, kea, tūī, tuatara, kororā, Hector's dolphin, side view facing right, cut out of white | `public/safari/animals/<id>.webp` |
| Trophy | `docs/safari-trophies-art/config.json` | Golden Paw Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-safari-*`) | Safari Day, Safari Week | `src/quests/art/` |

The animals must face right (they leave to the right). Until painted, `public/safari/animals/` holds plain drawn stand-ins.
No music file: the original has none. Painting: JamesGaming, `python3 scripts/game_art.py <config> paint <inbox> --tries 1`,
then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026). Then take `safari` out of `NOT_PAINTED_YET` in
`src/games/art.test.ts`.
