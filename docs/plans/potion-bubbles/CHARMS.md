# Potion Shop: Bubble charms

**Status (5 Dec 2026 NZ): James picked Option B; built (rules in shared/potion/config.ts CHARMS, engine.ts charm functions; potion_speed migration *_potion_charms.sql).**

**The idea (James, 5 Dec 2026):** every rare bubble you've ever popped gives a small bonus that lasts forever and stacks
with each one you find. The Bubble Book already counts every find, so pupils start with the charms they've earned.

## Rules for every option

- A charm stacks by **adding**: 10 fizzy bubbles at +1% is +10%, not 1.01^10. That keeps it from running away.
- A **shiny** bubble counts as 3 finds.
- Kept for good, through new shops, like the Bubble Book.
- The Bubble Book shows each bubble's charm under its picture: "Fizzy bubble: little cauldrons +77%".
- The December bauble gets no charm (it's seasonal, so it would be unfair the rest of the year).
- Chance charms (more crazy, lucky or rare bubbles) stop at double the normal chance.

## Option A: James's idea, maker and chance charms

| Bubble (odds) | Charm, each find | James now |
|---|---|---|
| Fizzy (1 in 10) | Little cauldrons +1% | 77 found: +77% |
| Minty (1 in 25) | Herb gardens +2% | 19: +38% |
| Rosy (1 in 50) | Mushroom cellars +3% | 11: +33% |
| Golden (1 in 100) | Crystal wells +4% | 8: +32% |
| Coral (1 in 200) | Bubbling stills +5% | 2: +10% |
| Frosty (1 in 250) | Spell libraries +5% | 3: +15% |
| Rainbow (1 in 500) | Crazy bubbles come 5% more often | 2: +10% |
| Sunset (1 in 750) | Dragon furnaces +10% | 0 |
| Starry (1 in 1,000) | Floating towers +10% | 1: +10% |
| Firefly (1 in 2,500) | Lucky bubbles come 5% more often | 0 |
| Moonbeam (1 in 5,000) | Rush bubbles last 3 s longer | 0 |
| Crystal heart (1 in 10,000) | Rare bubbles come 5% more often | 1: +5% |
| Dragon-fire (1 in 25,000) | The wizard's prize +25% | 0 |
| Galaxy (1 in 50,000) | Moon breweries and galaxy cauldrons +25% | 0 |
| Phoenix (1 in 100,000) | Magic lasts 1 minute longer | 0 |
| Unicorn dream (1 in 250,000) | Every maker +50% | 0 |
| Wish (1 in 1,000,000) | Every maker ×2 | 0 |

The catch: late in the game the cheap makers make under 1% of the coins (James's cauldrons make 0.4%), so +77% on
cauldrons adds about 0.3% to his shop. It feels good early on and does almost nothing later.

## Option B (recommended): shop-wide charms plus chance charms

The same as A, except the 8 bubbles that boost one maker (fizzy, minty, rosy, golden, coral, frosty, sunset, starry)
make **the whole shop** faster instead, a little for common bubbles and a lot for rare ones:

| Bubble | Whole shop, each find |
|---|---|
| Fizzy | +0.2% |
| Minty | +0.5% |
| Rosy | +1% |
| Golden | +2% |
| Coral, Frosty | +3% |
| Sunset, Starry | +10% |

James today: about +75% to his whole shop, straight away. A pupil a week in: about +5 to 10%. Every bubble counts at
every stage of the game.

## Building it (when picked)

- Rules: one CHARMS list in shared/potion/config.ts; speed(), the crazy, lucky and rare odds, the wizard and magic read it.
  The server already rolls every bubble, so nothing new is trusted to the browser.
- The leaderboard's speed (potion_speed in the database) gets the shop-wide charms too.
- Screens: the charm line on each Bubble Book page, and "Charms: +75%" by the coins-a-second.
- No new paintings. About half a day's work, one PR.
