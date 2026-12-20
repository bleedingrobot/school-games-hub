---
name: season-timeline-plan
description: Season timeline for kids: Clan Quest home "season road" + site home "This season" strip, both LIVE 29 Oct 2026 (PR #92); shown once the season clock is on
metadata:
  type: project
  modified: 2026-10-29T08:22:25.570Z
---

James, 29 Oct 2026, asked for a timeline so kids know what's coming and how long they have. Both versions are LIVE (PR #92, published 6:11 pm NZ, 29 Oct 2026).

- Clan Quest home: `src/games/clans/SeasonRoad.tsx` (replaced SeasonLine), under the clan name. 4 painted medallions (Build 1-21, Get ready 22-28, Monster week 29-35 with the season monster's portrait, New season), tap a stop for a note. Logic: `seasonRoad()` and `beatenThisSeason()` in shared/clans/season.ts, built only from CONFIG.season.
- Site home: `src/components/SeasonStrip.tsx`, inside the "Complex maths games" group (James moved it there from under the hero). Shown to pupils and (from 30 Oct, PR #98) teachers, when Clan Quest is on for the class and the clock is on. Data: migration 20261029000700 adds `season` (clan_season) to my_moves_left(). Preview: preview/home `?day=N`.
- Medallion art: src/games/clans/art/timeline/ (try 2 of each, from docs/clans-art/timeline-tries/; prompts in scripts/clans-monster-art.py).
- Plan docs: docs/CLANS-SEASON-TIMELINE-PLAN.md; the older site plan, PR #91 (draft, from James's Mac), is superseded by what was built.
- Not built (possible next step): the "Coming up this week" row, holiday-pause wording, and teacher-added dates.

Related: [[clan-quest-season-goals]], [[ask-with-question-cards]].

- 25 Nov 2026: James had both season strips (Clan Quest + Dragon Maths) taken OFF the pupils home page (PR #875); SeasonStrip/DragonSeasonStrip components deleted. Season roads stay inside the games only. Do not put them back on the home page unless he asks.
