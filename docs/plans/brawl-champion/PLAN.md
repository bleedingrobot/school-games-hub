# Bolt Brawlers: Champion mode (after rival 12)

*James, 18 Dec 2026 NZ: "Sort the small extras" (the Prompts board's "after rival 12" part). Built straight to live on the
recommended set, no vote page. Migration `20261218062108_brawl_champion.sql`.*

**Status:** built (rules, server, screens, migration, voice lines, What's new). The Champion Crown's painting is still to be made
from docs/brawl-champion-trophies-art/config.json (it shows the drawn stand-in until then). A Champion rematch is kept in the
fight's `brawl_runs.loadout` JSON (`"champion": true`), so the start and finish functions are unchanged.

## What pupils get

- **Champion mode** opens once Mega Bolt (rival 12) is beaten. Every rival gets a **Champion rematch**: the same robot with a
  gold trim, 1.3× damage, faster reactions, blocks more, and every rival uses a Super (no question for the rival). Champion
  rematches open **one a day** in ladder order (Rusty first), like new rivals (Double Turns Day gives two; Unlimited today
  opens freely as now).
- Supers and the Garage work exactly as now (maths unchanged: a full Super bar asks one ladder question).
- **Champion medals** per rival, kept apart from normal medals: bronze = win, silver = 2-0, gold = 2-0 with half power left.
  Gentle mode can win Champion rematches (bronze/silver only).
- **Bolts:** Champion wins pay 1.5× bolts; the daily rematch bolt cap still applies to repeats.
- The Ladder shows a **Champion** tab (or toggle) once open, with each rival's champion medal; next-step line points to the
  next Champion rematch.
- **Rival paints:** beating a rival's Champion rematch unlocks that rival's colour as a free paint job in the Garage
  ("Rusty Red", ...), so there is always something to collect.

## Achievements and trophy (James's standing rule: every expansion has them, with painted art)

| Name | For | Measure | Number | Tier |
|---|---|---|---|---|
| Champion Challenger | Win your first Champion rematch. | champion wins | 1 | 1 |
| Champion of the Yard | Win the 4 Rookie Yard Champion rematches. | champion yard | 4 | 2 |
| Champion of the City | Win the 4 Neon City Champion rematches. | champion city | 4 | 2 |
| Champion of the Tower | Win the 4 Sky Tower Champion rematches. | champion tower | 4 | 3 |
| Paint Collector | Unlock 6 rival paints. | rival paints | 6 | 2 |

**Trophy:** **Champion Crown** (win all 12 Champion rematches), trigger on `brawl_saves`, painted bronze/silver/gold.
