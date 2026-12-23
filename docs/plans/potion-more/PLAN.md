# Potion Shop: more to do (James, 14 Dec 2026 NZ: "do them all")

Six additions, all in one PR. Rules in `shared/potion/config.ts` (block "More to do") and `engine.ts`; server in
`server.ts` (takeTurn) and `handle.ts`; screens in `src/games/potion/Extras.tsx` (the **Workshop** panel, 🧾 button in the
header, pauses like every menu).

1. **Customer orders**: 3 a day (`dayOrders(rareSeed, day)`, `shop.orders`), each needs 4-10 right answers; each right,
   unhurried answer works on the first unfinished one; finished, it waits until the pupil taps it in the Workshop (button glows "Order ready!"), then tips `need × 45 s` of full speed (action `{collect: i}`, `shop.orders.list[i].paid`) (special customers ×3,
   about 1 in 6). Result `orderReady`. Shop level ("Shop N" = shops + 1) shows beside the title.
2. **Pets grow up**: `shop.petXp` (+1 per right answer for each owned pet); levels at 25/75/150/300/500, each +1% shop
   (`petBoost`). Level 5 shows `pets/<id>-grown` art. Result `petGrew`.
3. **Class cauldron**: `shop.week {id: Monday, right}` counts right answers; SQL `potion_class_cauldron(player, week)`
   sums classmates' shops (teacher: first class taught); goal = 30 × classmates with a shop. Shown on load
   (`cauldron` in the reply); `{cauldron: true}` takes 15 min of full speed once a week (`shop.cauldronWeek`), server
   checks the count first.
4. **Potion lab**: 6 ingredients, 15 pairs = 15 potions (`shop.lab`); a mix costs 10 min of full speed; each found +2%
   shop (`labBoost`). Action `{mix: [a, b]}`.
5. **Sunstones**: from shop 20 each new shop gives `shops+1-19` sunstones (`sunGain`); upgrades Sun fire (+10% makers,
   10 levels), Sun gold (+10% every seconds prize and the wizard, 5), Sun glass (+1 min magic cap, 5). Action `{sun: id}`.
6. **Daily gift + events**: first right answer each NZ day pays `min(run,10) × 60 s`; run grows if the last gift was on or
   after the previous school day (weekends don't break it). Event decor (900 moonstones, only on sale in their months:
   sandcastle Feb-Mar, Matariki stars Jun-Jul, blossom tree Sep-Oct, `decorOnSale`) + 3 seasonal bubbles in the same months.

Lab, pet levels and sun fire speed up `speed()` but are NOT in the `potion_speed()` SQL (same as charms and pets): the
coins-a-second board reads a little low for those pupils.

Art (painted on JamesGaming, emoji until then): `customers/<id>`, `pets/<id>-grown`, `potions/<id>`, `sun/<id>`,
`ui/{classcauldron,sunstone,gift}`, `bubbles/{summer,matariki,blossom}`, `decor/{sandcastle,matarikistars,blossomtree}`.

## Sunstone spells (James, 14 Dec 2026 NZ: all 6, then all 10 more)
Appended to `SUN_UPGRADES` (order = `shop.sun` save order), bought on the Workshop's Sunstones tab: headstart (3 levels:
10/25/50 of the first 5 makers in each new shop), golden (once a NZ day, a 10-minute ×3 rush; spellbar button, `golden`
request, `shop.goldenDay`), twins (1 in 4 rare finds count twice and pay twice: `rare.twin`), sunmemory (Recipes kept),
nightshift (slow speed 5% for 12 h: `slowSpeed`/`slowCap`), busyday (4 orders, tips ×1.5), sunshower (every 10th right
answer +10 bursts, `marked.shower`), dawn (day's first pop is a rare 1-in-100+ bubble, `shop.dawnDay`), phoenixpurse
(new shop keeps 10% coins), crystalglow (Crystals at half the count, same price), classhero (cauldron prize ×2),
labgenius (mix half price, +3% each), petwhisperer (2 pet xp an answer), wizardfriend (`wizardEvery` halved),
moonmagnet (25% of each new shop's moonstones as `bonusStones`, to spend only), rushmagnet (rush bubbles twice as often).
Quick brew got 4 more ranks (240/300/420/600 s, ×100 each). Decorate now lives in the Workshop as its first-but-one tab
(`DecoratePanel embedded`); the header Decorate buttons are gone.

## Later shops quicker (James, 18 Dec 2026 NZ: "level 19 is a drag")
Moonstones = cube root of all-time coins, so doubling them needs 8 times the coins but only doubles the speed: every
shop took about 4 times as long as the one before. From Shop 15 (`NEW_SHOP_EASY_FROM`) a new shop needs only half as
many moonstones as you have (`NEW_SHOP_EASY_SHARE`, `newShopNeed`): about 2.25 times as long each. Moonstones still come
from all-time coins, so nothing is given away; you just reach the next shop (and sunstones from Shop 20) sooner.

## Spell ranks, tabs, net fix (James, 20 Dec 2026 NZ)
- Shop fronts and Spells are Workshop tabs of their own (DecoratePanel `only`); the gold dot is per tab (newToBuy).
- More ranks of every spell (SHOP_SPELLS `open` = levels open from the start; the rest from Shop `SPELL_LATE_SHOP` 20,
  `nextSpell().locked`). Streak shield's 2 new ranks (keeps 3/4, 9/10 of the streak: SHIELD_KEEP) are open from Shop 1.
  Wizard's call 2 = twice a day (`callDay` "day#2"). Frost/net/sense/burst/crazy/clover/shine tables grew; LONGEST_STAY
  follows the longest frost.
- Bubble net (and frost) bubbles were invisible while waiting: RareBubbleButton paused an animation whose delay moved
  each render, past its fade-out. Now a waiting bubble stands still at 85% of its rise (HELD_AT); `hold` = net ready.
- Crazy time ranks also raise the start: x2, x2, x4, x4, x8 (CRAZY_START), still doubling per pop up to x16.
- Fast fingers: no 120 cap; only an anti-cheat 15 taps a second over its time (FAST_PER_SECOND), FAST_MAX 1200.
- Game bubbles use the ladder (James, 20 Dec 2026 NZ): Swelling bubble, Double or nothing and Rival witch ask the
  pupil's own ladder question (GameLadder in Games.tsx: the shop's current question, marked by the server, counts on the
  ladder and pays its usual coins). Rival witch: 5 right in 90 s (was 45 s of quick sums). gameSum is gone.

## New shop on the shelf, more Quick brews (James, 23 Dec 2026 NZ)
- When `canOpenNewShop`, a gold "New shop" card comes first on the bottom shelf and stays put as it scrolls. It opens the
  same "Open a new shop?" question as the button in More.
- Quick brew has 8 more ranks (900 to 4,500 s, 5e25 to 5e32 coins, x10 each). From Shop 15 a shop needs about 3.4 times the
  coins of the last, so that is one more rank about every two shops. Number names now go up to decillion.
