---
name: gem-keep-world2
description: Gem Keep World 2 "Underdeep" expansion (17 Dec 2026 NZ): votes, stages W.1-W.9, PRs, art waiting on the PC
---

James, 17 Dec 2026 NZ: "plan an expansion for gem keeper" (Gem Keep, id `gem-keep`, code src/games/gem-keep + shared/gem-keep). Vote page https://claude.ai/artifact/SRbHh871G5PgpfFAVo4177 (votes in its db, collection `votes`).

James's votes 1:35pm NZ: YES unlock thief map2 levels tunnels dark rocks lava purple prism grade7 (no extra questions) gemnames gembook amp bats slimes shells mole thiefboss endless heroic ladder chest tale2 keeps music achieve deepcrown heartgem prismtrophy endlesstrophy. NO orange trap well diggers healers bossrush daily forge pip quests board. ALSO whole game: no questions for making/combining gems, ALL questions from the maths ladder.

Plan: docs/plans/gem-keep-world2/PLAN.md (Status line = truth). Branch claude/project-thread-lqpqln.
- W.1 LIVE (#1343): no crafting questions, ladder always on, Lucky chest.
- W.2-W.4 LIVE (#1344): purple, Prism, grades 6-7, Amplifier, new enemies, Rockjaw + Gem Thief, caves, levels 11-20.
- W.5 LIVE (#1345): World 2 opens on level 10's Level Key, map world switch, Gem Thief story, Tale 11-20, Gem Crown World 1 only. Narrator clips made in-container with Kokoro (~/kokoro venv; voiceLines test needs clips for every story page).
- W.6-W.8 LIVE (#1346, main green 17 Dec): Gem Book, Keep looks, Heroic, Endless Depths (shared/gem-keep/modes.ts, table gem_keep_extras, record_gem_keep_extra, my_gem_keep_extras), 10 achievements via gem_keep_counts in hub_games, trophies gk-deep-crown/heart-gem/prisms/endless(steps).
- W.9: 54 paintings LIVE (#1361, 17 Dec ~6pm NZ; configs in docs/gem-keep-world2-art hold the fixed prompts). Boards 11-20 (scripts/gem-keep-board-base.py on JamesGaming (James's gaming PC), img2img 0.74) + cave music game-gem-keep-deep LIVE (#1363). World 2 ALL DONE 17 Dec. RC only takes James's go-ahead typed in the thread itself.
- Old gk-* achievements count stars/keys over both worlds (shared function, not changed).
