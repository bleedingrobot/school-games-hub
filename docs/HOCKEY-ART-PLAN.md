# Atelier Air Hockey art plan (docs/HOCKEY-PLAN.md)

The original draws all ten tables, the rooms, scoreboards, mallets and puck in code and synthesises every sound and its
music, and that stays: it is the look. Paintings add only what the hub needs around it.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/hockey-art/config.json` | an air hockey table in a cosy games room | `src/assets/home/hockey*.webp` |
| Trophy | `docs/hockey-trophies-art/config.json` | Golden Puck Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-hockey-*`) | Hockey Day, Hockey Week | `src/quests/art/` |

No music file: the original makes its own music and room sounds in code. Painting: JamesGaming, `python3
scripts/game_art.py <config> paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec
2026). Then take `hockey` out of `NOT_PAINTED_YET` in `src/games/art.test.ts`.

**Status (20 Dec 2026 NZ):** all painted on JamesGaming: the home card, the trophy in bronze, silver and gold, and both quest
pictures. Prompt lessons: "mallet" paints a hammer with a long handle (say a flat disc with a short knob on top), and
"heroic" with "stands on its own" paints a person on the trophy.
