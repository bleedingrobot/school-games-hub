import { expect, it } from 'vitest';
import { makeHandler, MAX_REQUESTS_PER_MINUTE } from '../../supabase/functions/fruit/handler';
import { LADDER } from '../maths/ladder';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import { LEVELS_PER_SPEED, NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from './config';
import { memoryServices, type MemoryOptions } from './memoryServices';
import { handleFruit, makeVisitQuestions, type AnswerReply, type LoadReply, type VisitReply } from './server';

// Fruit Slice Party's server test (the suite's test budget, docs/TESTING.md): questions, visits, saves, the switch and the request checks.
it('makes markable visits for every ladder skill, marks in order and once, saves by version, obeys the switch and checks requests', async () => {
  {
    for (const skill of LADDER) {
      const focus = { source: 'teacher-class' as const, skills: [skill.id], onlyThese: true, endsAt: null, canChoose: false, own: null };
      const qs = makeVisitQuestions({ facts: [], settings: {}, focus }, seededRandom(`fruit-${skill.id}`));
      expect(qs.length, skill.id).toBe(VISIT_QUESTIONS);
      for (const q of qs) expect(markQuestion(q), skill.id).not.toBeNull();
    }
  }
  {
    const log: NonNullable<MemoryOptions['log']> = { answers: [], points: [] };
    const services = memoryServices({ now: () => Date.UTC(2026, 11, 1), random: seededRandom('fruit-server'), log });
    const call = (player: string, body: Record<string, unknown>) => handleFruit(services, player, body);

    const first = (await call('amy', { type: 'load' })).body as unknown as LoadReply;
    expect([first.enabled, first.visit, first.version]).toEqual([true, null, 0]);
    expect([first.newLevels, first.today]).toEqual([NEW_LEVELS_A_DAY, '2026-12-01']); // 3 new levels a NZ day

    const visit = (await call('amy', { type: 'start' })).body as unknown as VisitReply;
    expect(visit.questions).toHaveLength(VISIT_QUESTIONS);
    expect(JSON.stringify(visit)).not.toContain('"answer"');
    // Asking again gives the same open visit.
    expect(((await call('amy', { type: 'start' })).body as unknown as VisitReply).seed).toBe(visit.seed);

    const kept = services.data.visits[0].questions;
    const right = (n: number) => markQuestion(kept[n])!.answer;
    // Out of order, another pupil, bad moment: refused.
    expect((await call('amy', { type: 'answer', seed: visit.seed, slot: 1, value: right(1), ms: 900, activity: 'bomb' })).status).toBe(409);
    expect((await call('ben', { type: 'answer', seed: visit.seed, slot: 0, value: right(0), ms: 900, activity: 'bomb' })).status).toBe(409);
    expect((await call('amy', { type: 'answer', seed: visit.seed, slot: 0, value: right(0), ms: 900, activity: 'sprint' })).status).toBe(400);

    const a0 = (await call('amy', { type: 'answer', seed: visit.seed, slot: 0, value: right(0), ms: 900, activity: 'bomb' })).body as unknown as AnswerReply;
    expect([a0.correct, a0.finished]).toEqual([true, false]);
    const twice = (await call('amy', { type: 'answer', seed: visit.seed, slot: 0, value: -1, ms: 900, activity: 'bomb' })).body as unknown as AnswerReply;
    expect([twice.correct, twice.again]).toEqual([true, true]);
    const wrong = (await call('amy', { type: 'answer', seed: visit.seed, slot: 1, value: right(1) + 1, ms: 900, activity: 'extra' })).body as unknown as AnswerReply;
    expect([wrong.correct, wrong.answer]).toEqual([false, right(1)]);

    let last: AnswerReply | null = null;
    for (let n = 2; n < VISIT_QUESTIONS; n++) {
      last = (await call('amy', { type: 'answer', seed: visit.seed, slot: n, value: right(n), ms: 900, activity: 'blade' })).body as unknown as AnswerReply;
    }
    expect([last?.finished, last?.points]).toEqual([true, VISIT_POINTS + VISIT_QUESTIONS - 1]);
    expect(log.points).toEqual([{ player: 'amy', points: VISIT_POINTS + VISIT_QUESTIONS - 1, once: `fruit:${visit.seed}` }]);
    expect(log.answers).toHaveLength(VISIT_QUESTIONS);
    expect(log.answers[1].answers[0]).toMatchObject({ correct: false, given: right(1) + 1 });

    const after = (await call('amy', { type: 'load' })).body as unknown as LoadReply;
    expect(after.tallies).toEqual({ bomb: 1, extra: 0, boost: 0, blade: VISIT_QUESTIONS - 2, visits: 1, days: 1 });
    expect(after.visit).toBeNull();
    const next = (await call('amy', { type: 'start' })).body as unknown as VisitReply;
    expect(next.seed).not.toBe(visit.seed);
  }
  {
    const services = memoryServices();
    const call = (body: Record<string, unknown>) => handleFruit(services, 'amy', body);
    expect((await call({ type: 'save', version: 0, stash: { text: 'a' } })).body).toEqual({ version: 1 });
    const stale = await call({ type: 'save', version: 0, stash: { text: 'b' } });
    expect([stale.status, stale.body.version]).toEqual([409, 1]);
    expect((await call({ type: 'save', version: 1, stash: { text: 'x'.repeat(160_000) } })).status).toBe(400);
    expect((await call({ type: 'save', version: 1, stash: [1, 2] })).status).toBe(400);
    expect((await call({ type: 'save', version: 1, stash: { notText: 1 } })).status).toBe(400);
    expect(((await call({ type: 'load' })).body as unknown as LoadReply).stash).toEqual({ text: 'a' });
  }
  {
    const twice = memoryServices({ settings: () => ({ enabled: true, double: true }) });
    expect(((await handleFruit(twice, 'amy', { type: 'load' })).body as unknown as LoadReply).newLevels).toBe(2 * NEW_LEVELS_A_DAY);
    const free = memoryServices({ settings: () => ({ enabled: true, unlimited: true }) });
    expect(((await handleFruit(free, 'amy', { type: 'load' })).body as unknown as LoadReply).newLevels).toBeNull();
    const services = memoryServices({ settings: () => ({ enabled: false }) });
    expect((await handleFruit(services, 'amy', { type: 'load' })).body.enabled).toBe(false);
    expect((await handleFruit(services, 'amy', { type: 'start' })).status).toBe(403);
  }
  {
    const handler = makeHandler({ ...memoryServices(), userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
    const post = (who: string | null, raw: string, method = 'POST') =>
      handler(new Request('https://x/fruit', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
    expect((await post(null, '{"type":"load"}')).status).toBe(401);
    expect((await post('nobody', '{"type":"load"}')).status).toBe(401);
    expect((await post('pupil-a', '', 'GET')).status).toBe(405);
    expect((await post('pupil-a', 'not json')).status).toBe(400);
    expect((await post('pupil-a', '{"type":"start"}')).status).toBe(200);
    for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await post('pupil-b', '{"type":"load"}');
    expect((await post('pupil-b', '{"type":"load"}')).status).toBe(429);
  }
});

// The levels (James, 21 Dec 2026): 10 at each speed, getting gently harder, opening in order, Expert far gentler than the original's.
it('has 10 levels at each speed that get gently harder and open in order', async () => {
  // @ts-expect-error the game's own JavaScript (public/fruit) has no types
  const rules = (await import('../../public/fruit/src/game-rules.js')) as {
    DIFFICULTIES: Record<string, { speedId: string; number: number; targetScore: number; speed: number; bombChance: number; maxGroup: number }>;
    levelOpen(id: string, won: string[]): boolean;
    nextLevel(id: string): string | null;
  };
  const all = Object.values(rules.DIFFICULTIES);
  expect(all).toHaveLength(3 * LEVELS_PER_SPEED);
  for (let i = 1; i < all.length; i++) {
    const [a, b] = [all[i - 1], all[i]];
    if (a.speedId !== b.speedId) continue;
    expect(b.speed).toBeGreaterThanOrEqual(a.speed);
    expect(b.bombChance).toBeGreaterThanOrEqual(a.bombChance);
    expect(b.targetScore).toBeGreaterThan(a.targetScore);
  }
  const hardest = rules.DIFFICULTIES['hard-10'];
  expect(hardest.speed).toBeLessThan(1.28); // the original Expert: 1.28 speed, 12% bombs, 4 fruit a throw
  expect(hardest.bombChance).toBeLessThan(0.12);
  expect(hardest.maxGroup).toBeLessThan(4);
  expect(rules.levelOpen('easy-1', [])).toBe(true);
  expect(rules.levelOpen('easy-2', [])).toBe(false);
  expect(rules.levelOpen('easy-2', ['easy-1'])).toBe(true);
  expect(rules.levelOpen('medium-1', ['easy-4'])).toBe(false);
  expect(rules.levelOpen('medium-1', ['easy-5'])).toBe(true);
  expect(rules.nextLevel('easy-10')).toBeNull();
});
