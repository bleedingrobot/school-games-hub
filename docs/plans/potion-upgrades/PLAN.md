# Potion Shop: maker Recipes (upgrades that keep the cheap makers useful)

**Status (3 Dec 2026 NZ): built. James picked the bigger Recipes on 2 Dec 2026 (not the x2/x3 version).** The voice line is recorded (`public/voice/potion/`); the scroll icon is an emoji for now.
Game id `potion`. Rules in `shared/potion/` (config.ts, engine.ts), screen in `src/games/potion/PotionGame.tsx`.
Simulator: `node scripts/potion-sim.mjs` (with Recipes) and `node scripts/potion-sim.mjs recipes=0` (as live today).

## The problem (James, 2 Dec 2026)

After a while the cheap makers stop mattering. Live data, 2 Dec 2026: the busiest shop owns
87 little cauldrons, 65 herb gardens, 54 mushroom cellars ... and 11 floating towers. The 11 towers make about 95% of its
coins; the 87 cauldrons make about 0.002%. The simulator shows the same: after the first week the bottom four kinds add up to
under 1% of a shop's coins.

## What James asked for

- Coin-only upgrades that make one kind of maker much better once you own enough of it (his example: 50 cauldrons, then 100).
- Moonstones stay for decorations and shop fronts only.
- No synergies (no "cauldrons boost herb gardens"). Keep it simple.

## The design: Recipes

1. **Each kind of maker has 5 Recipes.** Recipe 1 unlocks when you own **10** of that kind, then **25, 50, 100, 200**.
   (Not 400: the 400th little cauldron would cost about 10^25 coins, so nobody could ever reach it. The busiest real shop
   today has 87 of its most-owned kind.)
2. **A Recipe multiplies everything that kind makes**, for every one you own, now and later. Cheaper kinds get bigger
   Recipes, so they catch up:

   | Kind | Each Recipe makes it | All 5 Recipes |
   |---|---|---|
   | Little cauldron | 8 times better | 32,768 times |
   | Herb garden | 6 times | 7,776 times |
   | Mushroom cellar | 5 times | 3,125 times |
   | Crystal well | 4 times | 1,024 times |
   | Bubbling still | 3 times | 243 times |
   | Spell library | 2 times | 32 times |
   | Dragon furnace | 2 times | 32 times |
   | Floating tower | 2 times | 32 times |

3. **Bought with coins only.** A Recipe costs **10,000 times the price of that kind's next maker at the unlock count**
   (`cost × 1.15^count × 10,000`), rounded to 2 figures:

   | Kind | at 10 | at 25 | at 50 | at 100 | at 200 |
   |---|---|---|---|---|---|
   | Little cauldron | 610 thousand | 4.9 million | 160 million | 180 billion | 210 quadrillion |
   | Herb garden | 8.1 million | 66 million | 2.2 billion | 2.3 trillion | 2.8 quintillion |
   | Mushroom cellar | 120 million | 990 million | 33 billion | 35 trillion | 41 quintillion |
   | Crystal well | 1.6 billion | 13 billion | 430 billion | 470 trillion | 550 quintillion |
   | Bubbling still | 24 billion | 200 billion | 6.5 trillion | 7 quadrillion | 8,300 quintillion |
   | Spell library | 360 billion | 3 trillion | 98 trillion | 110 quadrillion | far off |
   | Dragon furnace | 4 trillion | 33 trillion | 1.1 quadrillion | 1.2 quintillion | far off |
   | Floating tower | 49 trillion | 400 trillion | 13 quadrillion | 14 quintillion | far off |

   The 200 Recipes are a long-term goal; most pupils will stop at 50 or 100 for the top kinds.
4. **Recipes go when you open a new shop**, like makers and Quick brews (coins, makers, Quick brews and Recipes go;
   moonstones, decorations and fronts stay).
5. **The free doublings stay** (owning 25, 50, 100, 150, 200 of a kind still doubles it). Taking them away would make every
   live shop slower overnight.

## Balance check (simulator, 2 Dec 2026)

Typical pupil (4 answers a minute, 80% right, 15 minutes, 3 to 4 days a week, 10 weeks):

| | Today | With Recipes | Coordinator's x2/x3 version |
|---|---|---|---|
| Share of coins from the cheapest 4 kinds (weeks 3-10) | under 1% | about 15% | about 2% |
| Share from the floating tower | 68% | 50% | 61% |
| First floating tower | session 10 | session 10 | session 10 |
| New shops opened | 7 | 7 | 7 |
| Moonstones after 10 weeks | 1,581 | 2,240 (1.4 times) | 1,898 |

- **Slow pupil** (2 a minute, 60% right, twice a week): same kinds reached, moonstones 42 to 51. Recipes help them most:
  their shop is about 45 times faster after 10 weeks, because the cheap Recipes are what they can afford.
