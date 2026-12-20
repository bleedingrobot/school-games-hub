# Musical Match Saga art plan (docs/MATCH-PLAN.md)

The original shows system emoji on coloured tiles, so the board looks different on every device. Painted pieces replace
them; the emoji stay in the tiles' text (the game's logic reads it) but are hidden once the pictures load.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/match-art/config.json` | instruments on a concert stage | `src/assets/home/match*.webp` |
| Board | `docs/match-tiles-art/config.json` | six instrument cut-outs, the stage behind the board | `public/match/art/` |
| Trophy | `docs/match-trophies-art/config.json` | Golden Treble Clef in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-match-*`) | Music Day, Music Week | `src/quests/art/` |

No music: the original has none. Painting: JamesGaming, `python3 scripts/game_art.py <config> paint <inbox> --tries 1`, then
`tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).

**Status (21 Dec 2026 NZ):** painted on JamesGaming, one try each; repainted once: violin and trumpet tiles (backgrounds), home card (a broken instrument), Music Week quest. Trumpet and piano cut-outs re-cut by hand to clear white gaps: `tidy --force` on match-tiles would undo that.
