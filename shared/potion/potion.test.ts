import { describe, expect, it } from 'vitest';
import { ALL_BUBBLES, CHARMS, DECOR, LAB_POTIONS, PETS, SUN_UPGRADES, FRONTS, SHOP_SPELLS, MAGIC_CAP, MAKERS, QUICK_BREWS, RARE_BUBBLES, RUSH_TIMES, SHINY_TIMES, SLOW_CAP, SLOW_SPEED, WIZARD_EVERY, WIZARD_FIRST, WIZARD_SECONDS, WIZARD_STAY } from './config';
import {
  magicPerRight,
  eggWarmth,
  fastSeconds,
  specialBoost,
  starBoost,
  streakEvery,
  STAR_FROM,
  kindSpeed,
  advance,
  bookCount,
  crazyLevelAt,
  findBubble,
  popCrazy,
  popRush,
  shinyAt,
  streakPrize,
  rareChance,
  rareOpen,
  rarePrize,
  rareTier,
  rollRare,
  applyActions,
  bulkCost,
  chanceCharm,
  magicCap,
  rushSeconds,
  specialAt,
  burstSeconds,
  doublings,
  canOpenNewShop,
  coinsForNewShop,
  coinWords,
  costOf,
  maxAfford,
  newShop,
  nextStep,
  openNewShop,
  parseActions,
  parseShop,
  recipeCost,
  rightAnswer,
  speed,
  stonesFor,
  stonesToSpend,
  wizardAnswer,
  wizardHere,
  wizardPrize,
  shopStopped,
  buySpell,
  bubbleStay,
  rareStay,
  netReady,
  crazySeconds,
  burstEvery,
  luckyAnswers,
  shinyOdds,
  burstWait,
  callReady,
  nextSpell,
  callWizard,
  shieldKeeps,
  dayOrders,
  labCost,
  petBoost,
  petLevel,
  prizeBoost,
  schoolDayBefore,
  sunGain,
  weekId,
  slowCap,
  slowSpeed,
  nextCrystal,
  wizardEvery,
  type Shop,
} from './engine';
import { endPause, freeUntilOf, nzDayEnd, takeTurn, type Kept } from './server';
import { rivalPrize } from './engine';

const T0 = 1_800_000_000_000;
const frostyFound = () => RARE_BUBBLES.map((_, i) => (i === 0 ? 1 : 0));
const keptOf = (shop: Shop): Kept => ({ shop, version: 1, batch: null, slot: 0, askedAt: T0, day: '2027-01-15', rightToday: 0, rareSeed: 'seed', rareTaken: -1, crazy: [], crazyTaken: -1, rare: null, rareQueue: [], luckyTaken: -1, rushTaken: -1, fastTaken: -1, fast: null, gamesTaken: {}, game: null, lucky: 0, streak: 0, streakBubble: null, paused: 0, openAt: 0 });
const withCoins = (coins: number, extra: Partial<Shop> = {}): Shop => ({ ...newShop(T0), coins, ...extra });