- **Keen pupil** (6 a minute, 95% right, every day): floating tower 2 sessions sooner (9 to 7), moonstones 3,455 to 5,409.
- **Why not x2/x3 for every kind:** the simulator shows it barely moves the cheap kinds (0% to 1%), because a floating tower
  makes 1.3 million times what a cauldron does. The cheap kinds need big Recipes to matter again.
- **Hub points and the daily caps don't change.** Potion points come only from right answers (1 per 3, at most 10 a day),
  new kinds (3) and new shops (5), all inside the shared 40-a-day cap. Recipes don't give points, `RIGHT_PER_DAY` (100)
  stays, and the simulator opens the same number of new shops.
- **Moonstones come about 1.4 times as fast** for a typical pupil, so decorations come a bit sooner. If James wants them
  exactly as now, raise `STONE_DIVISOR` from 100,000 to about 300,000 at the same time (cube root: 3 times the coins is
  1.4 times the moonstones). Recommended: leave it, James only just set the decoration prices.
- **Game boards:** the coins-a-second board (`potion_board`) will jump for everyone who buys Recipes. That's fair (everyone
  gets them) and needs no reset.

## How it looks

- **Each maker row in "All makers"** gets a thin progress bar under the name: "12 / 25 to Recipe 2" (or "Recipe 2 ready").
  After Recipe 5: "All 5 Recipes ✓".
- **When a Recipe is unlocked** a small Recipe button sits in that row: "📜 Recipe 2 · 8× · 4.9 million".
  It **sparkles** (gold shimmer, the same style as the best-buy glow) once it is unlocked AND you can afford it. Unlocked but
  too dear: plain button, greyed, with "Need N more".
- **On the workshop painting**, a tiny gold scroll badge with the number of Recipes owned sits on each maker's spot
  (1 to 5), and the spot sparkles when a Recipe is ready.
- **Each makes ... a second** in the row counts its Recipes and doublings, so pupils can see the cauldron line jump.
- **Best buy / next step line** (`nextStep`) also weighs Recipes by payback, so it will say "Buy Recipe 3 for Mushroom
  cellars" when that's the best thing.
- **A short pop when bought:** "Little cauldrons now make 8 times as much!" with Bella reading it (new voice clip:
  "Your recipe worked! Those makers are much faster now.").
- **How to play** gets one line: "Own 10, 25, 50, 100 or 200 of a kind to unlock its Recipes. Buy them with coins: each
  makes that kind several times better (the cheaper the kind, the bigger the Recipe)."

## How it's built (one PR)

1. `shared/potion/config.ts`: `RECIPE_AT = [10, 25, 50, 100, 200]`, `RECIPE_X = [8, 6, 5, 4, 3, 2, 2, 2]`,
   `RECIPE_COST = 10_000`.
2. `shared/potion/engine.ts`: `Shop.recipes: number[]` (per kind, 0 to 5; `parseShop` fills zeros for old saves, so no
   migration), `recipeCost(kind, n)` (rounded to 2 figures), `recipeReady`, `buyRecipe(shop, kind)`, `kindSpeed` multiplies by
   `RECIPE_X[kind] ** recipes[kind]`, `openNewShop` clears them, new action `{ recipe: kind }` in `parseActions` /
   `applyAction`, `nextStep` gets a `{ kind: 'recipe' }` option.
3. Server: nothing new (takeTurn already runs `applyActions`); the server function is rebuilt by "Test and publish".
4. Screen: maker row progress bar + Recipe button + sparkle, spot badge, pop + Bella clip, How to play line.
5. Tests: the potion area is at its 8-test limit, so fold the Recipe checks (unlock count, cost, speed, reset on new shop,
   bad action refused) into the existing engine `it()` blocks.
6. Art: a small gold recipe scroll icon (painted on JamesGaming), placeholder emoji until then.
7. What's new line, `docs/POTION-PLAN.md` section 3 updated.

## Questions for James

- Build it with the bigger Recipes for cheaper kinds (recommended), or the x2/x3 version agreed earlier?

## Crystals (James, 6 Dec 2026 NZ)

"When a shop gets to level 10 ... once you got 100, 200, up to 500 of a maker, you have the option of upgrading it (for coins) ... 5 different Crystal options, with the lowest doubling the makers output permanently, then x4 and x8 etc. This upgrade persists through shop upgrades."

- `CRYSTAL_SHOPS = 10` (shops opened), `CRYSTAL_AT = [100, 200, 300, 400, 500]`, bought in order with coins at `CRYSTAL_COST` (10,000) × the kind's price at that count, like Recipes.
- `shop.crystals[kind]` (0-5): the kind makes 2^n as much (×2, ×4, ×8, ×16, ×32 in all). Kept by `openNewShop`. In `kindSpeed` and in `potion_speed()` (migration 20261206061409).
- UI: 💎 button over the maker (stacks above a Recipe button), 💎n badge, Crystal row in the makers list.
- Note: with 1.15 cost growth, 300+ of a kind is very hard (see Recipes lesson); Crystals 3-5 are long-term goals.
