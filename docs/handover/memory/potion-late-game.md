---
name: potion-late-game
description: Potion Shop late-game speed-ups (#1213) and Bubble charms (#1214), 5 Dec 2026 NZ; why late game stalls
---

James, 5 Dec 2026 NZ: "gameplay has slowed right down" (his shop then: 8 shops, 2077 stones, 77-151 of each kind, Quick brew maxed, 2.7 quadrillion all-time).

- Why it stalls: every reward is "seconds of own speed" (burst + magic per answer, 100 right/day), so answers never outgrow the shop; 1.15 cost growth makes each buy ~1% late on. Fixes need new things to buy, not just bigger numbers.
- James picked "All three" — PR #1213, LIVE 5 Dec: Moon brewery (100B, 3M/s) + Galaxy cauldron (2T, 20M/s), milestones also 75/125/175, Quick brew 90/120/180 s (5T/500T/50Q), "Star Stirrer" achievement (10 kinds), potion_speed() now matches speed() incl. Recipes. Plan docs/plans/potion-late-game/PLAN.md. Paintings via RC on JamesGaming (James's gaming PC) (moon try 3: moon behind a hut, prompt never put the hut ON the moon).
- James picked Bubble charms plan B — PR #1214: CHARMS in config (same order as RARE_BUBBLES), additive per find, shiny = 3 finds; shop-wide +0.2%..+100%, crazy/lucky/rare chance (cap 2x), rush +3 s, wizard +25%, new makers +25%, magic +1 min. Server rolls with kept.shop's charms. James's charms = +77.7%. Plan docs/plans/potion-bubbles/CHARMS.md.
- Moonstone shop: decor/fronts x1.5 + phoenix/treasure/wishstar decor, moonpalace/galaxyship fronts (PR #1217, merged 5 Dec). James: buyable "play" items must be called SPELLS, not gadgets. 10 Spells (slowmo, frost, burst, farsight, crazytime, clover, call, shine, shield, net) PR #1218, plan docs/plans/potion-spells/PLAN.md; SHOP_SPELLS order = shop.spells save order. Unpicked: none left from that list. Spells LIVE 5 Dec.
- UI review PR #1219 (5 Dec): phones (upright, <=600px) show makers as chip buttons (tiny art, count, price) in 2 columns, no big pictures (James's idea); makers in price order round the room clockwise (SPOTS: left wall up, then right side down); menus (Decorate, Book, How to play, makers drawer when not wide) pause the game via server open/close; spellbar top 7% on wide, right side on landscape iPad (.ps-spellbar--side). Screenshot script idea: /mnt/project-files/potion-ui-review/.
- PR #1222 (5 Dec): James disliked Far-sight naming the next bubble ("takes the fun out of waiting") -> Bubble sense (same id farsight): cauldron shimmers 5 s before a rare (lvl 2 colour by rarity). Burst pops all then ONE question collects every caught rare. Menus also freeze bubble animations. Effect badges live inside the spellbar strip (PR #1221). Keep surprise: never show which bubble/when.
- Whenever speed() changes, change potion_speed() in a new migration too (it fell behind once).
- Old 8-long `owned` arrays: kindSpeed reads missing as 0 (was NaN outside parseShop).
