# Paper Plane art plan (docs/PLANE-PLAN.md)

The original draws the room, the town, the sky and the plane in code in its pencil-sketch look, and that stays: it is the
game. Paintings add only what the hub needs around it.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/plane-art/config.json` | an orange paper plane gliding out of an open window over a sketched town | `src/assets/home/plane*.webp` |
| Trophy | `docs/plane-trophies-art/config.json` | Golden Wings Trophy (a paper plane on a stand) in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-plane-*`) | Flying Day, Flying Week | `src/quests/art/` |

No music file: the original has only small synthesised sounds. Painting: JamesGaming, `python3 scripts/game_art.py <config>
paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026). Then take `plane` out of
`NOT_PAINTED_YET` in `src/games/art.test.ts`.

**Status (21 Dec 2026 NZ):** painted on the gaming PC: home card (try 1), Golden Wings Trophy bronze, silver and gold (try 1 each), quest-plane-total (try 2: the try 1 notebook had maths symbols on its pages) and quest-plane-daily (try 3: tries 1 and 2 painted numbers on two alarm clocks; the prompt now asks for one clock with a blank face).
