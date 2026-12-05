# Potion Shop: Spells

James, 5 Dec 2026 NZ: "plan other things we could buy" with moonstones (a device that slows rare bubbles, one that
freezes ones not yet caught, one that pops every bubble now and then) → picked "Do them all", then "spells, not gadgets".

Spells are bought with moonstones (same "to spend" pot as decorations and shop fronts), never slow the shop, and are
kept for good (through new shops). Rules in `shared/potion/engine.ts` (Spells section), prices in `SHOP_SPELLS`
(`shared/potion/config.ts`, the order is the save order of `shop.spells`). Spells tab in `src/games/potion/Decorate.tsx`.

| Spell | Levels (moonstones: OUT OF DATE, rebalanced 6 Dec 2026, see SHOP_SPELLS in shared/potion/config.ts) | What it does |
| --- | --- | --- |
| Slow-mo spell 🐌 | 600, 1800 | every bubble stays 7 s longer per level (14 → 21 → 28 s) |
| Frost spell ❄️ | 6000 | a rare bubble not yet in the book waits 2 minutes |
| Bubble burst spell 💥 | 1600, 8000, 20000 | button: pop every bubble floating now, every 10 / 7 / 5 minutes |
| Bubble sense spell 🫧 (id `farsight`) | 800, 6000 | the big cauldron shimmers 5 s before a rare bubble floats up (level 2: blue / purple / gold by rarity). Replaced Far-sight 5 Dec 2026: naming the next bubble took the fun out of waiting (James) |
| Crazy time spell ⏰ | 1200, 7200 | crazy bubbles last 90 / 120 s (was 60) |
| Clover spell 🍀 | 1000, 6000 | lucky bubbles pay double for 7 / 10 answers (was 5) |
| Wizard's call 🔔 | 1400 | button: the wizard comes now, once a NZ day |
| Shine spell ✨ | 2000, 12000 | 1 in 15 / 1 in 10 rare bubbles shiny (was 1 in 20) |
| Streak shield 🛡️ | 4800 | a wrong answer halves the streak instead of ending it |
| Bubble net spell 🥅 | 1800 | once an hour, catches a rare bubble up to 30 s after it drifted off |

Bubble burst (James, 5 Dec 2026): pops every bubble on screen, then ONE question collects them all (every rare it caught pays on that one right answer; a wrong answer loses the prizes, the finds stay in the book).

Server (all server-checked, `shared/potion/server.ts`): stays use `bubbleStay`/`rareStay`; the burst pops crazy, lucky,
rush, streak and rare bubbles in one turn (`burstPop`); rare ones go in the book now and their questions queue up in
`Kept.rareQueue` (each prize still needs a right answer). Schedules look back `LONGEST_STAY` (frost + net) seconds.
No migration: spells live in the shop JSON, and `potion_speed()` is unchanged (spells never change speed).

Menus (Decorate, Bubble Book, How to play, the makers list where it covers the room) pause the bubbles like a question: game time and the bubble animations stop; makers and magic keep going.

## Long brew spell (James, 6 Dec 2026 NZ)

"Add a spell ... with 10 increasing levels that increases the duration your shop is speed after answering a question correctly." Id `longbrew` (11th in SHOP_SPELLS, so saves keep it by position): each level +LONGBREW_SECONDS (3) of full speed per right answer, 30 s → 60 s at level 10 (`magicPerRight`). Costs 300 → 300,000 (×~2.15 a level); every other moonstone price nudged (^0.9912) so all 55 things still fit by shop 20 (`node scripts/potion-stones.mjs`).
