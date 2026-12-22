import { describe, expect, it } from 'vitest';
import { BUILDINGS, CROPS, FAIR_LEVEL, FAIR_STALLS, HEARTS_AT, ORDERS_PER_DAY, PLACES, RAIN_MAX, RAIN_PER_RIGHT, SLOW_CAP, SLOW_SPEED, levelOrders } from './config';
import { act, advance, ordersLeftToday, applyActions, growthBetween, makeOrder, newFarm, orderCoins, orderPool, parseActions, parseFarm, perks, placeDone, rightAnswer, sellPrice, type Farm } from './engine';
import { handleHollow } from './handle';
import { memoryServices } from './memoryServices';
import type { MathsFocus } from '../maths/focus';

const T0 = Date.UTC(2026, 11, 17, 0, 0, 0);

describe('Harvest Hollow rules', () => {
  it('grows faster in the rain (stored up to RAIN_MAX), refuses what can’t be done, and makes fair repeatable orders', () => {
    {
    expect(growthBetween(T0, T0 + 10_000, T0 + 20_000)).toBeCloseTo(10);
    expect(growthBetween(T0, T0 + 100_000, T0)).toBeCloseTo(100 * SLOW_SPEED);
    expect(growthBetween(T0, T0 + (SLOW_CAP + 5000) * 1000, T0)).toBeCloseTo(SLOW_CAP * SLOW_SPEED);
    let f = newFarm(T0, 'seed');
    f = rightAnswer(f, T0);
    expect(f.rainUntil).toBe(T0 + RAIN_PER_RIGHT * 1000);
    for (let i = 0; i < 40; i++) f = rightAnswer(f, T0);
    expect(f.rainUntil).toBe(T0 + RAIN_MAX * 1000);
    // A carrot planted now is ripe after its grow time of rain.
    const carrot = CROPS.find((c) => c.id === 'carrot')!;
    const planted = act({ ...f, coins: 100 }, { t: 'plant', plot: 2, crop: 'carrot' }) as Farm;
    expect(advance(planted, T0 + carrot.grow * 1000).plots[2].grown).toBe(carrot.grow);
    }
    {
    const f = newFarm(T0, 'seed');
    expect(act(f, { t: 'harvest', plot: 3 })).toBeNull();
    expect(act(f, { t: 'plant', plot: 3, crop: 'rose' })).toBeNull();
    expect(act({ ...f, coins: 0 }, { t: 'plant', plot: 3, crop: 'wheat' })).toBeNull();
    expect(act(f, { t: 'fill', slot: 0 })).toBeNull();
    expect(act(f, { t: 'build', id: 'bakery' })).toBeNull();
    expect(parseActions([{ t: 'sell', item: 'gold', n: 1 }])).toBeNull();
    // Harvest the two ripe wheat plots, then the barn has 4 wheat and XP.
    const r = applyActions(f, [{ t: 'harvest', plot: 0 }, { t: 'harvest', plot: 1 }, { t: 'harvest', plot: 0 }]);
    expect(r.done).toBe(2);
    expect(r.farm.barn.wheat).toBe(4);
    expect(r.farm.harvested).toBe(4);
    }
    {
    const f = newFarm(T0, 'abc');
    expect(makeOrder(f, 5)).toEqual(makeOrder(f, 5));
    const o = f.orders[0]!;
    const rich: Farm = { ...f, barn: Object.fromEntries(Object.entries(o.items).map(([k, n]) => [k, n + 1])) };
    const filled = act(rich, { t: 'fill', slot: 0 }) as Farm;
    expect(filled.coins).toBe(f.coins + o.coins);
    expect(filled.ordersDone).toBe(1);
    expect(filled.orders[0]).not.toBeNull();
    expect(filled.orders[0]!.n).not.toBe(o.n);
    expect(ordersLeftToday(filled, T0)).toBe(ORDERS_PER_DAY - 1);
    // The day's last order is used up: no more until the next NZ day.
    const used: Farm = { ...rich, day: filled.day, dayOrders: ORDERS_PER_DAY };
    expect(act(used, { t: 'fill', slot: 0 })).toBeNull();
    expect(ordersLeftToday(used, T0 + 86_400_000)).toBe(ORDERS_PER_DAY);
    // A broken save reads as a fresh farm; a good one survives a round trip.
    expect(parseFarm(null, T0, 's').plots).toHaveLength(6);
    expect(parseFarm(JSON.parse(JSON.stringify(filled)), T0, 's')).toEqual(filled);
    }
  });
});