describe('Potion Shop rules', () => {
  it('prices: next, bulk and the most you can afford agree with each other', () => {
    expect(costOf(0, 0)).toBe(15);
    expect(costOf(0, 1)).toBeCloseTo(17.25);
    expect(bulkCost(0, 0, 3)).toBeCloseTo(15 + 17.25 + 19.8375);
    // Late game (docs/plans/potion-late-game/PLAN.md): doublings at 75/125/175 too, Quick brew up to 75 minutes (18 ranks), 10 kinds.
    expect([74, 75, 125, 175, 200].map(doublings)).toEqual([2, 3, 5, 7, 8]);
    expect(burstSeconds(QUICK_BREWS.length)).toBe(4500);
    // Every rank costs more and gives more than the one before, and its price reads as a word.
    expect(QUICK_BREWS.slice(1).every((b, i) => b.cost > QUICK_BREWS[i].cost && b.seconds > QUICK_BREWS[i].seconds)).toBe(true);
    expect(coinWords(QUICK_BREWS[QUICK_BREWS.length - 1].cost)).toBe('500 nonillion');
    expect(MAKERS.map((m) => m.id).slice(-2)).toEqual(['moon', 'galaxy']);
    for (const coins of [0, 14, 15, 52.0875, 1e6, 3.3e9]) {
      for (const owned of [0, 7, 120]) {
        const n = maxAfford(1, owned, coins);
        expect(bulkCost(1, owned, n)).toBeLessThanOrEqual(coins);
        expect(bulkCost(1, owned, n + 1)).toBeGreaterThan(coins);
      }
    }
  });

  it('answers drive the shop: a burst, then full speed while magic lasts, then 1% for at most 8 hours', () => {
    let shop = rightAnswer(withCoins(0));
    expect(shop.coins).toBe(6); // the smallest burst
    expect(shop.magic).toBe(30);
    shop = applyActions({ ...shop, coins: 15 }, [{ buy: 0, n: 1 }]).shop;
    expect(shop.owned[0]).toBe(1);
    expect(shop.kinds).toBe(1);
    const rate = speed(shop);
    const later = advance(shop, T0 + 3 * 24 * 3600 * 1000); // a long weekend away
    expect(later.coins).toBeCloseTo(rate * (30 + SLOW_SPEED * SLOW_CAP));
    expect(later.magic).toBe(0);
    // Too-quick answers count but bring nothing; magic never passes its cap.
    expect(rightAnswer(shop, true).coins).toBe(shop.coins);
    let full = shop;
    for (let i = 0; i < 100; i++) full = rightAnswer(full);
    expect(full.magic).toBe(MAGIC_CAP);
    // A day with all 100 right answers done: no bubble can wake the shop, so slow speed goes on to the end of that NZ day
    // (even with the 8 hours used up), and only the time after that counts towards the 8 hours.
    const dayEnd = nzDayEnd('2026-11-30');
    expect(new Date(dayEnd).toISOString()).toBe('2026-11-30T11:00:00.000Z');
    expect(nzDayEnd('2026-06-30')).toBe(Date.UTC(2026, 5, 30, 12));
    expect(freeUntilOf({ day: '2026-11-30', rightToday: 99 })).toBe(0);
    const stuck: Shop = { ...shop, magic: 0, slowUsed: SLOW_CAP, at: dayEnd - 3600_000 };
    expect(advance(stuck, dayEnd - 1800_000).coins).toBe(stuck.coins);
    expect(shopStopped(stuck)).toBe(true);
    const free = freeUntilOf({ day: '2026-11-30', rightToday: 100 });
    expect(shopStopped(stuck, free)).toBe(false);
    expect(advance(stuck, dayEnd - 1800_000, free).coins).toBeCloseTo(stuck.coins + rate * SLOW_SPEED * 1800);
    const nextDay = advance({ ...stuck, slowUsed: 0 }, dayEnd + 24 * 3600_000, free);
    expect(nextDay.coins).toBeCloseTo(stuck.coins + rate * SLOW_SPEED * (3600 + SLOW_CAP));
    expect(shopStopped(nextDay, free)).toBe(true);
  });

  it('a kind opens only after the one before, and dear or odd buys are refused', () => {
    const rich = withCoins(1e12);
    expect(applyActions(rich, [{ buy: 2, n: 1 }]).done).toBe(0);
    const { shop, done } = applyActions(rich, [{ buy: 0, n: 1 }, { buy: 1, n: 1 }, { buy: 2, n: 1 }, { buy: 7, n: 1 }]);
    expect(done).toBe(3);
    expect(shop.kinds).toBe(3);
    expect(parseActions([{ buy: 0, n: 0 }])).toBeNull();
    expect(parseActions([{ buy: 'x' }])).toBeNull();
    expect(parseActions([{ brew: true }, { newShop: true }, { buy: 3, n: 10 }, { recipe: 0 }])).toHaveLength(4);
    expect(parseActions([{ recipe: MAKERS.length }])).toBeNull();
    // Recipes (James, 2 Dec 2026): unlock at 10 owned, cost 10,000 x the 11th cauldron's price (2 figures), make it 8x.
    const nine = { ...withCoins(1e9), owned: [9, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
    expect(applyActions(nine, [{ recipe: 0 }]).done).toBe(0); // not unlocked yet
    const ten = { ...nine, owned: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
    expect(recipeCost(0, 0)).toBe(610_000);
    const cooked = applyActions(ten, [{ recipe: 0 }, { recipe: 0 }]);
    expect(cooked.done).toBe(1); // Recipe 2 needs 25
    expect(cooked.shop).toMatchObject({ coins: 1e9 - 610_000, recipes: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0] });
    expect(speed(cooked.shop)).toBeCloseTo(speed(ten) * 8);
    expect(applyActions({ ...ten, coins: 600_000 }, [{ recipe: 0 }]).done).toBe(0); // too dear
    expect(nextStep({ ...cooked.shop, owned: [100, 60, 60, 60, 60, 60, 60, 60, 0, 0], coins: 5e6, brew: 3 })).toEqual({ kind: 'recipe', maker: 0 });
    expect(parseShop({ owned: [12, 3], recipes: [4, 1, 'x'] }, T0).recipes).toEqual([1, 0, 0, 0, 0, 0, 0, 0, 0, 0]); // never more than unlocked
    expect(parseShop({}, T0).recipes).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]); // older saves
  });

  it('a new shop doubles moonstones at least, keeps kinds, best and decorations, and the saved shop reads back safely', () => {
    const allTime = 1e8; // cube root of 1000 = 10 moonstones
    expect(stonesFor(allTime)).toBe(10);
    const shop: Shop = { ...withCoins(5e7, { allTime, earned: allTime, best: allTime, kinds: 5 }), owned: MAKERS.map(() => 9) };
    expect(canOpenNewShop(shop)).toBe(true);
    const fresh = openNewShop(shop) as Shop;
    expect(fresh).toMatchObject({ coins: 0, stones: 10, shops: 1, kinds: 5, best: allTime });
    expect(fresh.owned.every((n) => n === 0)).toBe(true);
    expect(openNewShop({ ...shop, recipes: [1, 0, 0, 0, 0, 0, 0, 0] })!.recipes.every((n) => n === 0)).toBe(true); // Recipes go too
    // Crystals (James, 6 Dec 2026 NZ): from shop 10, at 100 of a kind ×2 (then ×4 at 200 …), bought in order, kept through new shops.
    const big: Shop = { ...shop, shops: 10, coins: 1e30, owned: MAKERS.map(() => 100) };
    expect(applyActions({ ...big, shops: 9 }, [{ crystal: 0 }]).done).toBe(0); // before shop 10
    const cr = applyActions(big, [{ crystal: 0 }, { crystal: 0 }]); // the second needs 200 of them
    expect([cr.done, cr.shop.crystals[0], kindSpeed(cr.shop, 0) / kindSpeed(big, 0), kindSpeed(cr.shop, 1) / kindSpeed(big, 1)]).toEqual([1, 1, 2, 1]);
    expect(openNewShop(cr.shop)!.crystals[0]).toBe(1);
    expect(parseShop({ crystals: [9, 2, 'x'] }, T0).crystals.slice(0, 3)).toEqual([5, 2, 0]);
    expect(parseActions([{ crystal: 3 }])).toEqual([{ crystal: 3 }]);
    expect(canOpenNewShop(fresh)).toBe(false); // the next one needs 20 in all, 8 times the coins
    // From Shop 15 a new shop needs only half as many as you have (James, 18 Dec 2026 NZ: Shop 19 dragged).
    const late = { stones: 1000, allTime: 1500 ** 3 * 1e5 };
    expect([canOpenNewShop({ ...late, shops: 13 }), canOpenNewShop({ ...late, shops: 14 }), coinsForNewShop({ stones: 1000, shops: 14 })]).toEqual([false, true, 1500 ** 3 * 1e5]);
    // Decorations: spending moonstones NEVER slows the shop (James, 1 Dec 2026). Speed uses moonstones earned.
    const cushion = DECOR.find((d) => d.id === 'cushion')!.cost;
    const busy = { ...fresh, stones: cushion, owned: [12, 3, 0, 0, 0, 0, 0, 0, 0, 0] };
    const before = speed(busy);
    const decorated = applyActions(busy, [{ decor: 'cushion' }, { decor: 'cushion' }]);
    expect(decorated.done).toBe(1); // owned already: refused
    expect(decorated.shop).toMatchObject({ stones: cushion, spent: cushion, decor: ['cushion'] });
    expect(stonesToSpend(decorated.shop)).toBe(0);
    expect(speed(decorated.shop)).toBe(before);
    expect(applyActions(decorated.shop, [{ decor: 'lanterns' }]).done).toBe(0); // can't afford
    const hidden = applyActions(decorated.shop, [{ hide: 'cushion', on: true }]).shop;
    expect(hidden.hidden).toEqual(['cushion']);
    expect(applyActions(hidden, [{ hide: 'owl', on: true }]).done).toBe(0); // not owned
    const again = openNewShop({ ...hidden, allTime: 2.7e9, earned: 2.7e9 }) as Shop; // 30 earned in all
    expect(again).toMatchObject({ stones: 30, spent: cushion, decor: ['cushion'], hidden: ['cushion'] });
    expect(stonesToSpend(again)).toBe(30 - cushion);
    expect(parseActions([{ decor: 'castle' }])).toBeNull();
    expect(parseShop({ stones: 5, spent: 99, decor: ['rug', 'rug', 'nope'], hidden: ['owl', 'rug'] }, T0)).toMatchObject({
      stones: 5, spent: 5, decor: ['rug'], hidden: ['rug'],
    });
    expect(parseShop({ stones: 5 }, T0)).toMatchObject({ spent: 0, decor: [], hidden: [], fronts: [], front: 'workshop' }); // older saves
    // Shop fronts share the moonstones to spend, never slow the shop either, and the pupil moves into one they buy.
    const rich = { ...busy, stones: 1000 };
    const moved = applyActions(rich, [{ front: 'cottage' }, { front: 'cottage' }]);
    expect(moved.done).toBe(1);
    expect(moved.shop).toMatchObject({ spent: FRONTS[1].cost, fronts: ['cottage'], front: 'cottage' });
    expect(speed(moved.shop)).toBe(speed(rich));
    expect(applyActions(moved.shop, [{ front: 'lighthouse' }]).done).toBe(0); // about 400 to spend, needs thousands
    expect(applyActions(moved.shop, [{ front: 'workshop' }]).done).toBe(0); // free, never bought
    expect(applyActions(moved.shop, [{ show: 'workshop' }, { show: 'cottage' }, { show: 'reef' }]).done).toBe(2);
    expect(parseShop({ stones: 9, fronts: ['reef', 'workshop', 'x'], front: 'castle' }, T0)).toMatchObject({ fronts: ['reef'], front: 'workshop' });
    // Spells share the moonstones to spend, never slow the shop, and level up one step at a time.
    const price = (id: string, l = 0) => SHOP_SPELLS.find((x) => x.id === id)!.costs[l];
    const eight = price('slowmo') + price('slowmo', 1) + price('frost') + price('burst') + price('crazytime') + price('clover') + price('shine') + price('net');
    const plain = { ...busy, stones: eight + 30 };
    expect([bubbleStay(plain), crazySeconds(plain), luckyAnswers(plain), shinyOdds(plain), burstWait(plain, T0)]).toEqual([14, 60, 5, 20, Infinity]);
    const spelled = applyActions(plain, ['slowmo', 'slowmo', 'frost', 'burst', 'crazytime', 'clover', 'shine', 'net', 'slowmo', 'nope'].map((spell) => ({ spell })));
    expect(spelled.done).toBe(8); // buys stop at the first refused one: slow-mo has only 2 levels
    const sp = spelled.shop;
    expect(sp.spent).toBe(eight);
    expect(applyActions(sp, [{ spell: 'call' }]).done).toBe(0); // 30 left, it costs more
    expect(speed(sp)).toBe(speed(plain));
    expect(nextSpell(sp, 'slowmo')?.locked).toBe(true); // more ranks only from Shop 20 (James, 20 Dec 2026 NZ) ...
    const lateShop = { ...sp, shops: 19, stones: sp.stones + 3e6 };
    const lateSp = applyActions(lateShop, [{ spell: 'slowmo' }, { spell: 'net' }, { spell: 'frost' }, { spell: 'shield' }, { spell: 'shield' }, { spell: 'call' }, { spell: 'call' }]).shop;
    expect([bubbleStay(lateSp), netReady({ ...lateSp, netAt: T0 }, T0 + 1800_000), rareStay({ ...lateSp, found: frostyFound() }, 1), shieldKeeps(lateSp, 20), shieldKeeps(sp, 20)]).toEqual([35, true, 180, 15, 0]);
    expect(applyActions({ ...sp, stones: sp.stones + 3e5 }, [{ spell: 'shield' }, { spell: 'shield' }]).done).toBe(2); // ... but Streak shield's from the start
    const called = callWizard(callWizard(lateSp, T0, '2026-12-20'), T0, '2026-12-20');
    expect([callReady(callWizard(lateSp, T0, '2026-12-20'), '2026-12-20'), callReady(called, '2026-12-20'), parseShop(called, T0).callDay]).toEqual([true, false, '2026-12-20#2']);
    expect([bubbleStay(sp), crazySeconds(sp), luckyAnswers(sp), shinyOdds(sp), burstWait(sp, T0)]).toEqual([28, 90, 7, 15, 0]);
    expect(burstWait({ ...sp, burstAt: T0 }, T0 + 60_000)).toBe(540);
    const frosty = { ...sp, found: frostyFound() };
    expect([rareStay(frosty, 0), rareStay(frosty, 1)]).toEqual([28, 120]); // only bubbles not yet in the book freeze
    expect([netReady(sp, T0), netReady({ ...sp, netAt: T0 }, T0 + 60_000), netReady(plain, T0)]).toEqual([true, false, false]);
    const caller = { ...sp, spells: sp.spells.map((n, i) => (i === 6 ? 1 : n)) };
    expect([callReady(sp, '2026-12-05'), callReady(caller, '2026-12-05'), callReady({ ...caller, callDay: '2026-12-05' }, '2026-12-05')]).toEqual([false, true, false]);
    expect(buySpell(plain, 'call')!.spells[6]).toBe(1);
    // Long brew (James, 6 Dec 2026 NZ): 10 levels, each right answer 3 s more full speed.
    const brewed = { ...plain, magic: 0, spells: plain.spells.map((n, i) => (SHOP_SPELLS[i].id === 'longbrew' ? 10 : n)) };
    expect([magicPerRight(plain), magicPerRight(brewed), rightAnswer(brewed).magic]).toEqual([30, 60, 60]);
    // Spells of 13 Dec 2026 NZ (James picked all 7): their top levels.
    const lv = (id: string, n: number) => ({ ...plain, spells: plain.spells.map((x, i) => (SHOP_SPELLS[i].id === id ? n : x)) });
    expect([rushSeconds(lv('longrush', 3)), fastSeconds(lv('quickhands', 2)), eggWarmth(lv('nest', 2)), streakEvery(lv('hotstreak', 1)), specialBoost(lv('gamemaster', 1), 'jar'), specialBoost(lv('gamemaster', 1), 'rush'), starBoost(lv('star', 3))]).toEqual([90, 50, 10, 4, 2, 1, 2]);
    expect([rushSeconds(lv('longrush', 4)), fastSeconds(lv('quickhands', 4)), eggWarmth(lv('nest', 4)), streakEvery(lv('hotstreak', 2)), specialBoost(lv('gamemaster', 2), 'jar'), starBoost(lv('star', 5)), crazySeconds(lv('crazytime', 4)), luckyAnswers(lv('clover', 4)), shinyOdds(lv('shine', 4)), burstEvery(lv('burst', 5))]).toEqual([120, 70, 5, 3, 3, 3, 180, 16, 5, 180]);
    expect(wizardPrize(lv('gift', 2))).toBeCloseTo(wizardPrize(plain) * 2);
    expect(wizardPrize(lv('gift', 4))).toBeCloseTo(wizardPrize(plain) * 4);
    const starred = (star: number) => Array.from({ length: 300_000 }, (_, k) => rareTier('seed', k, 1, star)).filter((t) => t >= STAR_FROM).length;
    expect(starred(2) / starred(1)).toBeGreaterThan(1.6);
    expect(parseShop({ spells: [9, 'x', -1] }, T0).spells.slice(0, 3)).toEqual([4, 0, 0]);
    // More to do (14 Dec 2026 NZ, docs/plans/potion-more/PLAN.md): lab, sunstones, pets growing up, event decor, orders, days.
    const labbed = applyActions({ ...plain, coins: 10 * labCost(plain) }, [{ mix: [1, 0] }, { mix: [0, 1] }, { mix: [2, 3] }]);
    expect([labbed.done, labbed.shop.lab.filter((n) => n).length, speed(labbed.shop) / speed(plain)]).toEqual([1, 1, 1.02]); // the same pair twice is refused
    expect(applyActions(plain, [{ mix: [0, 1] }]).done).toBe(0); // no coins
    expect([sunGain({ shops: 18 }), sunGain({ shops: 19 }), sunGain({ shops: 24 })]).toEqual([0, 1, 6]);
    expect(openNewShop({ ...shop, shops: 21 })!.sunstones).toBe(3);
    const sunny = applyActions({ ...plain, sunstones: 3 }, [{ sun: 'sunfire' }, { sun: 'sunfire' }, { sun: 'sunfire' }]);
    expect([sunny.done, sunny.shop.sunSpent, speed(sunny.shop) / speed(plain)]).toEqual([2, 3, 1.2]);
    expect([prizeBoost({ sun: [0, 2, 0] }), magicCap({ sun: [0, 0, 3] }) - MAGIC_CAP]).toEqual([1.2, 180]);
    expect(parseShop({ sunstones: 2, sunSpent: 9, sun: [99] }, T0)).toMatchObject({ sunstones: 2, sunSpent: 2, sun: SUN_UPGRADES.map((u, i) => (i ? 0 : u.costs.length)) });
    const pets = { pets: PETS.map((_, i) => (i < 2 ? 1 : 0)), petXp: PETS.map((_, i) => [80, 600, 999][i] ?? 0) };
    expect([petLevel(pets, 0), petLevel(pets, 1), petLevel(pets, 2), petBoost(pets)]).toEqual([2, 5, 0, 1 + 0.1 + 0.07]);
    const summer = { ...plain, stones: 5000, at: Date.UTC(2027, 1, 10) }; // February in NZ
    expect([applyActions(summer, [{ decor: 'sandcastle' }]).done, applyActions({ ...summer, at: Date.UTC(2027, 3, 10) }, [{ decor: 'sandcastle' }]).done]).toEqual([1, 0]);
    const o = dayOrders('seed', '2026-12-14');
    expect([o, o.list.length, o.list.every((x) => x.need >= 4 && x.need <= 10 && x.done === 0 && x.potion < LAB_POTIONS.length)]).toEqual([dayOrders('seed', '2026-12-14'), 3, true]);
    // Sunstone spells (14 Dec 2026 NZ): each one checked once.
    const withSun = (ids: string[], lv = 1) => ({ ...shop, shops: 25, coins: 1000, recipes: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0], sun: SUN_UPGRADES.map((u) => (ids.includes(u.id) ? lv : 0)) });
    const reopened = openNewShop(withSun(['headstart', 'phoenixpurse', 'sunmemory', 'moonmagnet']))!;
    expect([reopened.owned.slice(0, 6), reopened.coins, reopened.recipes[0], reopened.bonusStones, stonesToSpend(reopened) - stonesToSpend({ ...reopened, bonusStones: 0 })]).toEqual([[10, 10, 10, 10, 10, 0], 100, 1, 2, 2]);
    expect(openNewShop(withSun([]))!).toMatchObject({ coins: 0, bonusStones: 0, recipes: MAKERS.map(() => 0) });
    expect([slowCap(withSun(['nightshift'])), slowSpeed(withSun(['nightshift'])), slowCap(plain)]).toEqual([12 * 3600, 0.05, SLOW_CAP]);
    const busy4 = dayOrders('seed', '2026-12-14', withSun(['busyday']));
    expect([busy4.list.length, busy4.list[0].tip / o.list[0].tip]).toEqual([4, 1.5]);
    expect([nextCrystal({ ...withSun(['crystalglow']), owned: MAKERS.map(() => 50) }, 0)!.open, nextCrystal({ ...withSun([]), owned: MAKERS.map(() => 50) }, 0)!.open]).toEqual([true, false]);
    expect([labCost(withSun(['labgenius'])) / labCost(withSun([])), wizardEvery(withSun(['wizardfriend'])) * 2, specialBoost(withSun(['rushmagnet']), 'rush')]).toEqual([0.5, WIZARD_EVERY, 2]);
    expect([schoolDayBefore('2026-12-14'), schoolDayBefore('2026-12-15'), weekId('2026-12-20'), weekId('2026-12-14')]).toEqual(['2026-12-11', '2026-12-14', '2026-12-14', '2026-12-14']);
    expect(nextStep(withCoins(0))).toEqual({ kind: 'save', maker: 0, short: 15 });
    // James's shop: 9 cauldrons, 3 herb gardens, 208 coins. A herb garden 96 coins away beats a cauldron bought now.
    expect(nextStep({ ...withCoins(208, { kinds: 2 }), owned: [9, 3, 0, 0, 0, 0, 0, 0, 0, 0], magic: 60 })).toMatchObject({ kind: 'save', maker: 1 });
    expect(parseShop({ coins: -5, owned: [3, 'x', 1e9], brew: 99 }, T0)).toMatchObject({ coins: 0, owned: [3, 0, 500, 0, 0, 0, 0, 0, 0, 0], brew: QUICK_BREWS.length });
    expect(coinWords(950)).toBe('950');
    expect(coinWords(12_400)).toBe('12,400');
    expect(coinWords(3_400_000)).toBe('3.4 million');
    expect(coinWords(1_250_000_000)).toBe('1.25 billion');
  });

  it('the wizard and rare bubbles visit now and then; his challenge pays 7x speed for 30 s at once, and a miss costs nothing', () => {
    const shop = { ...withCoins(0), owned: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
    const first = T0 + WIZARD_FIRST * 1000;
    expect(wizardHere(shop, first - 1)).toBe(false);
    expect(wizardHere(shop, first + (WIZARD_STAY - 1) * 1000)).toBe(true);
    expect(wizardHere(shop, first + WIZARD_STAY * 1000)).toBe(false);
    expect(wizardHere(shop, first + WIZARD_EVERY * 1000)).toBe(true); // missed him: he comes back
    expect(wizardPrize(shop)).toBeCloseTo(Math.max(speed(shop) * WIZARD_SECONDS, 90));
    const won = wizardAnswer(shop, first, true);
    expect(won.prize).toBe(wizardPrize(shop));
    expect(won.shop.coins).toBeCloseTo(won.prize);
    expect(wizardHere(won.shop, first + 1000)).toBe(false); // he leaves once asked
    const missed = wizardAnswer(shop, first, false);
    expect(missed).toMatchObject({ prize: 0, shop: { coins: 0 } });
    // Rare bubbles: each comes about 1 in its odds, the rarer the bigger the prize, and the book keeps count and first day.
    expect([0, 0.1, 0.5, 0.99].map(rollRare)).toEqual([RARE_BUBBLES.length - 1, -1, -1, -1]);
    expect(rollRare(0.099)).toBe(0);
    expect(rollRare(0.0049)).toBe(RARE_BUBBLES.findIndex((b) => b.odds === 200));
    let seen = 0;
    for (let k = 0; k < 20_000; k++) if (rareTier('seed', k) >= 0) seen++;
    expect(seen / 20_000).toBeGreaterThan(0.08);
    expect(seen / 20_000).toBeLessThan(0.12);
    expect(rarePrize(shop, 1)).toBeGreaterThan(rarePrize(shop, 0));
    let book = findBubble(shop, 2, '2026-12-03');
    book = findBubble(book, 2, '2026-12-04');
    expect([book.found[2], book.foundOn[2], bookCount(book)]).toEqual([2, '2026-12-03', 1]);
    expect(parseShop(JSON.parse(JSON.stringify(openNewShop({ ...book, allTime: 1e12 })!)), T0).found[2]).toBe(2); // kept through a new shop
    // Crazy bubbles stack x2, x4 ... x16 while they last, then everything is back to normal; they open more rare chances.
    let spells = popCrazy([], T0);
    spells = popCrazy(spells, T0 + 30_000);
    expect([crazyLevelAt(spells, T0 + 10_000), crazyLevelAt(spells, T0 + 40_000), crazyLevelAt(spells, T0 + 95_000)]).toEqual([2, 4, 1]);
    for (let i = 0; i < 5; i++) spells = popCrazy(spells, T0 + 40_000);
    expect([popCrazy([], T0, 60, 4)[0].level, popCrazy(popCrazy([], T0, 60, 8), T0 + 1000, 60, 8)[1].level]).toEqual([4, 16]); // Crazy time starts higher (James, 20 Dec 2026 NZ)
    expect(crazyLevelAt(spells, T0 + 41_000)).toBe(16);
    const open = (sp: typeof spells, from: number) => Array.from({ length: 96 }, (_, i) => rareChance(from) + i).filter((k) => rareOpen(sp, k)).length;
    expect([open([], T0 + 41_000), open(spells, T0 + 41_000)]).toEqual([6, 96]);
    // Seasonal bubbles (the bauble) only in their months; shiny ones about 1 in 20, 3x the prize, counted in the book.
    const dec = rareChance(Date.UTC(2026, 11, 10));
    const tiers = (from: number) => Array.from({ length: 20_000 }, (_, i) => rareTier('seed', from + i));
    expect(tiers(dec).filter((t) => t === RARE_BUBBLES.length).length).toBeGreaterThan(400);
    expect(tiers(rareChance(T0)).some((t) => t >= RARE_BUBBLES.length)).toBe(false); // January
    const shinies = Array.from({ length: 20_000 }, (_, k) => shinyAt('seed', k)).filter(Boolean).length;
    expect(shinies / 20_000).toBeGreaterThan(0.04);
    expect(shinies / 20_000).toBeLessThan(0.06);
    expect(rarePrize(shop, 4, true)).toBeCloseTo(rarePrize(shop, 4) * SHINY_TIMES);
    const xmas = findBubble(findBubble(book, RARE_BUBBLES.length, '2026-12-10', true), 2, '2026-12-11', true);
    expect([xmas.seasonFound[0], xmas.seasonFoundOn[0], xmas.shiny[RARE_BUBBLES.length], xmas.shiny[2], bookCount(xmas)]).toEqual([1, '2026-12-10', 1, 1, 1]);
    // A rush: makers at 3x full speed for 30 s (magic or not); popping again adds 30 s. Streak bubbles grow with the streak.
    const still = { ...shop, magic: 0, slowUsed: SLOW_CAP };
    const rushed = popRush(popRush(still, T0), T0 + 10_000);
    expect(rushed.rushUntil - rushed.rushFrom).toBe(60_000);
    expect(advance(rushed, T0 + 120_000).coins).toBeCloseTo(speed(shop) * RUSH_TIMES * 60);
    expect(streakPrize(shop, 10)).toBeCloseTo(2 * streakPrize(shop, 5));
    // Bubble charms (docs/plans/potion-bubbles/CHARMS.md): finds add up, a shiny counts 3, chance charms stop at 2x.
    const finds = (tier: number, n: number, shiny = 0) => ({ found: RARE_BUBBLES.map((_, i) => (i === tier ? n : 0)), shiny: ALL_BUBBLES.map((_, i) => (i === tier ? shiny : 0)) });
    expect(speed({ ...shop, ...finds(0, 10, 1) }) / speed(shop)).toBeCloseTo(1 + 0.002 * 12);
    const tierOf = (kind: string) => CHARMS.findIndex((c) => c.kind === kind);
    expect([chanceCharm(finds(tierOf('crazy'), 4), 'crazy'), chanceCharm(finds(tierOf('crazy'), 100), 'crazy'), chanceCharm(finds(tierOf('crazy'), 100), 'lucky')]).toEqual([1.2, 2, 1]);
    expect([magicCap(finds(tierOf('magic'), 2)), rushSeconds(finds(tierOf('rush'), 1))]).toEqual([MAGIC_CAP + 120, 33]);
    expect(wizardPrize({ ...shop, ...finds(tierOf('wizard'), 2) })).toBeCloseTo(wizardPrize(shop) * 1.5);
    const lucky = (boost: number) => Array.from({ length: 20_000 }, (_, k) => specialAt('seed', 'lucky', k, boost)).filter(Boolean).length;
    expect(lucky(2) / lucky(1)).toBeGreaterThan(1.8);
    expect(Array.from({ length: 20_000 }, (_, k) => rareTier('seed', k, 2)).filter((t) => t >= 0).length / seen).toBeGreaterThan(1.8);
    // A question or menu pauses a rush: the paused time sells at the usual speed, then the rest of the rush comes.
    const rshop = { ...withCoins(0), owned: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0], magic: 0, slowUsed: SLOW_CAP };
    const rushed1 = popRush(rshop, T0); // 30 s of rush from T0
    // Opened 10 s into the rush, answered 60 s later, then 60 s more: 30 s of rush in all, nothing else (no magic).
    const paused1 = endPause({ shop: rushed1, paused: 0, openAt: T0 + 10_000 }, T0 + 70_000);
    expect([paused1.shop.rushFrom, paused1.shop.rushUntil, paused1.paused]).toEqual([T0 + 70_000, T0 + 90_000, 60_000]);
    expect(advance(paused1.shop, T0 + 130_000).coins).toBeCloseTo(speed(rshop) * RUSH_TIMES * 30);
    // A buy while still paused (the makers drawer is open) sells the paused time at the usual speed too.
    const mid1 = takeTurn({ ...keptOf(rushed1), openAt: T0 + 10_000 }, { actions: [] }, T0 + 40_000, '2027-01-15');
    if (!mid1.ok) throw new Error('turn');
    const after1 = endPause(mid1.kept, T0 + 70_000);
    expect(advance(after1.shop, T0 + 130_000).coins).toBeCloseTo(speed(rshop) * RUSH_TIMES * 30);
    // Sun gold makes Madam Grizzle's prize bigger too, like every prize.
    const sunny1 = { ...rshop, sun: SUN_UPGRADES.map((u) => (u.id === 'suncoin' ? 2 : 0)) };
    expect(rivalPrize(sunny1) / rivalPrize(rshop)).toBeCloseTo(prizeBoost(sunny1));
  });
});
