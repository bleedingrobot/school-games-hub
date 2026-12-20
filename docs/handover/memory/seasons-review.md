---
name: seasons-review
description: Seasons review 13 Nov 2026 NZ: four season clocks today, proposed 3-group model (Season/Year/Keeps), plan page 1qGwNQsBXSapLbV53mPuyX; nothing built, waiting on James
metadata:
  type: project
  modified: 2026-11-12T18:01:25.929Z
---

James asked 13 Nov 2026 NZ (thread "Review how seasons work across games") for a review of seasons because per-game seasons felt unmanageable and resets were unclear. Review only; don't build until he agrees.

Findings (from code + live DB 13 Nov):
- Four clocks: hub trophy season (schools.hub_season_start 2026-10-18, 35 days, Admin overview panel); Dragon Maths per-class lord_season_start (school-date migration 20261028000400 still ON HOLD); Clan Quest reads default-row lord date + clans_clock_from (2026-10-30, no UI); yearly manual "New Season" (teacher_new_season, Admin End of year step 4) plus old Clan Quest fame button.
- All 5-week clocks start 18 Oct now, so line up: S1 ends 21 Nov, S2 22 Nov-26 Dec, S3 27 Dec-30 Jan (summer holidays).
- "Season" is used for both the 5 weeks and the yearly wipe (Sky Dash board, Diamond restart text, Isles/Trader/Diamond "season" = year).
- Only Clan Quest + Dragon Maths reset every 5 weeks. Yearly big wipes: Isles, Trader, Diamond, Archery, Kingdom, Gem Keep (incl. times-tables facts), bests games. Garden games never reset.

Proposal on plan page https://claude.ai/artifact/1qGwNQsBXSapLbV53mPuyX (db collection `feedback`, doc per section id: model, w1-w8, g-<game>, other): every game in one group Season/Year/Keeps; one school clock (hub season); rename yearly wipe "New school year"; holiday pause from term dates; one per-game stays/goes line feeding help, teacher calendar, guide; one pupil strip + warning + welcome; new games Keeps/Year by default; achievements always kept.
