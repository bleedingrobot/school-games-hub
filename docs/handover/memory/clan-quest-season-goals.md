---
name: clan-quest-season-goals
description: Clan Quest end of season goals (full village + a monster in the last week): part 1 live (PR #84), part 2 monster live (PR #88), giant art live (PR #89)
metadata:
  type: project
  modified: 2026-10-28T22:31:25.730Z
---

James asked on 28 Oct 2026 for two end-of-season goals in Clan Quest, like Dragon Maths' dragon: a fully upgraded village (39 levels) and a huge monster that attacks the village and the 4 members in the last week.
- Plan: docs/CLANS-SEASON-GOALS-PLAN.md (merged to main, PR #80); copy in project files clans/season-goals-plan.md.
- Clan Quest had no season clock (only the teacher's fame-season button), so a clock comes first.
- James's answers (28 Oct): 5-week seasons on Dragon Maths' school date; full reset each season (members to level 1, village 0, gold 200; trophies, achievements, Hall kept); monster once a day in the last week, 10% weaker per loss; classmate raids off in the last 2 weeks (days 22-35); a new monster each season (giant, golem, troll in turn).
- Part 1 fully live 28 Oct 2026 (PRs #84, #85, #86; migration 20261029000500 fixes a repeat village reward each season). Built: PR #84, migration 20261029000400 (paste file clans/season-goals-migration.sql). Buildings now 50 x level (James). Clock switch = app_settings.clans_clock_from on the school default row (null = off); James chose (29 Oct) Mon 2 Nov, then on 30 Oct NZ asked to start now: clans_clock_from = 2026-10-30 for school 1 (clock on from season 1 day 13; no reset, saves stay season 1). Season 1 (from 18 Oct) monster week 15-21 Nov is a test run; first reset 22 Nov; season 2's monster week 20-26 Dec is in the holidays. Part 2 (the monster) LIVE 29 Oct 2026 via PR #88, migration 20261029000600 (Giant Slayer, clan_monster_try trigger), hidden until the clock is on; teachers can practise it on the test page. Giant art LIVE 29 Oct 2026 (PR #89): src/games/clans/art/season-monsters/{giant,siege-giant,siege-giant-800}.webp, painted by scripts/clans-monster-art.py on James's PC; golem + troll art still needed (same file names by kind, emoji placeholder until then); brief with descriptions in project files clans/monster-art-brief.md. Part 2 details (supplies shop included in its first build; harder: strong clan ~40% win per try; optional race/class re-pick each new season, James 28 Oct); its art waits for JamesGaming (James's gaming PC) (use placeholders).

Related: [[clan-quest-my-village]]
