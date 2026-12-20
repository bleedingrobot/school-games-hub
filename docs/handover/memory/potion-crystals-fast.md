---
name: potion-crystals-fast
description: Potion Shop 6 Dec 2026 NZ: moonstone price balance, Fast fingers bubble, Crystals, phone fixes; James's own shop
---

- James's own Potion Shop is a teacher save (potion_shops joined to profiles, role teacher). 6 Dec: 12 shops, every spell maxed, 49k stones spent. His Gmail is NOT his school login.
- Moonstone prices: doubled twice on 6 Dec (#1232, #1234), then James: "afford everything by shop level 20" -> ALL moonstone things repriced (PR #1245, LIVE): old p -> 15*(p/15)^1.481, total ~5.0M <= fewest stones at shop 20 (10*2^19 = 5.24M, each new shop at least doubles). `node scripts/potion-stones.mjs` prints items affordable per shop. Tests read spell prices from config.
- Fast fingers bubble (PR #1233, LIVE): special kind `fast` (1 in 30), 30 s; ordinary bubbles 1 tap (counted in the browser), special/rare 5 taps; end question pays 1 s full-speed coins per bubble (server cap 120) + caught rares (`catchAt` -> rareQueue).
- Crystals (PRs #1235, #1240 names, LIVE): from shops >= 10, 100/200/300/400/500 of a kind unlock Crystal, Sapphire, Emerald, Ruby, Diamond (coins, 10,000x price at the count), kind x2^n, KEPT through new shops (`shop.crystals`). potion_speed() migration 20261206061409.
- Long brew spell (PR #1248): `longbrew`, 11th spell, 10 levels, +3 s magic per right answer (magicPerRight), costs 300..300,000; other prices ^0.9912 so 55 things total ~5.1M. Saved stones cap raised 1M -> 1B (PR #1247). Ladder Tower look hides shop fronts; moving into a front now takes it off (#1247).
- 13 Dec 2026 NZ, PR #1270 LIVE: 7 more spells James picked (longrush, star = rarer than 1/1000 x1.25/1.5/2 via rareTier star arg, quickhands, gamemaster, nest, gift, hotstreak); all prices ^0.9757 -> 69 things ~5.05M. Pages deploy failed twice ("try again later", GitHub fine, artifact ~590MB as usual); a hand-started "Test and publish" (workflow_dispatch on deploy.yml) fixed it.
- 14 Dec 2026 NZ, PR #1277 LIVE: all special bubbles + 18 spells checked vs their text. Fixed: rush now waits during question/menu pauses (endPause splits it; takeTurn caps rush at openAt while paused), Sun gold on rivalPrize, crazy toast/lucky label follow Crazy time/Clover. Burst spell skips fast-fingers and game bubbles (by design).
- Phone fixes (PR #1244): WIDE layout needs min-height 560px (big phones sideways get the makers button, which pauses); wizard arrival plays a chime because iPhones block Bella's clip until a tap.
