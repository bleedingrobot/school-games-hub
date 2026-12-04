# Potion Shop: late game speed-ups

**Status (5 Dec 2026 NZ): built, all three parts (James picked "All three, tuned together").** Game id `potion`.
Rules in `shared/potion/config.ts`, simulator `node scripts/potion-sim.mjs`.

## The problem (James, 5 Dec 2026)

"My gameplay has slowed right down." His shop: 8 shops, 2,077 moonstones, 77 to 151 of each kind, every Quick brew bought.
Every reward is measured in seconds of the shop's own speed (60 s of coins + 30 s of magic per right answer, 100 right a
day), so nothing an answer gives grows faster than the shop. And at his level:

- Quick brew stopped at 60 s (the last rank cost 20 million coins; he had 300 trillion).
- Nothing came after the Floating tower, and each tower costs 15% more than the last: each buy added about 1%.
- Milestones and Recipes jumped from 100 straight to 200 (and 150 for milestones): no near goal.

The simulator showed the same: today's rules go flat around day 23 to 30 (26 billion a second for a week).

## What was built

1. **Two new maker kinds** after the Floating tower (a fresh price curve):
   | Kind | First costs | Makes a second | Recipes |
   |---|---|---|---|
   | Moon brewery | 100 billion | 3 million | ×2 each |
   | Galaxy cauldron | 2 trillion | 20 million | ×2 each |
   A bigger step than the others (about ×20 the price, ×7 the coins) so they are a goal, not a free jump.
   Achievement "Star Stirrer" (🌠) for growing a galaxy cauldron.
2. **More milestones:** owning 75, 125 or 175 of a kind doubles it too (was 25, 50, 100, 150, 200).
3. **More Quick brew ranks:** 90 s (5 trillion), 120 s (500 trillion), 180 s (50 quadrillion).

## The effect

- James's shop, the moment it goes live: about 2× faster (the 75 and 125 milestones). Spending his 300 trillion coins
  well (new makers, the 90 s Quick brew): about 3× faster, and each right answer about 4.5× more coins than before.
- Simulator (15-minute sessions, 3.5 a week): day 10 about 4× today's, and no flat week: day 30 is 9 trillion a second
  and still climbing (today's rules: 27 billion and flat). Early game (first 5 days) is the same as before.
- New shops still matter: a new shop keeps kinds, so the new makers come back fast.

## Database

`potion_speed(shop)` (Game boards' coins a second) now matches `speed()` again: the new kinds, milestones and Recipes
(Recipes were missing since PR #1126). Migration `*_potion_late_game.sql`.

## Art

Two maker paintings (`maker-moon`, `maker-galaxy` in `docs/potion-art/config.json`), painted on JamesGaming. Spots in the
room (`SPOTS` in PotionGame.tsx): moon brewery top left by the ceiling, galaxy cauldron top right over the still.