describe('Fix the Valley and the big farm', () => {
  it('takes deliveries up to what a place needs, turns its perk on for good, and asks for orders as well as XP from level 20', () => {
    const bridge = PLACES.find((p) => p.id === 'bridge')!;
    let f: Farm = { ...newFarm(T0, 's'), level: 6, best: 6, coins: 1000, barn: { wheat: 70, corn: 40, egg: 12 } };
    expect(act({ ...f, level: 5 }, { t: 'give', place: 'bridge', item: 'wheat', n: 1 })).toBeNull();
    expect(act(f, { t: 'give', place: 'bridge', item: 'wheat', n: bridge.needs.wheat + 1 })).toBeNull();
    expect(act(f, { t: 'give', place: 'bridge', item: 'rose', n: 1 })).toBeNull();
    for (const [item, n] of Object.entries(bridge.needs)) f = act(f, { t: 'give', place: 'bridge', item, n }) as Farm;
    expect(placeDone(f, 'bridge')).toBe(true);
    expect(f.coins).toBe(1000 - bridge.needs.coins);
    expect(f.barn.wheat).toBe(70 - bridge.needs.wheat);
    expect(sellPrice(f, 'rose')).toBe(121);
    expect(parseFarm(JSON.parse(JSON.stringify(f)), T0, 's')).toEqual(f);
    // Every place can be finished: its things can be grown or made by the time it opens, and every perk does something.
    for (const p of PLACES) {
      const pool = orderPool({ ...f, level: p.level, buildings: Object.fromEntries(BUILDINGS.map((b) => [b.id, []])) });
      for (const item of Object.keys(p.needs)) if (item !== 'coins') expect(pool, `${p.id} needs ${item}`).toContain(item);
      expect(perks({ valley: { [p.id]: { ...p.needs } } })).not.toEqual(perks({ valley: {} }));
    }
    // Level 20 waits for its orders, then the kept XP counts.
    const ripe = { crop: 'rose', grown: 1500 };
    let big: Farm = { ...newFarm(T0, 's'), level: 20, best: 20, xp: 1299, plots: [ripe] };
    big = act(big, { t: 'harvest', plot: 0 }) as Farm;
    expect(big.level).toBe(20);
    expect((act({ ...big, lvOrders: levelOrders(20), plots: [ripe] }, { t: 'harvest', plot: 0 }) as Farm).level).toBe(21);
    // A save from before levels 21 to 40 carries on.
    expect(parseFarm({ ...big, lvOrders: undefined, valley: undefined }, T0, 's')).toMatchObject({ level: 20, lvOrders: 0, valley: {} });
  });
});

describe('Friends, golden crops and the fair', () => {
  it('gives hearts for orders, finds golden crops the same way every time, and pays each ribbon once in its own week', () => {
    // The second order for someone is their first heart, with a gift.
    const f = newFarm(T0, 's');
    const o = f.orders[0]!;
    const ready: Farm = { ...f, barn: { ...o.items }, friends: { [o.who]: HEARTS_AT[0] - 1 } };
    const loved = act(ready, { t: 'fill', slot: 0 }) as Farm;
    expect(loved.hearts).toBe(1);
    expect(loved.coins).toBeGreaterThan(f.coins + o.coins);
    expect(orderCoins({ ...f, friends: { [o.who]: 20 } }, o)).toBeGreaterThan(o.coins);
    // About one rose plot in 25 hides a golden one.
    const pickMany = () => {
      let g: Farm = { ...newFarm(T0, 'gold'), level: 16, best: 16 };
      for (let i = 0; i < 1000; i++) g = act({ ...g, plots: [{ crop: 'rose', grown: 1500 }] }, { t: 'harvest', plot: 0 }) as Farm;
      return g;
    };
    const g = pickMany();
    expect(g.golden).toEqual(pickMany().golden);
    expect(g.golden.rose).toBeGreaterThan(20);
    expect(g.golden.rose).toBeLessThan(65);
    // The fair opens at its level, keeps its stalls all week, and starts again on Monday.
    const wed = Date.UTC(2027, 1, 10, 0, 0, 0);
    let v = advance({ ...newFarm(wed - 1000, 'fair'), level: FAIR_LEVEL, best: FAIR_LEVEL }, wed);
    const week = v.fair!.week;
    expect(week).toBe('2027-02-08');
    expect(new Set(v.fair!.stalls.map((s) => s.item)).size).toBe(FAIR_STALLS);
    expect(advance(v, wed + 3 * 86_400_000).fair).toEqual(v.fair);
    const { item, goals } = v.fair!.stalls[0];
    v = { ...v, barn: { [item]: 500 } };
    expect(act(v, { t: 'show', week: '2027-02-01', stall: 0, n: 1 })).toBeNull();
    const some = act(v, { t: 'show', week, stall: 0, n: goals[0] }) as Farm;
    expect(some.coins).toBeGreaterThan(v.coins);
    const more = act(some, { t: 'show', week, stall: 0, n: 1 }) as Farm;
    expect(more.coins).toBe(some.coins);
    const blue = act(more, { t: 'show', week, stall: 0, n: goals[2] - goals[0] - 1 }) as Farm;
    expect(blue.blue).toBe(1);
    expect(act(blue, { t: 'show', week, stall: 0, n: 1 })).toBeNull();
    expect(parseFarm(JSON.parse(JSON.stringify(blue)), wed, 'fair')).toEqual(blue);
    expect(advance(blue, wed + 5 * 86_400_000).fair!.week).toBe('2027-02-15');
  });
});

