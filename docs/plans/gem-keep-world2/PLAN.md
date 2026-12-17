# Gem Keep World 2: the Underdeep

**Status:** W.1 LIVE (PR #1343). W.2-W.4 LIVE (PR #1344): engine, enemies, cave pieces, levels 11-20. W.5 LIVE (PR #1345): World 2 in the campaign, map switch, Gem Thief story, Tale part 2, Gem Crown World 1 only. W.6-W.8 LIVE (PR #1346): (Gem Book, Keep looks, Endless Depths, Heroic; `shared/gem-keep/modes.ts`, table `gem_keep_extras`, save items book/look/endless/heroic, no points for Heroic or Endless goes, their answers still count on the ladder; 10 achievements via `gem_keep_counts` in hub_games, trophies gk-deep-crown, gk-heart-gem, gk-prisms, gk-endless steps 10/20/30). Trophy and Keep look paintings come in W.9 (stand-ins: emoji looks, default trophy art). W.9: 54 paintings LIVE (story pages, World 2 map, sprites, Keep looks, trophies; painted 17 Dec, 29 repainted). Still to do: level 11-20 boards (need the dragon-art-inbox board tools on the Mac) and the `game-gem-keep-deep` cave music (ACE-Step not set up on JamesGaming). Toughness tuned with `autoplay` (sensible bot, 80% right, grade 5 only): bot keeps 34-100 health.

James voted on 42 ideas on 17 Dec 2026 NZ (vote page https://claude.ai/artifact/SRbHh871G5PgpfFAVo4177, votes in its db). He also asked, for the whole game: **no questions for making or combining gems**, and **every question from the maths ladder**, in both worlds.

## Yes list (what gets built)

Unlock after level 10, the Gem Thief steals the Heart Gem, underground map, levels 11 to 20, tunnels and bridges, dark caves, rubble to clear, lava vents, purple lightning gem, Rainbow Prism gem, grades 6 and 7 (no extra questions), gem names, Gem Book, Amplifier tower, bats, splitting slimes, shell beetles, boss Rockjaw the Mole King, boss the Gem Thief, Endless Depths, Heroic levels, World 2 (and World 1) questions from the ladder, Lucky chest, Keeper's Tale part 2, Keep looks, cave music, 10 achievements, trophies Deep Crown, Heart Gem, Prism Collection, Endless Keeper (bronze, silver, gold).

**No:** orange gem, gem traps, mana mine, diggers, healers, Boss Rush, Daily Dig, Forge challenge, Pip, new class quests, Endless board.

## Stages (one PR each, branch `claude/project-thread-lqpqln`)

| Stage | What | Notes |
|---|---|---|
| W.1 | No question to forge or combine a gem; every question from the ladder (a class with auto off still gets the pupil's ladder place; a teacher or own focus still picks skills, as in every game); per-level times tables gone from the map; Lucky chest (all 3 Mana Well questions right drops a free grade 1 or 2 gem). | `GemKeepCampaign` `currentFocus` forces `ladder.on`. Engine `wellRoundRight`, `luckyChest`, `MATHS.chest`. |
| W.2 | Purple gem (shot jumps to 2 more enemies, +1 jump at grades 3, 5, 7), Rainbow Prism (a gem holding red, blue, green and yellow: every effect at full strength), grades 6 and 7 in World 2 (Epic, Legendary), fun gem names for every mix, Amplifier tower (no gem slot; towers next to it hit 15% harder). | Purple and the Amplifier open everywhere once World 2 opens (level 10's Level Key passed). |
| W.3 | Bats (fly a straight line to the Keep), splitting slimes (slime → 2 slimelings), shell beetles (half damage until poison or a big hit cracks the shell), bosses Rockjaw (digs under at half way and pops up further on) and the Gem Thief (smoke bombs stop nearby towers for 2 s; reaching the Keep steals a bag gem). | Engine + drawing stand-ins. |
| W.4 | Cave board pieces: tunnels (enemies can't be shot inside), bridges, dark levels (enemies are only seen inside a tower's light; yellow gems light further), rubble (one question clears it, wrong leaves it), lava vents (puff every 4 s, hurting enemies next to them). Levels 11 to 20 as JSON. | Server checks (`shared/gem-keep/save.ts`) accept the new levels; balanced with `autoplay.ts`. |
| W.5 | World 2 opens when level 10's Level Key is passed (the campaign just goes on: one new level a day as now), the Gem Thief story, the underground map (World 1 / World 2 switch), Keeper's Tale part 2 (10 Tale challenges and pages), cave music slot. | Gem Crown counts World 1 levels only (migration 20261217135855). The old gk-* achievements use the shared counts function (never re-created), so their star/key counts include World 2; harmless (keys are in order). World 2 map is the list with cave colours until its painting (W.9). |
| W.6 | Gem Book (every colour mix at every grade, saved to the account) and Keep looks (castle, treehouse, lighthouse, crystal tower, mushroom house at 20, 40, 60, 80 stars). | New table(s) + `gem-keep` function items. |
| W.7 | Endless Depths (opens after level 12, best wave saved) and Heroic levels (after 3 stars: tougher, less mana, a 4th purple star). | Server plausibility checks for both. |
| W.8 | 10 achievements (Cave Opener, Lightning Hands, Rainbow Maker, Legendary, Mole Bopper, Thief Catcher, Deep Keys, Gem Collector, Endless 20, Heroic Hero) and trophies Deep Crown, Heart Gem, Prism Collection, Endless Keeper bronze/silver/gold. What's new line. | Achievements through `award_achievements`; trophies through `award_trophy`. |
| W.9 | Art list (`docs/plans/gem-keep-world2/ART.md`, one try per picture) and cave music, painted on JamesGaming when James says the PC is free. | Stand-ins until then. |

## Maths rules (unchanged unless above)

Right answers give, wrong answers never take. Mana Well 3, Wave Gate 3 before a boss, Keep Shield 5, Level Key 5 (class pass mark out of 10, halved). Rubble is the only new question, and only one each.
