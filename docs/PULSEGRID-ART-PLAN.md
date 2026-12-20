# Pulse Grid art plan (docs/PULSEGRID-PLAN.md)

The original draws everything in play in code (lanes, notes, effects), and that stays: Games Hub's bright skies and note shapes
(Star Shop) are drawn in code too. Paintings add only what the hub needs around it.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/pulsegrid-art/config.json` | a sunny music stage with four glowing lanes | `src/assets/home/pulsegrid*.webp` |
| Trophy | `docs/pulsegrid-trophies-art/config.json` | Golden Beat Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-pulsegrid-*`) | Daily Beat, Groove Week | `src/quests/art/` |

No music file: the game composes its songs in code. Painting: JamesGaming, `python3 scripts/game_art.py <config> paint <inbox>
--tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026). All painted
and filed on the evening of 20 Dec 2026. The bronze trophy is try 2, painted
without the words "Epic collectible-card illustration" in its style (try 1 had "EPIC" written on the drum).
