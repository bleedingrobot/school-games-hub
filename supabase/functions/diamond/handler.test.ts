import { expect, it } from 'vitest';
import { markQuestion, type MathsContext } from '../../../shared/maths/serverQuestions';
import { botLevel } from '../../../shared/diamond/bot';
import { playLevel } from '../../../shared/diamond/engine';
import { memoryServices, type MemoryOptions } from '../../../shared/diamond/memoryServices';
import { newPlayer } from '../../../shared/diamond/progress';
import { literacyFocus } from '../../../shared/literacy/pack';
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

  // Polish! at the Jeweller's Bench: made and marked here, once each, answers never sent first, recorded for the maths records.
  const bench = setup();
  const { services } = bench;
  services.data.players['pupil-j'] = { player: { ...newPlayer(), coins: 30, lifetime: { ...newPlayer().lifetime, pouch: { quartz: 5 } } }, version: 1 };
  expect((await bench.send('pupil-j', { action: 'polish', piece: 'quartz-ring' })).status).toBe(400); // not made yet
  expect((await bench.send('pupil-j', { action: 'craft', piece: 'quartz-ring' })).body.player).toMatchObject({ coins: 10, lifetime: { pouch: { quartz: 0 } } });
  expect((await bench.send('pupil-j', { action: 'craft', piece: 'jade-bangle' })).status).toBe(400);
  const polish = (await bench.send('pupil-j', { action: 'polish', piece: 'quartz-ring' })).body;
  expect(polish.questions).toHaveLength(3);
  expect(JSON.stringify(polish)).not.toMatch(/"answer"|factKey/);
  const right = (slot: number) => markQuestion(services.data.players['pupil-j'].player.polish!.questions![slot])!.answer;
  const at2 = { action: 'polish', piece: 'quartz-ring' };
  expect((await bench.send('pupil-j', { ...at2, slot: 0, value: right(0) })).body).toMatchObject({ correct: true, sparkles: 1 });
  expect((await bench.send('pupil-j', { ...at2, slot: 0, value: right(0) })).status).toBe(400); // once only
  expect((await bench.send('pupil-j', { ...at2, slot: 1, value: right(1) + 1 })).body).toMatchObject({ correct: false, sparkles: 1 });
  // Picked up again (a closed pop-up) for free, with the same questions and marks.
  expect((await bench.send('pupil-j', at2)).body).toMatchObject({ questions: polish.questions, marks: [true, false, null] });
  const last = (await bench.send('pupil-j', { ...at2, slot: 2, value: right(2) })).body;
  await literacyChecks();
  expect(last.player.polish).not.toHaveProperty('questions');
  expect(bench.log.answers.map((x) => x.once)).toEqual([0, 1, 2].map((n) => `diamond-polish:${services.data.players['pupil-j'].player.polish!.id}:${n}`));
  expect((await bench.send('pupil-j', { action: 'wearJewel', piece: 'quartz-ring' })).body.player.jewelWorn).toBe('quartz-ring');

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
  await petServerChecks();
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


/** Literacy (run inside the marking test, for the test budget): no answer sent first, why when wrong, lit: keys, kept questions swapped only unanswered. */
async function literacyChecks() {
  let literacy = false;
  const { send, services, log, rightAnswer } = setup({ maths: () => (literacy ? { facts: [], focus: literacyFocus(), settings: {} } : TIMES_TABLES) });
  const made = { ...newPlayer(), coins: 30, deepest: 5, lifetime: { ...newPlayer().lifetime, bestLevel: 5, pouch: { quartz: 5 } } };
  services.data.players['pupil-l'] = { player: made, version: 1 };
  await send('pupil-l', { action: 'craft', piece: 'quartz-ring' });
  await send('pupil-l', { action: 'polish', piece: 'quartz-ring' });
  await send('pupil-l', { action: 'hatch', kind: 'kiwi' });
  const sums = (await send('pupil-l', { action: 'treat' })).body;
  literacy = true;
  const polish = (await send('pupil-l', { action: 'polish', piece: 'quartz-ring' })).body;
  const treat = (await send('pupil-l', { action: 'treat' })).body;
  expect(treat.seed).not.toBe(sums.seed);
  expect(treat.player.lifetime.treatDays).toBe(1);
  for (const q of [...polish.questions, ...treat.questions]) expect(q.literacy).toBeTruthy();
  expect(JSON.stringify([polish.questions, treat.questions])).not.toMatch(/"end"|"answer"|lit:/);
  const wrong = await send('pupil-l', { action: 'answer', seed: treat.seed, slot: 0, value: rightAnswer(treat.seed, 0) + 1 });
  expect(wrong.body.end).toBeTruthy();
  const right = await send('pupil-l', { action: 'answer', seed: treat.seed, slot: 1, value: rightAnswer(treat.seed, 1) });
  expect(right.body).not.toHaveProperty('end');
  expect(log.answers.at(-1)!.answers[0].key).toMatch(/^lit:/);
  // One answered: they stay, whatever is picked.
  literacy = false;
  expect((await send('pupil-l', { action: 'treat' })).body.seed).toBe(treat.seed);
}

