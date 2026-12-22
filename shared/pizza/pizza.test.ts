import { expect, it } from 'vitest';
import { makeHandler, MAX_REQUESTS_PER_MINUTE } from '../../supabase/functions/pizza/handler';
import { LADDER } from '../maths/ladder';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
// @ts-expect-error the game's own plain scripts, with no types
import { Blocks, MAX_BLOCKS, starter } from '../../src/games/pizza/city/js/blocks.js';
import { KARTS_TO_WIN, MAX_STASH_BYTES, MIN_FINISH_MS, NEW_SHIFTS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from './config';
// @ts-expect-error the game's own plain scripts, with no types
import { KARTS } from '../../src/games/pizza/city/js/karts.js';
import { memoryServices, type MemoryOptions } from './memoryServices';
import { handlePizza, makeVisitQuestions, type AnswerReply, type LoadReply, type VisitReply } from './server';

// Block City Pizza Dash's one test (the suite's test budget, docs/TESTING.md): questions, visits, saves, the switch and the request checks.
it('makes markable visits for every ladder skill, marks in order and once, counts finishes with a gap, saves by version, obeys the switch and checks requests', async () => {
  {
    for (const skill of LADDER) {
      const focus = { source: 'teacher-class' as const, skills: [skill.id], onlyThese: true, endsAt: null, canChoose: false, own: null };
      const qs = makeVisitQuestions({ facts: [], settings: {}, focus }, seededRandom(`pizza-${skill.id}`));
      expect(qs.length, skill.id).toBe(VISIT_QUESTIONS);
      for (const q of qs) expect(markQuestion(q), skill.id).not.toBeNull();
    }
  }
  {
    const log: NonNullable<MemoryOptions['log']> = { answers: [], points: [] };
    const services = memoryServices({ now: () => Date.UTC(2026, 11, 1), random: seededRandom('pizza-server'), log });
    const call = (player: string, body: Record<string, unknown>) => handlePizza(services, player, body);

    const first = (await call('amy', { type: 'load' })).body as unknown as LoadReply;
    expect([first.enabled, first.visit, first.version]).toEqual([true, null, 0]);
    expect([first.newShifts, first.today]).toEqual([NEW_SHIFTS_A_DAY, '2026-12-01']); // one new player a NZ day

    const visit = (await call('amy', { type: 'start' })).body as unknown as VisitReply;
    expect(visit.questions).toHaveLength(VISIT_QUESTIONS);
    expect(JSON.stringify(visit)).not.toContain('"answer"');
    // Asking again gives the same open visit.
    expect(((await call('amy', { type: 'start' })).body as unknown as VisitReply).seed).toBe(visit.seed);

    const kept = services.data.visits[0].questions;
    const right = (n: number) => markQuestion(kept[n])!.answer;
    // Out of order, another pupil, bad moment: refused.
    expect((await call('amy', { type: 'answer', seed: visit.seed, slot: 1, value: right(1), ms: 900, activity: 'turbo' })).status).toBe(409);
    expect((await call('ben', { type: 'answer', seed: visit.seed, slot: 0, value: right(0), ms: 900, activity: 'turbo' })).status).toBe(409);
    expect((await call('amy', { type: 'answer', seed: visit.seed, slot: 0, value: right(0), ms: 900, activity: 'sprint' })).status).toBe(400);

    const a0 = (await call('amy', { type: 'answer', seed: visit.seed, slot: 0, value: right(0), ms: 900, activity: 'turbo' })).body as unknown as AnswerReply;
    expect([a0.correct, a0.finished]).toEqual([true, false]);
    const twice = (await call('amy', { type: 'answer', seed: visit.seed, slot: 0, value: -1, ms: 900, activity: 'turbo' })).body as unknown as AnswerReply;
    expect([twice.correct, twice.again]).toEqual([true, true]);
    const wrong = (await call('amy', { type: 'answer', seed: visit.seed, slot: 1, value: right(1) + 1, ms: 900, activity: 'rescue' })).body as unknown as AnswerReply;
    expect([wrong.correct, wrong.answer]).toEqual([false, right(1)]);

    let last: AnswerReply | null = null;
    for (let n = 2; n < VISIT_QUESTIONS; n++) {
      last = (await call('amy', { type: 'answer', seed: visit.seed, slot: n, value: right(n), ms: 900, activity: 'star' })).body as unknown as AnswerReply;
    }
    expect([last?.finished, last?.points]).toEqual([true, VISIT_POINTS + VISIT_QUESTIONS - 1]);
    expect(log.points).toEqual([{ player: 'amy', points: VISIT_POINTS + VISIT_QUESTIONS - 1, once: `pizza:${visit.seed}` }]);
    expect(log.answers).toHaveLength(VISIT_QUESTIONS);
    expect(log.answers[1].answers[0]).toMatchObject({ correct: false, given: right(1) + 1 });

    const after = (await call('amy', { type: 'load' })).body as unknown as LoadReply;
    expect(after.tallies).toEqual({ turbo: 1, rescue: 0, star: VISIT_QUESTIONS - 2, kart: 0, visits: 1, days: 1, finishes: 0, finishDays: 0 });
    expect(after.visit).toBeNull();
    const next = (await call('amy', { type: 'start' })).body as unknown as VisitReply;
    expect(next.seed).not.toBe(visit.seed);
  }
  {
    let t = Date.UTC(2026, 11, 1);
    const services = memoryServices({ now: () => t });
    const finish = async () => (await handlePizza(services, 'amy', { type: 'finish' })).body.counted;
    expect(await finish()).toBe(true);
    t += 5_000;
    expect(await finish()).toBe(false);
    t += MIN_FINISH_MS;
    expect(await finish()).toBe(true);
    t += 86_400_000;
    expect(await finish()).toBe(true);
    const tallies = ((await handlePizza(services, 'amy', { type: 'load' })).body as unknown as LoadReply).tallies;
    expect([tallies.finishes, tallies.finishDays]).toEqual([3, 2]);
  }
  {
    const services = memoryServices();
    const call = (body: Record<string, unknown>) => handlePizza(services, 'amy', body);
    expect((await call({ type: 'save', version: 0, stash: { text: 'a' } })).body).toEqual({ version: 1 });
    const stale = await call({ type: 'save', version: 0, stash: { text: 'b' } });
    expect([stale.status, stale.body.version]).toEqual([409, 1]);
    expect((await call({ type: 'save', version: 1, stash: { text: 'x'.repeat(70_000) } })).status).toBe(400);
    expect((await call({ type: 'save', version: 1, stash: [1, 2] })).status).toBe(400);
    expect((await call({ type: 'save', version: 1, stash: { notText: 1 } })).status).toBe(400);
    expect(((await call({ type: 'load' })).body as unknown as LoadReply).stash).toEqual({ text: 'a' });
  }
  {
    const twice = memoryServices({ settings: () => ({ enabled: true, double: true }) });
    expect(((await handlePizza(twice, 'amy', { type: 'load' })).body as unknown as LoadReply).newShifts).toBe(2 * NEW_SHIFTS_A_DAY);
    const free = memoryServices({ settings: () => ({ enabled: true, unlimited: true }) });
    expect(((await handlePizza(free, 'amy', { type: 'load' })).body as unknown as LoadReply).newShifts).toBeNull();
    const services = memoryServices({ settings: () => ({ enabled: false }) });
    expect((await handlePizza(services, 'amy', { type: 'load' })).body.enabled).toBe(false);
    expect((await handlePizza(services, 'amy', { type: 'start' })).status).toBe(403);
  }
  {
    const handler = makeHandler({ ...memoryServices(), userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
    const post = (who: string | null, raw: string, method = 'POST') =>
      handler(new Request('https://x/pizza', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
    expect((await post(null, '{"type":"load"}')).status).toBe(401);
    expect((await post('nobody', '{"type":"load"}')).status).toBe(401);
    expect((await post('pupil-a', '', 'GET')).status).toBe(405);
    expect((await post('pupil-a', 'not json')).status).toBe(400);
    expect((await post('pupil-a', '{"type":"start"}')).status).toBe(200);
    for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await post('pupil-b', '{"type":"load"}');
    expect((await post('pupil-b', '{"type":"load"}')).status).toBe(429);
  }
  {
    // My City comes back from its text as it was built, and a full one fits the save.
    expect(new Blocks(starter()).text()).toBe(starter());
    const full = new Blocks();
    for (let n = 0; n < 900; n++) full.add({ x: (n % 30) - 15, y: Math.floor(n / 30), z: 3, what: n % 9 });
    expect(full.pieces.size).toBe(MAX_BLOCKS);
    expect(full.text().length).toBeLessThan(MAX_STASH_BYTES / 2);
    expect(KARTS).toHaveLength(KARTS_TO_WIN + 1);
  }
});