describe('Harvest Hollow server', () => {
  const facts = () => [];
  it('refuses a class with the game off, marks answers (right brings rain + tip, wrong or too quick nothing), and works out the farm itself', async () => {
    {
    const off = memoryServices({ enabled: () => false, now: () => T0 });
    expect((await handleHollow(off, 'p1', { type: 'load' })).status).toBe(403);

    let now = T0;
    const s = memoryServices({ now: () => now, facts });
    const loaded = await handleHollow(s, 'p1', { type: 'load' });
    expect(loaded.status).toBe(200);
    const q = loaded.body.question as { slot: number };
    expect(JSON.stringify(loaded.body)).not.toContain('"answer"');
    now += 5000;
    const wrong = await handleHollow(s, 'p1', { type: 'act', version: loaded.body.version, answer: { slot: q.slot, value: -12345 } });
    expect(wrong.status).toBe(200);
    expect((wrong.body.marked as { correct: boolean }).correct).toBe(false);
    expect((wrong.body.farm as Farm).rainUntil).toBeLessThanOrEqual(now);
    // The same slot again is refused (only the first answer counts).
    const again = await handleHollow(s, 'p1', { type: 'act', version: wrong.body.version, answer: { slot: q.slot, value: 1 } });
    expect(again.status).toBe(409);
    }
    {
    // A focus picked after the batch was made is used the next time the farm opens (James, 18 Dec 2026 NZ).
    let focus: MathsFocus | undefined;
    const s = memoryServices({ now: () => T0, facts, focus: () => focus });
    const first = await handleHollow(s, 'p3', { type: 'load' });
    const same = await handleHollow(s, 'p3', { type: 'load' });
    expect(s.data.players.p3.row.batch?.seed).toBeDefined();
    const seed = s.data.players.p3.row.batch!.seed;
    expect((same.body.question as { slot: number }).slot).toBe((first.body.question as { slot: number }).slot);
    focus = { source: 'student', skills: ['tables-7'], onlyThese: true, endsAt: null, canChoose: true, own: null, ladder: { on: false, placed: null, placement: null, furthest: null } };
    await handleHollow(s, 'p3', { type: 'load' });
    const batch = s.data.players.p3.row.batch!;
    expect(batch.seed).not.toBe(seed);
    expect(batch.list.every((q) => q.skill === 'times-tables' || q.skill === 'division')).toBe(true);
    }
    {
    let now = T0;
    const s = memoryServices({ now: () => now, facts });
    const loaded = await handleHollow(s, 'p2', { type: 'load' });
    const answerOf = () => {
      const row = s.data.players.p2.row;
      const list = (row.batch as { list: { answer?: number; parts: string[] }[] }).list;
      return list[row.slot as number];
    };
    const { markQuestion } = await import('../maths/serverQuestions');
    const quick = await handleHollow(s, 'p2', { type: 'act', version: loaded.body.version, answer: { slot: 0, value: markQuestion(answerOf() as never)!.answer } });
    expect((quick.body.marked as { quick: boolean; correct: boolean }).quick).toBe(true);
    expect((quick.body.farm as Farm).rainUntil).toBeLessThanOrEqual(now);
    now += 4000;
    const right = await handleHollow(s, 'p2', { type: 'act', version: quick.body.version, answer: { slot: 1, value: markQuestion(answerOf() as never)!.answer } });
    const m = right.body.marked as { correct: boolean; tip: number };
    expect(m.correct).toBe(true);
    expect(m.tip).toBeGreaterThan(0);
    expect((right.body.farm as Farm).rainUntil).toBe(now + RAIN_PER_RIGHT * 1000);
    }
    {
    let now = T0;
    const s = memoryServices({ now: () => now, facts });
    const loaded = await handleHollow(s, 'p3', { type: 'load' });
    now += 1000;
    const r = await handleHollow(s, 'p3', { type: 'act', version: loaded.body.version, actions: [{ t: 'harvest', plot: 0 }, { t: 'harvest', plot: 4 }, { t: 'sell', item: 'wheat', n: 2 }] });
    expect(r.body.done).toBe(2);
    expect((r.body.farm as Farm).coins).toBe(20 + 2 * 2);
    expect((await handleHollow(s, 'p3', { type: 'act', version: loaded.body.version, actions: [] })).status).toBe(409);
    }
  });
});
