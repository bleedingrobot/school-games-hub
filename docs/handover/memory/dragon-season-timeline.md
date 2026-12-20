---
name: dragon-season-timeline
description: Dragon Maths season road (village + home page strip), LIVE 29 Oct 2026 (PR #96); stops Forest/Masters/Dragon week/New season; plan docs/DRAGON-SEASON-TIMELINE-PLAN.md
metadata:
  type: project
---

LIVE 29 Oct 2026 via PR #96 (migration applied by the deploy run). James asked 29 Oct 2026 for a Dragon Maths season timeline like Clan Quest's ([[season-timeline-plan]]). He said he doesn't need to approve images: work straight through to live.

- Stops are a pace guide (the dragon opens whenever a hero is ready): Forest 1-14, Masters 15-28, Dragon week 29-35, New season. Plus the pupil's own line ("You are level 7: 5 more masters to the dragon.").
- Game: src/games/lord/SeasonRoad.tsx at the top of the village panel; hidden in the trial unless given a date (preview/lord ?day=N).
- Home: src/components/DragonSeasonStrip.tsx; side by side with Clan Quest's strip on wide screens.
- Data: migration 20261030000100 adds lordSeason {start,on} + hero level/exp to my_moves_left(). Works before and after the held school-season migration 20261028000400.
- Pictures cut from existing paintings (scripts/lord-timeline-art.py); painted ComfyUI medallions are an optional later step.

- 25 Nov 2026: James had both season strips (Clan Quest + Dragon Maths) taken OFF the pupils home page (PR #875); SeasonStrip/DragonSeasonStrip components deleted. Season roads stay inside the games only. Do not put them back on the home page unless he asks.
