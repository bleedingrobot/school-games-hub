import { expect, it } from 'vitest';
import { memoryServices, type MemoryOptions } from '../../../shared/potion/memoryServices';
import { makeHandler } from './handler';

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
  return { send, log, rightAnswer, wait: (s: number) => { clock += s * 1000; } };
}

it('marks answers on the server, gives coins only for right, unhurried ones, and points once per 3 right a day', async () => {
  const { send, log, rightAnswer, wait } = setup();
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
  for (let i = 0; i < 10; i++) {
    wait(3);
    v = (await send('pupil-a', { type: 'act', version: v.version, answer: { slot: v.question.slot, value: rightAnswer('pupil-a') } })).body;
  }
  expect(v.shop.coins).toBe(60); // 10 right × the smallest burst of 6
  expect(v.rightToday).toBe(10);
  expect(log.points.map((p) => p.once)).toEqual(['potion-right:2026-11-30:1', 'potion-right:2026-11-30:2', 'potion-right:2026-11-30:3']);
  // Popping a bubble restarts the question's clock: looking round the shop first isn't thinking time.
  wait(30);
  v = (await send('pupil-a', { type: 'act', version: v.version, open: true })).body;
  wait(0.5);
  r = (await send('pupil-a', { type: 'act', version: v.version, answer: { slot: v.question.slot, value: rightAnswer('pupil-a') } })).body;
  expect(r.marked).toMatchObject({ correct: true, quick: true });
  expect(log.answers).toHaveLength(13); // every answer goes to the maths records, wrong and too-quick ones too
});

it('stops at 100 right answers a day, and opens again the next NZ day', async () => {
  const { send, rightAnswer, wait } = setup();
  let v = (await send('pupil-a', { type: 'load' })).body;
  for (let i = 0; i < 100; i++) {
    wait(3);
    v = (await send('pupil-a', { type: 'act', version: v.version, answer: { slot: v.question.slot, value: rightAnswer('pupil-a') } })).body;
  }
  expect(v.rightToday).toBe(100);
  wait(3);
  const full = await send('pupil-a', { type: 'act', version: v.version, answer: { slot: v.question.slot, value: rightAnswer('pupil-a') } });
  expect(full).toMatchObject({ status: 429, body: { code: 'day-full' } });
  // Buying still works, and tomorrow the bubbles are back.
  expect((await send('pupil-a', { type: 'act', version: v.version, actions: [] })).status).toBe(200);
  wait(24 * 3600);
  v = (await send('pupil-a', { type: 'load' })).body;
  expect(v.rightToday).toBe(0);
  wait(3);
  expect((await send('pupil-a', { type: 'act', version: v.version, answer: { slot: v.question.slot, value: rightAnswer('pupil-a') } })).body.marked).toMatchObject({ correct: true });
});

it('does buys in order and refuses what it can’t afford, keeps the shop working while closed, and stops a stale tab', async () => {
  const { send, rightAnswer, wait, log } = setup();
  let v = (await send('pupil-a', { type: 'load' })).body;
  for (let i = 0; i < 3; i++) {
    wait(2);
    v = (await send('pupil-a', { type: 'act', version: v.version, answer: { slot: v.question.slot, value: rightAnswer('pupil-a') } })).body;
  }
  expect(v.shop.coins).toBe(18);
  // A cauldron (15) can be bought, a second one (17.25) can't (3 coins left), and a herb garden isn't open until a cauldron is owned.
  const bought = (await send('pupil-a', { type: 'act', version: v.version, actions: [{ buy: 0, n: 1 }, { buy: 0, n: 1 }] })).body;
  expect(bought).toMatchObject({ done: 1, shop: { owned: [1, 0, 0, 0, 0, 0, 0, 0], kinds: 1 } });
  // Closed for the night: full speed while the magic lasts (3 × 30 s less the 4 s between answers), then 1% speed for at most 8 hours.
  wait(24 * 3600);
  const morning = (await send('pupil-a', { type: 'load' })).body;
  expect(morning.shop.coins).toBeCloseTo(bought.shop.coins + 0.3 * (86 + 0.01 * 8 * 3600), 5);
  // The first tab is now behind: its next request is refused and it reloads.
  expect((await send('pupil-a', { type: 'act', version: bought.version, actions: [] })).body.code).toBe('moved');
  expect(log.points.every((p) => p.once.startsWith('potion-right'))).toBe(true); // a first cauldron earns no points
  expect((await send('pupil-a', { type: 'act', version: morning.version, actions: [{ buy: 'x' }] })).status).toBe(400);
});

it('is off when the teacher has it off', async () => {
  const { send } = setup({ enabled: () => false });
  expect((await send('pupil-a', { type: 'load' })).body.code).toBe('game-off');
});
