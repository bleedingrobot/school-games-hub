# Diamond Drop: Jeweller's Bench (expansion plan)

*James, 17 Dec 2026 NZ: "Do all these options". Built on [DIAMOND-RULES.md](DIAMOND-RULES.md). All maths from the pupil's ladder. (rec) = Claude's call.*

**Status (17 Dec 2026):** stages 1 to 4 built on branch `diamond-jeweller` (migration `20261217073317_diamond_jeweller.sql`), not merged yet. Art: drawn stand-ins; paint configs in [diamond-jeweller-art/](diamond-jeweller-art/config.json) (bench, Jewel Case, 16 pieces, trophy). Nugget wears the piece's own picture, small, so there is no separate wearing painting. "Top gem" for the crown is read as the three heavy gems (ruby, fire opal, star sapphire).

## The short version

- From now on, every gem a pupil brings up still pays its coins **and** drops one into their **Gem Pouch** (kept for good, counts per gem kind). Rare gems go in too.
- A **Jeweller's Bench** tile on the Diamond Drop menu (next to Shop) opens a bench with **16 pieces** to make, from a Quartz Ring up to the Heart Diamond Crown. Each piece costs gems from the pouch plus some coins.
- Making a piece has a **Polish!** step: 3 ladder questions. Each right answer adds a sparkle (0-3 ✨) to the piece. Wrong answers still make the piece, just less sparkly. Re-polish any time later for 10 coins to get more sparkles. Nobody loses a piece because of maths.
- Made pieces go in the **Jewel Case** (kept for good). The pupil can put one piece on **Nugget** (the mole guide) and it shows on the menu and in the level.
- Small perk (rec): wearing a 3-sparkle piece gives +5% coins on gems. Only one piece worn at a time.

## The 16 pieces (rec, simulator to tune costs)

| # | Piece | Gems | Coins |
|---|---|---|---|
| 1 | Quartz Ring | 5 quartz | 20 |
| 2 | Jade Bangle | 5 jade | 30 |
| 3 | Amethyst Earrings | 4 amethyst, 4 quartz | 40 |
| 4 | Topaz Brooch | 4 topaz | 60 |
| 5 | Emerald Pendant | 4 emerald, 4 jade | 80 |
| 6 | Sapphire Bracelet | 4 sapphire | 100 |
| 7 | Ruby Ring | 3 ruby, 3 amethyst | 140 |
| 8 | Fire Opal Hairpin | 3 fire opal | 180 |
| 9 | Star Sapphire Medal | 3 star sapphire, 3 topaz | 220 |
| 10 | Rainbow Necklace | 2 of each of the 9 gems | 300 |
| 11 | Pounamu Toki | 10 jade, 3 emerald | 200 |
| 12 | Monster Charm | 3 sapphire + 10 monsters in the Monster Book | 250 |
| 13 | Amber Fossil Locket | 3 fire opal + 1 whole skeleton | 250 |
| 14 | Meteorite Cufflinks | 3 star sapphire + 4 kinds in the Star Chart | 300 |
| 15 | Rare Gem Tiara | any 3 rare gems | 400 |
| 16 | Heart Diamond Crown | 1 Heart Diamond (catch on level 10), 3 of each top gem | 600 |

(Heart Diamond catches go in the pouch too.)

## Rewards (rec)

- Achievements: First Jewel, Five Jewels, Sparkle Master (any piece at 3 ✨), Royal Collection (all 16), Crowned (Heart Diamond Crown).
- **Jewel Case trophy**: bronze 4 pieces, silver 10, gold 16.

## Server and data

- Same `diamond` function. New actions `craft` (piece id) and `polish` (piece id, with the 3 answers marked on the server like Fit the bone), `wearJewel`.
- Save: `lifetime.pouch` (gem id -> count), `lifetime.jewels` (piece id -> { sparkles, date }), `jewelWorn`. Pouch starts at 0 for everyone (rec: no back-fill from old catches, as nothing was stored).
- Migration: `diamond_counts` measures, achievements (with `how`, `tier`), trophy. Row count in `progress_access.test.sql`.

## Art (painted on JamesGaming, one try per picture first)

- Bench background, 16 jewellery pieces, Jewel Case page, Nugget wearing (overlay sprite small), trophy.

## Stages

1. Rules: `jeweller.ts` (pouch, recipes, craft, polish, perk), tests.
2. Screens: Bench, Jewel Case, Polish pop-up (ladder questions), Nugget wearing.
3. Server + migration.
4. Hub fit + rules doc.
5. Art, then live.
