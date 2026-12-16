import { expect, it } from 'vitest';
import { markQuestion, type MathsContext } from '../../../shared/maths/serverQuestions';
import { botLevel } from '../../../shared/diamond/bot';
import { playLevel } from '../../../shared/diamond/engine';
import { memoryServices, type MemoryOptions } from '../../../shared/diamond/memoryServices';
import { newPlayer } from '../../../shared/diamond/progress';
import { makeRandom } from '../../../shared/diamond/random';
import { makeHandler } from './handler';

// Diamond Drop's server tests (docs/TESTING.md: the game has 8 tests in all; these are the 3 fairness ones).

const TIMES_TABLES: MathsContext = { facts: [], settings: {} };
/** A careful bot that never gets a question right (so its marks match a pupil who answered nothing). */
const STEADY = { wobble: 0, choice: 1, maths: 0 };

function setup(over: MemoryOptions = {}) {
  let clock = Date.UTC(2026, 10, 2, 22);
  let seed = 0.1;
  const log = { answers: [], points: [] } as NonNullable<MemoryOptions['log']>;
  const services = memoryServices({ maths: () => TIMES_TABLES, now: () => clock, random: () => (seed += 0.137) % 1, log, ...over });
  const handler = makeHandler({ ...services, userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
  const send = async (who: string | null, body: object) => {
    const res = await handler(new Request('https://x/diamond', {
      method: 'POST', headers: who ? { Authorization: `Bearer ${who}` } : {}, body: JSON.stringify(body),
    }));
    return { status: res.status, body: (await res.json()) as Record<string, any> };
  };
  /** The right answer to a Hold on! question, read from the server's own store (as only the server can). */
  const rightAnswer = (seed: number, slot: number) => markQuestion(services.data.levels.find((l) => l.seed === seed)!.questions[slot])!.answer;
  /** A good level's drops for this seed, from a bot playing the same engine. */
  const goodDrops = (level: number, seed: number, starter: boolean, field = seed) => botLevel(level, seed, [], STEADY, makeRandom(7), starter, field);
  return { send, log, services, rightAnswer, goodDrops, nextDay: () => (clock += 86_400_000) };
}

it('marks Hold on! answers itself, once each, and says nothing of the answers first', async () => {
  const { send, log, rightAnswer } = setup();
  expect((await send(null, { action: 'load' })).status).toBe(401);
  const start = (await send('pupil-a', { action: 'levelStart', level: 1, boosts: [] })).body;
  expect(start.questions.length).toBeGreaterThan(0);
  // The browser is never sent an answer.
  expect(JSON.stringify(start.questions)).not.toMatch(/"answer"|factKey/);

  const at = { action: 'answer', seed: start.seed };
  const wrong = await send('pupil-a', { ...at, slot: 0, value: rightAnswer(start.seed, 0) + 1, ms: 3000 });
  expect(wrong.body).toEqual({ correct: false, answer: rightAnswer(start.seed, 0) });
  expect((await send('pupil-a', { ...at, slot: 0, value: rightAnswer(start.seed, 0) })).status).toBe(400); // once only
  expect((await send('pupil-a', { ...at, slot: 1, value: rightAnswer(start.seed, 1) })).body).toMatchObject({ correct: true });
  expect((await send('pupil-a', { ...at, slot: 99, value: 1 })).status).toBe(400);
  // Both marked answers were recorded for the maths records, each with its own once-key.
  expect(log.answers.map((a) => [a.answers[0].correct, a.once])).toEqual([[false, `diamond:${start.seed}:0`], [true, `diamond:${start.seed}:1`]]);

  // With the teacher's switch off, nothing happens.
  const off = setup({ enabled: () => false });
  expect((await off.send('pupil-a', { action: 'levelStart', level: 1, boosts: [] })).body).toMatchObject({ code: 'game-off' });
});

it('refuses another pupil’s level, and ends a level only once', async () => {
  const { send, rightAnswer, goodDrops, log, services } = setup();
  const start = (await send('pupil-a', { action: 'levelStart', level: 1, boosts: [] })).body;
  const { drops } = goodDrops(1, start.seed, start.starter);
  // Pupil b can neither answer pupil a's questions nor end pupil a's level.
  expect((await send('pupil-b', { action: 'answer', seed: start.seed, slot: 0, value: rightAnswer(start.seed, 0) })).status).toBe(409);
  expect((await send('pupil-b', { action: 'levelEnd', seed: start.seed, drops, finish: null })).status).toBe(409);
  expect((await send('pupil-b', { action: 'load' })).body.player.deepest).toBe(0);

  const first = await send('pupil-a', { action: 'levelEnd', seed: start.seed, drops, finish: null });
  expect(first.body.result.passed).toBe(true);
  const again = await send('pupil-a', { action: 'levelEnd', seed: start.seed, drops, finish: null });
  expect(again.body).toMatchObject({ code: 'ended' });
  expect(log.points).toEqual([{ player: 'pupil-a', points: first.body.points, once: `diamond:${start.seed}` }]);
  // Leaving a go unfinished, or pressing Leave (a go run out without a pass), digs the same field again: no rerolling
  // rare gems. Only a passed go (or one that caught its rare gem or a monster) digs a new one.
  expect(start.field).toBe(start.seed);
  const left = (await send('pupil-a', { action: 'levelStart', level: 1, boosts: [] })).body;
  const back = (await send('pupil-a', { action: 'levelStart', level: 1, boosts: [] })).body;
  expect(back.seed).not.toBe(left.seed);
  expect(back.field).toBe(left.field);
  const timedOut = await send('pupil-a', { action: 'levelEnd', seed: back.seed, drops: [], finish: null });
  expect(timedOut.body.result).toEqual(playLevel({ level: 1, seed: back.seed, field: left.field, drops: [], finish: null, marks: [] }));
  const afterLeave = (await send('pupil-a', { action: 'levelStart', level: 1, boosts: [] })).body;
  expect(afterLeave.field).toBe(left.field);
  const passedGo = goodDrops(1, afterLeave.seed, afterLeave.starter, afterLeave.field);
  expect((await send('pupil-a', { action: 'levelEnd', seed: afterLeave.seed, drops: passedGo.drops, finish: null })).body.result.passed).toBe(true);
  expect((await send('pupil-a', { action: 'levelStart', level: 1, boosts: [] })).body.field).not.toBe(left.field);
  // Level 2 is a new level: it waits for tomorrow (New Zealand date), then opens.
  expect((await send('pupil-a', { action: 'levelStart', level: 2, boosts: [] })).body).toMatchObject({ code: 'not-open' });
  // The Gem Book's one-time note (a Fablet Rose taken back): noteSeen clears it.
  services.data.players['pupil-c'] = { player: { ...newPlayer(), note: { kind: 'roseRemoved', resets: 12 } }, version: 1 };
  expect((await send('pupil-c', { action: 'load' })).body.player.note).toEqual({ kind: 'roseRemoved', resets: 12 });
  expect((await send('pupil-c', { action: 'noteSeen' })).body.player.note).toBeUndefined();
  expect((await send('pupil-c', { action: 'load' })).body.player.note).toBeUndefined();
});

it('saves what its own replay says, never a total the browser sends', async () => {
  const { send, goodDrops, nextDay } = setup();
  const start = (await send('pupil-a', { action: 'levelStart', level: 1, boosts: [] })).body;
  const { drops } = goodDrops(1, start.seed, start.starter);
  const end = await send('pupil-a', {
    action: 'levelEnd', seed: start.seed, drops, finish: null,
    coins: 99_999, result: { passed: true, stars: 3, coins: 99_999 }, level: 10, boosts: ['luckyCharm'],
  });
  const replay = playLevel({ level: 1, seed: start.seed, drops, finish: null, boosts: [], marks: start.questions.map(() => false), starter: start.starter });
  expect(end.body.result).toEqual(replay);
  const saved = (await send('pupil-a', { action: 'load' })).body.player;
  expect(saved.coins).toBe(replay.coins);
  expect(saved.deepest).toBe(1);

  // Boosts are paid for on the server, from the saved coins.
  nextDay();
  const tooDear = await send('pupil-a', { action: 'levelStart', level: 2, boosts: ['strongWinch', 'luckyCharm', 'extraTime', 'rockBlaster'] });
  expect(tooDear.status).toBe(400);
  expect((await send('pupil-a', { action: 'levelStart', level: 2, boosts: ['luckyCharm', 'luckyCharm'] })).status).toBe(400);
  // Burrow Boss: Grumble's fight (level 101) is locked until the Heart Diamond; then 12 Strike! questions, no boosts, and the
  // server's replay of the fight decides the win, the chest and the Boss Hall.
  {
    const { send, services, rightAnswer } = setup();
    expect((await send('pupil-b', { action: 'levelStart', level: 101, boosts: [] })).body).toMatchObject({ code: 'not-open' });
    expect((await send('pupil-b', { action: 'levelStart', level: 105, boosts: [] })).status).toBe(400);
    const me = services.data.players['pupil-b'] ?? { player: newPlayer(), version: 1 };
    services.data.players['pupil-b'] = { ...me, player: { ...me.player, deepest: 10, lifetime: { ...me.player.lifetime, found: 1, bestLevel: 10 } } };
    expect((await send('pupil-b', { action: 'levelStart', level: 101, boosts: ['extraTime'] })).status).toBe(400);
    const go = (await send('pupil-b', { action: 'levelStart', level: 101, boosts: [] })).body;
    expect(go.questions).toHaveLength(12);
    expect(go.player.fields?.['101']).toBeUndefined();
    for (let slot = 0; slot < 12; slot++) await send('pupil-b', { action: 'answer', seed: go.seed, slot, value: rightAnswer(go.seed, slot) });
    const { drops } = botLevel(101, go.seed, [], { wobble: 0, choice: 1, maths: 1 }, makeRandom(3));
    const end = (await send('pupil-b', { action: 'levelEnd', seed: go.seed, drops, finish: null })).body;
    expect(end.result.passed).toBe(true);
    expect(end.boss).toMatchObject({ id: 'grumble', won: true, counted: true, first: true });
    expect(end.coins).toBe(100);
    expect(end.player.lifetime.bosses.grumble.wins).toBe(1);
    expect(end.player.owned).toContain('mole-paw');
  }
  // Quest Game Coins pouch: opened on load.
  {
    const { services } = setup();
    const calls: Array<[string, number]> = [];
    let waiting = 75;
    const handler = makeHandler({
      ...services,
      userIdFor: async (t) => t,
      async openPouches(player, version) {
        calls.push([player, version]);
        const mine = services.data.players[player];
        if (!waiting || !mine || mine.version !== version) return null;
        mine.player.coins += waiting;
        mine.version++;
        const amount = waiting;
        waiting = 0;
        return { amount, version: mine.version };
      },
    });
    const send = async (who: string, body: object) => {
      const res = await handler(new Request('https://x/diamond', { method: 'POST', headers: { Authorization: `Bearer ${who}` }, body: JSON.stringify(body) }));
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (await res.json()) as Record<string, any>;
    };
    // Never played: nothing to open into.
    expect(await send('pupil-new', { action: 'load' })).not.toHaveProperty('pouch');
    expect(calls).toEqual([]);
    services.data.players['pupil-a'] = { player: { ...services.data.players['pupil-new']?.player ?? newPlayer(), coins: 10 }, version: 3 };
    const first = await send('pupil-a', { action: 'load' });
    expect(calls).toEqual([['pupil-a', 3]]);
    expect(first.pouch).toEqual({ amount: 75 });
    expect(first.player.coins).toBe(85);
    expect(services.data.players['pupil-a'].version).toBe(4);
    // Nothing more waiting: unchanged and no message.
    const second = await send('pupil-a', { action: 'load' });
    expect(second).not.toHaveProperty('pouch');
    expect(second.player.coins).toBe(85);
    expect(calls[1]).toEqual(['pupil-a', 4]);
  }
});

