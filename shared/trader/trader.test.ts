import { describe, expect, it } from 'vitest';
import {
  RUN_MAX_DAMAGE,
  START_CREDITS,
} from './config';
import { emptyPlan, runPlan } from './plan';
import { bankSize, junkRun, settleRun } from './flight';
import { gateOptions } from './questions';
import { makeGalaxy } from './galaxy';
import { acceptDeal, settleCustoms } from './encounter';
import { fightRound, settleFight, startFight, useItem } from './fight';
import { buy, buyShip, buySpecial, buyTank, netWorth, newTrader, paidEach, paintShip, refuel, sell, sellStored, swapShip, tankOf, tradeInValue, type Trader } from './state';
import { SHIPS } from './config';
import { encounterFor } from './encounter';
import { laserPower } from './fight';

const galaxy = makeGalaxy('test-season');




describe('trading', () => {
  const start = newTrader(galaxy, 1);

  it('buys and sells with the right money, a sharp-trader discount helps, and what you paid keeps in step with the hold', () => {
    const line = start.market.find((m) => m.buy > 0 && m.stock > 2)!;
    const plain = buy(start, line.good, 2);
    const sharp = buy(start, line.good, 2, 200);
    if (!plain.ok || !sharp.ok) throw new Error('should buy');
    expect(plain.state.credits).toBe(START_CREDITS - line.buy * 2);
    // A right answer must leave MORE money: 2% of the cost, rounded up.
    expect(sharp.state.credits).toBe(START_CREDITS - line.buy * 2 + Math.ceil((line.buy * 2 * 200) / 10_000));
    expect(sharp.state.credits).toBeGreaterThan(plain.state.credits);
    // The whole plan, both ways, as the server runs it.
    const rich: Trader = { ...start, credits: 100_000, market: start.market.map((m) => (m.good === line.good ? { ...m, buy: 100, sell: 90, stock: 50 } : m)) };
    const order = emptyPlan();
    order[line.good] = 10;
    const bought = runPlan(rich, order, 200);
    if (!bought.ok) throw new Error(bought.reason);
    expect([bought.out.spent, bought.out.state.credits]).toEqual([980, 99_020]);
    order[line.good] = -10;
    const soldPlan = runPlan(bought.out.state, order, 100);
    expect(soldPlan.ok && soldPlan.out.earned).toBe(909);
    expect(plain.state.market[line.good].stock).toBe(line.stock - 2);
    expect(plain.state.cargo[line.good]).toBe(2);
    expect(start.credits).toBe(START_CREDITS);

    // What you paid (H.3): a buy adds its cost, a part sale takes off its average share, and every other way cargo
    // goes (customs, pirates, the escape pod, a friendly trader) keeps it in step. Old saves don't know.
    const g = line.good;
    const t: Trader = { ...start, credits: 100_000, market: start.market.map((m) => (m.good === g ? { ...m, buy: 10, sell: 30, stock: 50 } : m)) };
    const ok = (r: ReturnType<typeof buy>): Trader => (r.ok ? r.state : (() => { throw new Error(r.reason); })());
    let s = ok(buy(ok(buy(t, g, 3)), g, 1));
    expect([s.cargo[g], s.paid?.[g], paidEach(s, g)]).toEqual([4, 40, 10]);
    s = ok(sell(s, g, 1));
    expect([s.cargo[g], s.paid?.[g]]).toEqual([3, 30]);
    const deal = acceptDeal(s, { kind: 'trader', good: g, qty: 2, sells: true, price: 25, fair: 30 })!;
    expect([deal.cargo[g], deal.paid?.[g], paidEach(deal, g)]).toEqual([5, 80, 16]);
    expect(acceptDeal(deal, { kind: 'trader', good: g, qty: 5, sells: false, price: 30, fair: 30 })!.paid?.[g]).toBe(0);
    expect(settleCustoms(deal, [g]).state.paid?.[g]).toBe(0);
    const fight = { outcome: 'robbed', hull: 5, tier: 0 } as unknown as Parameters<typeof settleFight>[1];
    const robbed = settleFight(deal, fight);
    expect(robbed.paid?.[g]).toBe(Math.round((80 * robbed.cargo[g]) / 5));
    expect(settleFight(deal, { ...fight, outcome: 'destroyed' }).paid?.every((p) => p === 0)).toBe(true);
    const old = { ...s, paid: undefined };
    expect(paidEach(old, g)).toBeNull();
    const after = ok(sell(ok(buy(old, g, 1)), g, 4));
    expect([paidEach(after, g), after.paid?.[g]]).toEqual([null, 0]);
    expect(paidEach(ok(buy(after, g, 2)), g)).toBe(10);

    // Fuel tank expanders: bought in order (+5 ... +30), the new room starts empty, they count in the trade-in, and
    // they come off with the ship (a new ship or the escape pod).
    const yard = galaxy.planets.find((p) => p.tech >= 7)!;
    let k: Trader = { ...start, location: yard.id, credits: 100_000 };
    for (let i = 1; i <= 6; i++) k = ok(buyTank(galaxy, k));
    expect([k.tank, tankOf(k), k.fuel, k.credits]).toEqual([6, 50, 20, 100_000 - 4750]);
    expect(buyTank(galaxy, k).ok).toBe(false);
    expect(ok(refuel(k, 100)).fuel).toBe(50);
    expect(tradeInValue(k)).toBe(tradeInValue(start) + Math.floor(4750 * 0.6));
    expect(tankOf(ok(buyShip(galaxy, k, 2)))).toBe(17);
    expect(tankOf(settleFight(k, { ...fight, outcome: 'destroyed' }))).toBe(20);
    const low = galaxy.planets.find((p) => p.tech === 4 || p.tech === 5)!;
    expect(buyTank(galaxy, { ...start, location: low.id, credits: 100_000, tank: 3 }).ok).toBe(false);

    // Gear-shop specials (F.5): one of each, used up in the fight they're used in (the capacitor is kept), gone with the
    // escape pod. A Decoy takes a whole shot; a perfect block blocks it all, but only every other round.
    let sp = ok(buySpecial(galaxy, k, 'decoy'));
    sp = ok(buySpecial(galaxy, sp, 'capacitor'));
    expect(buySpecial(galaxy, sp, 'decoy').ok).toBe(false);
    expect(bankSize(sp)).toBe(3);
    const f0 = startFight({ ...sp, weapons: [0] }, 2, 'items');
    const decoyed = useItem(sp, f0, 'decoy')!;
    expect(useItem(sp, decoyed, 'decoy')).toBeNull();
    const r1 = fightRound(sp, decoyed, 'shield', false);
    expect(r1.hull + r1.shield).toBe(f0.hull + f0.shield);
    expect(settleFight(sp, { ...r1, outcome: 'won' }).specials).toEqual(['capacitor']);
    expect(settleFight(sp, { ...r1, outcome: 'destroyed' }).specials).toBeUndefined();
    const p1 = fightRound(sp, f0, 'shield', false, true);
    const p2 = fightRound(sp, p1, 'shield', false, true);
    expect([p1.hull + p1.shield, p1.perfectAt]).toEqual([f0.hull + f0.shield, 0]);
    expect(p2.hull + p2.shield).toBeLessThan(p1.hull + p1.shield);

    // The junk run (F.1): the same plan from the same seed, gates clear of rocks, and the server's caps: hull lost at most
    // RUN_MAX_DAMAGE and never below 1, crates no more than the run had or the hold can take.
    const plan = junkRun('seed', 5, true);
    expect(junkRun('seed', 5, true)).toEqual(plan);
    expect([plan.gates.length, junkRun('seed', 0, true).gates.length, junkRun('seed', 0, false).gates.length]).toEqual([3, 2, 0]);
    expect(plan.rocks.every((r) => plan.gates.every((g) => Math.abs(g - r.at) >= 1700))).toBe(true);
    const runner: Trader = { ...start, hull: 25 };
    const smash = settleRun(runner, plan, [false], 999, 999);
    expect([smash.hullLost, smash.crates]).toEqual([RUN_MAX_DAMAGE, plan.crates.length]);
    expect(settleRun({ ...runner, hull: 3 }, plan, [], 999, 0).state.hull).toBe(1);
    expect(settleRun(runner, plan, [true, true, true], 0, 0).hullLost).toBe(0);
    expect(gateOptions({ answer: 7.5, factKey: 'x', parts: ['a'] } as never, () => 0.3)).toBeNull();

    // The Hangar (A.1): keep ships, swap and sell them, paint them, and the new ships' perks.
    const t0: Trader = { ...start, location: yard.id, credits: 100_000 };
    const dragonfly = SHIPS.findIndex((s) => s.name === 'Dragonfly');
    const stag = SHIPS.findIndex((s) => s.name === 'Stag Beetle');
    const moth = SHIPS.findIndex((s) => s.name === 'Moth');
    const queen = SHIPS.findIndex((s) => s.name === 'Queen Ant');
    // Keep: full price, the old ship waits in the Hangar with its own fuel; trade-in works as before.
    const kept = ok(buyShip(galaxy, { ...t0, fuel: 7 }, stag, true));
    expect([kept.ship, kept.credits, kept.hangar?.map((h) => [h.ship, h.fuel]), kept.fuel]).toEqual([stag, 100_000 - SHIPS[stag].price, [[0, 7]], SHIPS[stag].fuelTank]);
    expect(buyShip(galaxy, kept, 0).ok).toBe(false);
    // Swap: free at a shipyard, the cargo must fit; each ship keeps its own hull, fuel, gear and looks.
    const painted = ok(paintShip(galaxy, kept, 'paint', 'gold'));
    expect(painted.looks).toEqual({ paint: 'gold' });
    expect(paintShip(galaxy, painted, 'paint', 'gold').ok).toBe(false);
    expect(paintShip(galaxy, painted, 'name', 'Poo').ok).toBe(false);
    const swapped = ok(swapShip(galaxy, { ...painted, hull: 99 }, 0));
    expect([swapped.ship, swapped.fuel, swapped.looks, swapped.hangar?.[0].ship, swapped.hangar?.[0].hull, swapped.hangar?.[0].looks]).toEqual([0, 7, undefined, stag, 99, { paint: 'gold' }]);
    expect(netWorth(galaxy, swapped)).toBeGreaterThan(swapped.credits + tradeInValue(swapped));
    const full = { ...painted, cargo: painted.cargo.map((_, i) => (i === 0 ? 20 : 0)) };
    expect(swapShip(galaxy, full, 0).ok).toBe(false);
    const sold = ok(sellStored(galaxy, swapped, 0));
    expect([sold.hangar, sold.credits - swapped.credits]).toEqual([undefined, Math.floor((SHIPS[stag].price * 60) / 100)]);
    // Perks: a Fighter's lasers hit harder; a Sneak meets fewer pirates and customs; the escape pod keeps the Hangar.
    expect(laserPower({ ...kept, weapons: [0, 0] })).toBe(Math.floor(30 * 1.25));
    const meets = (ship: number) => Array.from({ length: 400 }, (_, i) => encounterFor(galaxy, { ...t0, ship, jumpNo: i }, 'sneak')).filter((e) => e.kind === 'pirates' || e.kind === 'customs').length;
    expect(meets(moth)).toBeLessThan(meets(dragonfly) * 0.75);
    expect(settleFight(kept, { outcome: 'destroyed', hull: 0, tier: 0 } as never).hangar?.[0].ship).toBe(0);
    expect(SHIPS[queen].holds).toBe(100);
  });
});

