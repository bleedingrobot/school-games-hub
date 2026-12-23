# Dungeon Scoundrel art plan (docs/SCOUNDREL-PLAN.md)

None of the original game's pictures are used. Everything is our own, painted on JamesGaming, one try each, in this order:

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/scoundrel-art/config.json` (`home-scoundrel`) | a fox tiptoeing away from a sleeping dragon with a sack of gold | `src/assets/home/scoundrel*.webp` |
| Trophy | `docs/scoundrel-trophies-art/config.json` | Scoundrel's Crown Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/scoundrel-quests-art/config.json` | the two class quests | `src/quests/art/` |
| The rest | `docs/scoundrel-art/config.json` | 6 heroes, 6 bosses, 33 cards, 6 dungeons, 4 doors | `src/games/scoundrel/art/` (without one, its emoji or colours) |

Funny animals and toy-like things only: no blood, no people, nothing scary. Charms stay emoji.

Painting: `python3 scripts/game_art.py docs/scoundrel-art/config.json paint <inbox> --tries 1`, then `tidy`; repaint only weak ones.
Music: one ACE-Step tune, `src/games/classlive/music/game-scoundrel.mp3`: sneaky, bouncy, pizzicato strings and bassoon, no voice.
