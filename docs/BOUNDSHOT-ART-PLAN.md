# Boundshot art plan (docs/BOUNDSHOT-PLAN.md)

The tanks, hills, skies and booms are drawn in code (`src/games/boundshot/draw.ts`), because the hills change with every shot. Paintings are only what the hub needs:

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/boundshot-art/config.json` (`home-boundshot`) | two cartoon tanks lobbing balls over a hill | `src/assets/home/boundshot*.webp` |
| Quests | `docs/boundshot-quests-art/config.json` | Boom Day, Boom Week | `src/quests/art/` |
| Trophy | `docs/boundshot-trophies-art/config.json` | Golden Boom Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/boundshot-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).

Painted 22 Dec 2026, one try each, with small touch-ups by hand: the silver and bronze trophies are the gold one recoloured (so the three match), a brown blob is painted out of the home card and a flag-like mark out of Boom Day. Running `tidy` again would undo these.