/** Dig Pets on the server (run inside the replay test, for the test budget): hatch, Treat Time marked here, and the pet's powers in the replay. */
async function petServerChecks() {
  const { send, services, rightAnswer, goodDrops, nextDay } = setup();
  // A pupil who has passed level 5 has an egg; one who hasn't can't hatch.
  expect((await send('pupil-n', { action: 'hatch', kind: 'kiwi' })).status).toBe(400);
  const base = newPlayer();
  services.data.players['pupil-p'] = { player: { ...base, deepest: 5, stars: base.stars.map((_, i) => (i < 5 ? 1 : 0)), lifetime: { ...base.lifetime, bestLevel: 5, plays: 9 } }, version: 1 };
  expect((await send('pupil-p', { action: 'treat' })).body.error).toBe('Hatch a pet first.');
  expect((await send('pupil-p', { action: 'hatch', kind: 'dragon' })).status).toBe(400);
  expect((await send('pupil-p', { action: 'hatch', kind: 'kiwi' })).body.player.petActive).toBe('kiwi');
  expect((await send('pupil-p', { action: 'hatch', kind: 'weta' })).status).toBe(400);

  // Treat Time: 5 questions with no answers sent, marked here once each (+10 right, +2 wrong), once a day.
  const treat = (await send('pupil-p', { action: 'treat' })).body;
  expect(treat.questions).toHaveLength(5);
  expect(JSON.stringify(treat.questions)).not.toMatch(/"answer"|factKey/);
  const right = await send('pupil-p', { action: 'answer', seed: treat.seed, slot: 0, value: rightAnswer(treat.seed, 0) });
  expect(right.body).toMatchObject({ correct: true, xp: 10 });
  const wrong = await send('pupil-p', { action: 'answer', seed: treat.seed, slot: 1, value: rightAnswer(treat.seed, 1) + 1 });
  expect(wrong.body).toMatchObject({ correct: false, xp: 2 });
  expect(wrong.body.player.lifetime.pets.kiwi.xp).toBe(12);
  expect((await send('pupil-p', { action: 'answer', seed: treat.seed, slot: 1, value: rightAnswer(treat.seed, 1) })).status).toBe(400);
  // Coming back today carries on with the same questions; a treat is never a dig.
  const back = (await send('pupil-p', { action: 'treat' })).body;
  expect(back.seed).toBe(treat.seed);
  expect(back.marks).toEqual([true, false, null, null, null]);
  expect((await send('pupil-p', { action: 'levelEnd', seed: treat.seed, drops: [], finish: null })).body).toMatchObject({ code: 'gone' });

  // A go with the pet: its level is kept with the go and the replay uses it (+3 s needs level 3, so give it 250 XP).
  services.data.players['pupil-p'].player.lifetime.pets!.kiwi!.xp = 900;
  const go = (await send('pupil-p', { action: 'levelStart', level: 3, boosts: [] })).body;
  expect(go.pet).toBe(5);
  // Starting a go closes Treat Time: the rest of today's treats are gone.
  expect((await send('pupil-p', { action: 'treat' })).body).toMatchObject({ code: 'done' });
  const played = botLevel(3, go.seed, [], STEADY, makeRandom(7), false, go.field, 5);
  const end = (await send('pupil-p', { action: 'levelEnd', seed: go.seed, drops: played.drops, finish: null })).body;
  expect(end.result).toEqual(playLevel({ level: 3, seed: go.seed, field: go.field, drops: played.drops, finish: null, marks: go.questions.map(() => false), pet: 5 }));
  expect(end.petXp).toBe(end.result.passed ? 10 : 3);
  // A worn 3-sparkle jewel too (Jeweller's Bench): kept with the go beside the pet, and the replay pays both perks (+15%).
  const pp = services.data.players['pupil-p'].player;
  services.data.players['pupil-p'].player = { ...pp, jewelWorn: 'quartz-ring', lifetime: { ...pp.lifetime, jewels: { 'quartz-ring': { sparkles: 3, date: '2026-12-17' } } } };
  const go2 = (await send('pupil-p', { action: 'levelStart', level: 2, boosts: [] })).body;
  expect([go2.pet, go2.jewel, go2.player.goPerks]).toEqual([5, true, { seed: go2.seed, pet: 5, jewel: true }]);
  const played2 = botLevel(2, go2.seed, [], STEADY, makeRandom(8), false, go2.field, 5, true);
  const end2 = (await send('pupil-p', { action: 'levelEnd', seed: go2.seed, drops: played2.drops, finish: null })).body;
  expect(end2.result).toEqual(playLevel({ level: 2, seed: go2.seed, field: go2.field, drops: played2.drops, finish: null, marks: go2.questions.map(() => false), pet: 5, jewel: true }));
  expect(end2.result.perkCoins).toBe(Math.floor((end2.result.banked * 15) / 100));
  // A pupil with no pet: no pet kept, nothing extra sent.
  nextDay();
  const plain = (await send('pupil-n', { action: 'levelStart', level: 1, boosts: [] })).body;
  expect(plain).not.toHaveProperty('pet');
  expect(plain.player).not.toHaveProperty('goPerks');
  const plainDrops = goodDrops(1, plain.seed, plain.starter);
  expect((await send('pupil-n', { action: 'levelEnd', seed: plain.seed, drops: plainDrops.drops, finish: null })).body.petXp).toBe(0);
}
