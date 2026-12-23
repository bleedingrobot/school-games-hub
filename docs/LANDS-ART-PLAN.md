# Five Lands art plan (docs/LANDS-PLAN.md)

All our own paintings: nothing from Magic: The Gathering, and none of Monks and Mages' photographs. Without a picture, a card shows its land's colour and emoji and a wizard shows their animal emoji, so nothing breaks.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card, 5 lands, 62 cards, 25 wizards | `docs/lands-art/config.json` | `home-lands`, `land-*` (land cards, chart and table), `card-*`, `wizard-*` | `src/assets/home/`, `src/games/lands/art/{lands,cards,wizards}/` |
| Trophy | `docs/lands-trophies-art/config.json` | Golden Wizard Hat in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/lands-quests-art/config.json` | Wizard Day, Wizard Week | `src/quests/art/` |

Animals and magic only: no weapons, nothing scary. Painting: JamesGaming, `python scripts/game_art.py lands paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones.
