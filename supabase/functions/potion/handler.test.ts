import { expect, it } from 'vitest';
import { memoryServices, type MemoryOptions } from '../../../shared/potion/memoryServices';
import { literacyFocus } from '../../../shared/literacy/pack';
import { makeHandler } from './handler';
import { EGG_WARMTH, RARE_BUBBLES, SHOP_SPELLS, SUN_UPGRADES } from '../../../shared/potion/config';
import { crazyChance, gamePrize, parseShop, specialAt, type Special } from '../../../shared/potion/engine';

// Potion Shop's server tests: the fairness ones (the rules have their own in shared/potion).

function setup(over: MemoryOptions = {}) {
  let clock = Date.UTC(2026, 10, 30, 0); // 1 pm in NZ
  const log = { points: [], answers: [] } as NonNullable<MemoryOptions['log']>;
  const services = memoryServices({ now: () => clock, log, ...over });
  const handler = makeHandler({ ...services, userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
  const send = async (who: string | null, body: object) => {
    const res = await handler(new Request('https://x/potion', {
      method: 'POST', headers: who ? { Authorization: `Bearer ${who}` } : {}, body: JSON.stringify(body),
    }));
    return { status: res.status, body: (await res.json()) as Record<string, any> };
  };
  /** The right answer to the question the pupil is being asked now (read from the kept batch, as the server does). */
  const rightAnswer = (who: string) => {
    const row = services.data.players[who].row;
    return row.batch!.list[row.slot].answer as number;
  };
  return { send, log, rightAnswer, data: services.data, wait: (s: number) => { clock += s * 1000; } };
}

it('marks answers on the server, gives coins only for right, unhurried ones, points once per 3 right, and 100 right a day at most; literacy ones too', async () => {
  const { send, log, rightAnswer, wait, data } = setup();
  expect((await send(null, { type: 'load' })).status).toBe(401);
  let v = (await send('pupil-a', { type: 'load' })).body;
  expect(v).toMatchObject({ version: 1, shop: { coins: 0 }, question: { slot: 0 } });
  expect(v.question.answer).toBeUndefined(); // the answer never leaves the server

  // Too quick (under 0.8 s after the question came): counted, marked, but no coins.
  let r = (await send('pupil-a', { type: 'act', version: v.version, answer: { slot: 0, value: rightAnswer('pupil-a') } })).body;
  expect(r).toMatchObject({ marked: { correct: true, quick: true }, shop: { coins: 0 } });
  v = r;
  // A wrong answer shows the right one and brings nothing; answering an old slot is refused.
  wait(3);
  r = (await send('pupil-a', { type: 'act', version: v.version, answer: { slot: 1, value: rightAnswer('pupil-a') + 1 } })).body;
  expect(r.marked).toMatchObject({ correct: false });
  expect(r.shop.coins).toBe(0);
  expect((await send('pupil-a', { type: 'act', version: r.version, answer: { slot: 1, value: 1 } })).status).toBe(409);
  v = r;
  // The workshop (docs/plans/potion-more/PLAN.md): the day's first right answer brings the daily gift, each right answer
  // works on the first order (finished, it tips), fills this week's class cauldron.
  const extras: number[] = [];
  const ready: number[] = [];
  const order = v.shop.orders.list[0];
  for (let i = 0; i < 10; i++) {
    wait(3);
    v = (await send('pupil-a', { type: 'act', version: v.version, answer: { slot: v.question.slot, value: rightAnswer('pupil-a') } })).body;
    if (v.giftPaid) extras.push(v.giftPaid.coins);
    if (v.orderReady !== undefined) ready.push(v.orderReady);
    if (i === 0) expect(v.giftPaid).toMatchObject({ run: 1 });
  }
  let left = 10;
  const finished = v.shop.orders.list.filter((o: { need: number }) => (left -= o.need) >= 0).length;
  expect([extras.length, ready.length, v.shop.orders.list[0].done, v.shop.week]).toEqual([1, finished, order.need, { id: '2026-11-30', right: 10 }]);
  expect(v.shop.coins).toBeCloseTo(60 + extras[0]); // 10 right × the smallest burst of 6, and the gift: finished orders wait to be tapped
  // Tapping a finished order collects its tip, once; one not finished can't be collected.
  const before = v.shop.coins;
  v = (await send('pupil-a', { type: 'act', version: v.version, actions: [{ collect: 0 }, { collect: 0 }] })).body;
  expect([v.done, v.shop.orders.list[0].paid, v.shop.coins - before > 100]).toEqual([1, true, true]);
  expect((await send('pupil-a', { type: 'act', version: v.version, actions: [{ collect: 2 }] })).body.done).toBe(0);
  extras.push(v.shop.coins - before);
  // The class cauldron: 30 a pupil, so pupil a alone (one pupil kept) fills it at 30; the prize only once it's full, once.
  expect((await send('pupil-a', { type: 'load' })).body.cauldron).toEqual({ filled: 10, goal: 30, claimed: false });
  v = (await send('pupil-a', { type: 'load' })).body;
  v = (await send('pupil-a', { type: 'act', version: v.version, cauldron: true })).body;
  expect(v.cauldronPaid).toBeUndefined();
  expect(v.shop.coins).toBeCloseTo(60 + extras.reduce((a, b) => a + b, 0));
  (data.players['pupil-a'].row.shop as { week: { right: number } }).week.right = 30;
  v = (await send('pupil-a', { type: 'load' })).body;
  const claims = [(await send('pupil-a', { type: 'act', version: v.version, cauldron: true })).body, (await send('pupil-a', { type: 'act', version: v.version + 1, cauldron: true })).body];
  expect([claims[0].cauldronPaid > 100, claims[0].cauldron, claims[1].cauldronPaid]).toEqual([true, { filled: 30, goal: 30, claimed: true }, undefined]);
  v = claims[1];
  expect(v.rightToday).toBe(10);
  expect(log.points.map((p) => p.once)).toEqual(['potion-right:2026-11-30:1', 'potion-right:2026-11-30:2', 'potion-right:2026-11-30:3']);
  // 10 right in a row (after the wrong one): a streak bubble for 10 floats up; popped once while it's there, it pays.
  expect([v.streak, v.streakBubble?.size]).toEqual([10, 10]);
  wait(1);
  const streakAt = v.streakBubble.at;
  v = (await send('pupil-a', { type: 'act', version: v.version, streakAt: streakAt + 1 })).body;
  expect(v.streakPop).toBeUndefined();
  v = (await send('pupil-a', { type: 'act', version: v.version, streakAt })).body;
  expect(v.streakPop).toBeGreaterThan(80); // 100 s of coins, at least 6 coins per 7 s
  expect(v.streakBubble).toBeNull();
  v = (await send('pupil-a', { type: 'act', version: v.version, streakAt })).body;
  expect(v.streakPop).toBeUndefined(); // once only
  // Popping a bubble restarts the question's clock: looking round the shop first isn't thinking time.
  wait(30);
  v = (await send('pupil-a', { type: 'act', version: v.version, open: true })).body;
  wait(0.5);
  r = (await send('pupil-a', { type: 'act', version: v.version, answer: { slot: v.question.slot, value: rightAnswer('pupil-a') } })).body;
  expect(r.marked).toMatchObject({ correct: true, quick: true });
  expect(log.answers).toHaveLength(13); // every answer goes to the maths records, wrong and too-quick ones too

  // At most 100 right answers a day (another pupil); buying goes on, and the next NZ day opens again.
  v = (await send('pupil-b', { type: 'load' })).body;
  for (let i = 0; i < 100; i++) {
    wait(3);
    v = (await send('pupil-b', { type: 'act', version: v.version, answer: { slot: v.question.slot, value: rightAnswer('pupil-b') } })).body;
  }
  expect(v.rightToday).toBe(100);
  wait(3);
  const full = await send('pupil-b', { type: 'act', version: v.version, answer: { slot: v.question.slot, value: rightAnswer('pupil-b') } });
  expect(full).toMatchObject({ status: 429, body: { code: 'day-full' } });
  // Buying still works, and tomorrow the bubbles are back.
  expect((await send('pupil-b', { type: 'act', version: v.version, actions: [] })).status).toBe(200);
  wait(24 * 3600);
  v = (await send('pupil-b', { type: 'load' })).body;
  expect(v.rightToday).toBe(0);
  wait(3);
  expect((await send('pupil-b', { type: 'act', version: v.version, answer: { slot: v.question.slot, value: rightAnswer('pupil-b') } })).body.marked).toMatchObject({ correct: true });

  // The same for a player on Literacy.
  {
    let literacy = true;
    const { send, log, rightAnswer, wait } = setup({ focus: () => (literacy ? literacyFocus() : undefined) });
    let v = (await send('pupil-a', { type: 'load' })).body;
    expect(v.question.literacy).toBeDefined();
    expect(JSON.stringify(v.question)).not.toMatch(/"end"|"answer"|lit:/);
    wait(3);
    v = (await send('pupil-a', { type: 'act', version: v.version, answer: { slot: 0, value: (rightAnswer('pupil-a') + 1) % 2 } })).body;
    expect(v.marked).toMatchObject({ correct: false, end: { why: expect.any(String) } });
    wait(3);
    v = (await send('pupil-a', { type: 'act', version: v.version, answer: { slot: 1, value: rightAnswer('pupil-a') } })).body;
    expect(log.answers[1].answer).toMatchObject({ correct: true, key: expect.stringMatching(/^lit:/) });
    literacy = false;
    const back = (await send('pupil-a', { type: 'load' })).body;
    expect(back.question).toMatchObject({ slot: 0 });
    expect(back.question.literacy).toBeUndefined();
    expect(back.shop.week).toEqual(v.shop.week);
  }
});

it('does buys in order and refuses what it can’t afford, keeps the shop working while closed, and stops a stale tab', async () => {
  const { send, rightAnswer, wait, log, data } = setup();
  let v = (await send('pupil-a', { type: 'load' })).body;
  (data.players['pupil-a'].row.shop as { giftDay: string }).giftDay = '2026-11-30'; // today's gift taken (it would add coins)
  for (let i = 0; i < 3; i++) {
    wait(2);
    v = (await send('pupil-a', { type: 'act', version: v.version, answer: { slot: v.question.slot, value: rightAnswer('pupil-a') } })).body;
  }
  expect(v.shop.coins).toBe(18);
  // A cauldron (15) can be bought, a second one (17.25) can't (3 coins left), and a herb garden isn't open until a cauldron is owned.
  const bought = (await send('pupil-a', { type: 'act', version: v.version, actions: [{ buy: 0, n: 1 }, { buy: 0, n: 1 }] })).body;
  expect(bought).toMatchObject({ done: 1, shop: { owned: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0], kinds: 1 } });
  // Closed for the night: full speed while the magic lasts (3 × 30 s less the 4 s between answers), then 1% speed for at most 8 hours.
  wait(24 * 3600);
  const morning = (await send('pupil-a', { type: 'load' })).body;
  expect(morning.shop.coins).toBeCloseTo(bought.shop.coins + 0.3 * (86 + 0.01 * 8 * 3600), 5);
  // The first tab is now behind: its next request is refused and it reloads.
  expect((await send('pupil-a', { type: 'act', version: bought.version, actions: [] })).body.code).toBe('moved');
  expect(log.points.every((p) => p.once.startsWith('potion-right'))).toBe(true); // a first cauldron earns no points
  expect((await send('pupil-a', { type: 'act', version: morning.version, actions: [{ buy: 'x' }] })).status).toBe(400);

  // Rare bubbles (docs/plans/potion-bubbles/PLAN.md): the server's list of what floats up when; only a real one, still
  // there, popped once, goes in the book; a right answer to its question pays its prize; a made-up one counts for nothing.
  let w = (await send('pupil-a', { type: 'load' })).body;
  // One still to come, from the Bubble Book's year-round list (seasonal ones are counted in seasonFound instead).
  const rare = (w.rares as { at: number; tier: number }[]).find((x) => x.at > w.serverNow && x.tier < RARE_BUBBLES.length)!;
  expect(rare).toBeDefined();
  expect(w.rares.every((x: { at: number }) => x.at % 10_000 === 0)).toBe(true);
  w = (await send('pupil-a', { type: 'act', version: w.version, open: true, rareAt: rare.at })).body; // not floated up yet
  expect(w.found).toBeUndefined();
  w = (await send('pupil-a', { type: 'act', version: w.version, close: true })).body; // its question closed (the pause ends)
  wait((rare.at - w.serverNow) / 1000 + 3);
  w = (await send('pupil-a', { type: 'act', version: w.version, open: true, rareAt: rare.at + 5000 })).body;
  expect(w.found).toBeUndefined(); // not a time one floats up
  w = (await send('pupil-a', { type: 'act', version: w.version, open: true, rareAt: rare.at })).body;
  expect(w).toMatchObject({ found: { tier: rare.tier, first: true }, rare: rare.tier });
  expect(w.shop.found[rare.tier]).toBe(1);
  expect(w.rares.some((x: { at: number }) => x.at === rare.at)).toBe(false);
  expect((await send('pupil-a', { type: 'act', version: w.version, open: true, rareAt: rare.at })).body.found).toBeUndefined(); // once only
  w = (await send('pupil-a', { type: 'load' })).body;
  wait(2);
  const paid = (await send('pupil-a', { type: 'act', version: w.version, answer: { slot: w.question.slot, value: rightAnswer('pupil-a') } })).body;
  expect(paid.marked.rare).toBeGreaterThan(0);
  expect(paid.rare).toBeNull();
  expect(log.points.filter((p) => p.once.startsWith('potion-bubble'))).toHaveLength(1);
  // One that drifted off can't be popped later.
  const gone = paid.rares.find((x: { at: number }) => x.at > paid.serverNow) as { at: number };
  wait((gone.at - paid.serverNow) / 1000 + 20);
  const late = (await send('pupil-a', { type: 'act', version: paid.version, open: true, rareAt: gone.at })).body;
  expect(late.found).toBeUndefined();

  // Crazy bubbles: a real one, still there, doubles how often rare chances come for a minute; once each; made-up ones do nothing.
  const c = late.crazies.find((at: number) => at > late.serverNow) as number;
  wait((c - late.serverNow) / 1000 + 2);
  let z = (await send('pupil-a', { type: 'act', version: late.version, crazyAt: c + 1000 })).body;
  expect(z.crazyPop).toBeUndefined();
  z = (await send('pupil-a', { type: 'act', version: z.version, crazyAt: c })).body;
  expect(z.crazyPop).toBe(2);
  expect(z.crazy).toHaveLength(1);
  expect((await send('pupil-a', { type: 'act', version: z.version, crazyAt: c })).body.crazyPop).toBeUndefined();
  const inSpell = z.rares.filter((x: { at: number }) => x.at < z.crazy[0].until);
  expect(inSpell.every((x: { at: number }) => x.at % 5000 === 0)).toBe(true);

  // Lucky bubbles: popped, the next right answers pay their burst twice. Rush bubbles: 30 s of makers at 3x, once each.
  z = (await send('pupil-a', { type: 'load' })).body;
  const game = (r: Record<string, any>): number => r.serverNow - r.paused; // bubbles run on game time
  const lk = z.luckies.find((at: number) => at > game(z)) as number;
  wait((lk - game(z)) / 1000 + 2);
  z = (await send('pupil-a', { type: 'act', version: z.version, luckyAt: lk })).body;
  expect([z.luckyPop, z.lucky]).toEqual([5, 5]);
  wait(2);
  z = (await send('pupil-a', { type: 'act', version: z.version, answer: { slot: z.question.slot, value: rightAnswer('pupil-a') } })).body;
  expect(z.marked.lucky).toBeGreaterThan(0);
  expect(z.lucky).toBe(4);
  const rs = z.rushes.find((at: number) => at > game(z)) as number;
  wait((rs - game(z)) / 1000 + 2);
  z = (await send('pupil-a', { type: 'act', version: z.version, rushAt: rs })).body;
  expect(z.rushPop).toBe(30);
  expect(z.shop.rushUntil - z.serverNow).toBe(30_000);
  z = (await send('pupil-a', { type: 'act', version: z.version, rushAt: rs })).body;
  expect(z.rushPop).toBeUndefined();

  // The pause: 40 s with a question open moves game time on 40 s less, and the rush and the wizard wait too.
  const rushEnd = z.shop.rushUntil;
  const pausedBefore = z.paused;
  z = (await send('pupil-a', { type: 'act', version: z.version, open: true })).body;
  wait(40);
  z = (await send('pupil-a', { type: 'act', version: z.version, answer: { slot: z.question.slot, value: rightAnswer('pupil-a') } })).body;
  expect(z.paused - pausedBefore).toBe(40_000);
  expect(z.shop.rushUntil).toBe(rushEnd + 40_000);
  // Closed with no answer, the pause ends at the close.
  z = (await send('pupil-a', { type: 'act', version: z.version, open: true })).body;
  wait(10);
  z = (await send('pupil-a', { type: 'act', version: z.version, close: true })).body;
  wait(10);
  z = (await send('pupil-a', { type: 'act', version: z.version, actions: [] })).body;
  expect(z.paused - pausedBefore).toBe(50_000);

  // Spells (docs/plans/potion-spells/PLAN.md): bought with moonstones. A frozen rare bubble (not yet in the book) waits
  // 2 minutes; the bubble burst pops what floats now, then waits its 10 minutes; the Wizard's call brings him once a day.
  let s = (await send('pupil-s', { type: 'load' })).body;
  data.players['pupil-s'].row.shop.stones = 1_000_000;
  s = (await send('pupil-s', { type: 'load' })).body;
  s = (await send('pupil-s', { type: 'act', version: s.version, actions: [{ spell: 'frost' }, { spell: 'burst' }, { spell: 'call' }] })).body;
  expect(s.shop.spent).toBe(['frost', 'burst', 'call'].reduce((sum, id) => sum + SHOP_SPELLS.find((x) => x.id === id)!.costs[0], 0));
  const cold = s.rares.find((x: { at: number }) => x.at > game(s)) as { at: number; tier: number };
  wait((cold.at - game(s)) / 1000 + 60); // a minute after it floated up: gone without frost, frozen with it
  s = (await send('pupil-s', { type: 'act', version: s.version, open: true, rareAt: cold.at })).body;
  expect(s.found).toMatchObject({ tier: cold.tier, first: true });
  s = (await send('pupil-s', { type: 'act', version: s.version, close: true })).body;
  s = (await send('pupil-s', { type: 'act', version: s.version, burst: true })).body;
  expect(s.burstPop).toBeDefined();
  // One question collects them all: the frozen one still waiting and every rare the burst caught.
  s = (await send('pupil-s', { type: 'act', version: s.version, open: true })).body;
  wait(3);
  s = (await send('pupil-s', { type: 'act', version: s.version, answer: { slot: s.question.slot, value: rightAnswer('pupil-s') } })).body;
  expect(s.marked.rare).toBeGreaterThan(0);
  expect([data.players['pupil-s'].row.rare, data.players['pupil-s'].row.rareQueue]).toEqual([null, []]);
  s = (await send('pupil-s', { type: 'act', version: s.version, burst: true })).body;
  expect(s.burstPop).toBeUndefined(); // not ready again yet
  wait(120); // he may be visiting already: then the call waits (he stays WIZARD_STAY s, then comes every 4 minutes)
  s = (await send('pupil-s', { type: 'act', version: s.version, call: true })).body;
  expect(s.shop.wizardAt).toBe(s.serverNow);
  expect(s.shop.callDay).not.toBe('');
  // Fast fingers (James, 6 Dec 2026 NZ): 30 s of popping, then one question pays for every bubble (at most FAST_MAX).
  s = (await send('pupil-s', { type: 'act', version: s.version, actions: [] })).body;
  const fastAt = (s.fasts as number[]).find((at) => at > game(s))!;
  wait((fastAt - game(s)) / 1000 + 1);
  s = (await send('pupil-s', { type: 'act', version: s.version, fastAt })).body;
  expect([s.fastPop, s.fast.asked]).toEqual([30, false]);
  s = (await send('pupil-s', { type: 'act', version: s.version, fastAt })).body;
  expect(s.fastPop).toBeUndefined(); // once each
  wait(31);
  s = (await send('pupil-s', { type: 'act', version: s.version, open: true, fastBubbles: 999 })).body;
  expect(s.fast.asked).toBe(true);
  wait(3);
  s = (await send('pupil-s', { type: 'act', version: s.version, answer: { slot: s.question.slot, value: rightAnswer('pupil-s') } })).body;
  expect([s.marked.fastBubbles, s.marked.fast > 0, s.fast]).toEqual([450, true, null]) // 15 a second over the 30 s, no lower cap (was 120);
  // Game bubbles (docs/plans/potion-games/PLAN.md): popped once, one game at a time, the score pays once; the egg hatches.
  const bubbleNext = (kind: Special) => {
    const row = data.players['pupil-s'].row;
    const k = crazyChance(game(s)) + 1;
    for (let i = 0; ; i++) if (specialAt(`t${i}`, kind, k)) { row.rareSeed = `t${i}`; row.gamesTaken = {}; return k * 10_000; }
  };
  const hilo = bubbleNext('hilo');
  wait((hilo - game(s)) / 1000 + 1);
  s = (await send('pupil-s', { type: 'act', version: s.version, gameAt: { kind: 'hilo', at: hilo } })).body;
  expect([s.gamePop, s.game]).toEqual(['hilo', 'hilo']);
  expect((await send('pupil-s', { type: 'act', version: s.version, gameAt: { kind: 'hilo', at: hilo } })).body.gamePop).toBeUndefined();
  s = (await send('pupil-s', { type: 'load' })).body;
  s = (await send('pupil-s', { type: 'act', version: s.version, gameEnd: { kind: 'hilo', score: 1 } })).body;
  expect(s.gamePaid).toMatchObject({ kind: 'hilo', score: 1 });
  expect(s.gamePaid.coins).toBe(gamePrize(parseShop(s.shop, s.serverNow), 'hilo', 1));
  expect(s.game).toBeNull();
  expect((await send('pupil-s', { type: 'act', version: s.version, gameEnd: { kind: 'hilo', score: 1 } })).body.gamePaid).toBeUndefined();
  s = (await send('pupil-s', { type: 'load' })).body;
  const egg = bubbleNext('egg');
  wait((egg - game(s)) / 1000 + 1);
  s = (await send('pupil-s', { type: 'act', version: s.version, gameAt: { kind: 'egg', at: egg } })).body;
  expect([s.gamePop, s.game, s.shop.egg.warm]).toEqual(['egg', null, 0]);
  for (let i = 0; i < EGG_WARMTH; i++) {
    s = (await send('pupil-s', { type: 'act', version: s.version, open: true })).body;
    wait(3);
    s = (await send('pupil-s', { type: 'act', version: s.version, answer: { slot: s.question.slot, value: rightAnswer('pupil-s') } })).body;
  }
  expect([s.hatched, s.shop.pets[0], s.shop.egg]).toEqual([0, 1, null]);
  // Sunstone spells on the server: Golden hour once a day, the Dawn bubble on the day's first pop, Sun shower every 10th right.
  (data.players['pupil-s'].row.shop as { sun: number[] }).sun = SUN_UPGRADES.map((u) => (['golden', 'dawn', 'sunshower'].includes(u.id) ? 1 : 0));
  wait(3);
  s = (await send('pupil-s', { type: 'load' })).body;
  wait(3);
  s = (await send('pupil-s', { type: 'act', version: s.version, golden: true })).body;
  wait(3);
  expect([s.goldenPop >= 600, (await send('pupil-s', { type: 'act', version: s.version, golden: true })).body.goldenPop]).toEqual([true, undefined]);
  wait(3);
  s = (await send('pupil-s', { type: 'load' })).body;
  wait(3);
  s = (await send('pupil-s', { type: 'act', version: s.version, open: true })).body;
  expect([RARE_BUBBLES[s.found.tier].odds >= 100, s.rare, s.shop.dawnDay]).toEqual([true, s.found.tier, s.shop.goldenDay]);
  let showers = 0;
  for (let i = 0; i < 10; i++) {
    wait(3);
    s = (await send('pupil-s', { type: 'act', version: s.version, answer: { slot: s.question.slot, value: rightAnswer('pupil-s') } })).body;
    if (s.marked.shower) showers++;
  }
  expect(showers).toBe(1);
});

it('is off when the teacher has it off', async () => {
  const { send } = setup({ enabled: () => false });
  expect((await send('pupil-a', { type: 'load' })).body.code).toBe('game-off');
});
