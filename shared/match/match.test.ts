import { expect, it } from 'vitest';
// @ts-expect-error the game's own plain JavaScript
import { LEVELS } from '../../public/match/src/levels.js';
import { makeHandler, MAX_REQUESTS_PER_MINUTE } from '../../supabase/functions/match/handler';
import { LADDER } from '../maths/ladder';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import { NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from './config';
import { memoryServices, type MemoryOptions } from './memoryServices';
import { handleMatch, makeVisitQuestions, type AnswerReply, type LoadReply, type VisitReply } from './server';

// Musical Match Saga's one test (the suite's test budget, docs/TESTING.md): questions, visits, saves, the switch and the request checks.
it('makes markable visits for every ladder skill, marks in order and once, saves by version, obeys the switch and checks requests', async () => {
  {
    // The game's 40 levels: whole moves and goals, no instrument asked for twice, never more than 4 wanted a move.
    expect(LEVELS).toHaveLength(40);
    for (const level of LEVELS as { moves: number; timer: number; objectives: { symbol: string; count: number }[] }[]) {
      const want = level.objectives.reduce((sum, o) => sum + o.count, 0);
      expect(level.moves > 0 && level.timer > 0 && want / level.moves <= 4).toBe(true);
      expect(new Set(level.objectives.map((o) => o.symbol)).size).toBe(level.objectives.length);
    }
  }
  {
    for (const skill of LADDER) {
      const focus = { source: 'teacher-class' as const, skills: [skill.id], onlyThese: true, endsAt: null, canChoose: false, own: null };
      const qs = makeVisitQuestions({ facts: [], settings: {}, focus }, seededRandom(`match-${skill.id}`));
      expect(qs.length, skill.id).toBe(VISIT_QUESTIONS);
      for (const q of qs) expect(markQuestion(q), skill.id).not.toBeNull();
    }
  }
  {
    const log: NonNullable<MemoryOptions['log']> = { answers: [], points: [] };
    const services = memoryServices({ now: () => Date.UTC(2026, 11, 1), random: seededRandom('match-server'), log });
    const call = (player: string, body: Record<string, unknown>) => handleMatch(services, player, body);

    const first = (await call('amy', { type: 'load' })).body as unknown as LoadReply;
    expect([first.enabled, first.visit, first.version]).toEqual([true, null, 0]);

    const visit = (await call('amy', { type: 'start' })).body as unknown as VisitReply;
    expect(visit.questions).toHaveLength(VISIT_QUESTIONS);
    expect(JSON.stringify(visit)).not.toContain('"answer"');
    // Asking again gives the same open visit.
    expect(((await call('amy', { type: 'start' })).body as unknown as VisitReply).seed).toBe(visit.seed);

    const kept = services.data.visits[0].questions;
    const right = (n: number) => markQuestion(kept[n])!.answer;
    // Out of order, another pupil, bad moment: refused.
    expect((await call('amy', { type: 'answer', seed: visit.seed, slot: 1, value: right(1), ms: 900, activity: 'rescue' })).status).toBe(409);
    expect((await call('ben', { type: 'answer', seed: visit.seed, slot: 0, value: right(0), ms: 900, activity: 'rescue' })).status).toBe(409);
    expect((await call('amy', { type: 'answer', seed: visit.seed, slot: 0, value: right(0), ms: 900, activity: 'sprint' })).status).toBe(400);

    const a0 = (await call('amy', { type: 'answer', seed: visit.seed, slot: 0, value: right(0), ms: 900, activity: 'rescue' })).body as unknown as AnswerReply;
    expect([a0.correct, a0.finished]).toEqual([true, false]);
    const twice = (await call('amy', { type: 'answer', seed: visit.seed, slot: 0, value: -1, ms: 900, activity: 'rescue' })).body as unknown as AnswerReply;
    expect([twice.correct, twice.again]).toEqual([true, true]);
    const wrong = (await call('amy', { type: 'answer', seed: visit.seed, slot: 1, value: right(1) + 1, ms: 900, activity: 'bonus' })).body as unknown as AnswerReply;
    expect([wrong.correct, wrong.answer]).toEqual([false, right(1)]);

    let last: AnswerReply | null = null;
    for (let n = 2; n < VISIT_QUESTIONS; n++) {
      last = (await call('amy', { type: 'answer', seed: visit.seed, slot: n, value: right(n), ms: 900, activity: 'clock' })).body as unknown as AnswerReply;
    }
    expect([last?.finished, last?.points]).toEqual([true, VISIT_POINTS + VISIT_QUESTIONS - 1]);
    expect(log.points).toEqual([{ player: 'amy', points: VISIT_POINTS + VISIT_QUESTIONS - 1, once: `match:${visit.seed}` }]);
    expect(log.answers).toHaveLength(VISIT_QUESTIONS);
    expect(log.answers[1].answers[0]).toMatchObject({ correct: false, given: right(1) + 1 });

    const after = (await call('amy', { type: 'load' })).body as unknown as LoadReply;
    expect(after.tallies).toEqual({ rescue: 1, bonus: 0, lucky: 0, clock: VISIT_QUESTIONS - 2, combo: 0, visits: 1, days: 1 });
    expect(after.visit).toBeNull();
    expect(after.newLevels).toBe(NEW_LEVELS_A_DAY); // 3 new levels a NZ day
    const twiceDay = memoryServices({ settings: () => ({ enabled: true, double: true }) });
    expect(((await handleMatch(twiceDay, 'amy', { type: 'load' })).body as unknown as LoadReply).newLevels).toBe(2 * NEW_LEVELS_A_DAY);
    const free = memoryServices({ settings: () => ({ enabled: true, unlimited: true }) });
    expect(((await handleMatch(free, 'amy', { type: 'load' })).body as unknown as LoadReply).newLevels).toBeNull();
    const next = (await call('amy', { type: 'start' })).body as unknown as VisitReply;
    expect(next.seed).not.toBe(visit.seed);
  }
  {
    const services = memoryServices();
    const call = (body: Record<string, unknown>) => handleMatch(services, 'amy', body);
    expect((await call({ type: 'save', version: 0, stash: { text: 'a' } })).body).toEqual({ version: 1 });
    const stale = await call({ type: 'save', version: 0, stash: { text: 'b' } });
    expect([stale.status, stale.body.version]).toEqual([409, 1]);
    expect((await call({ type: 'save', version: 1, stash: { text: 'x'.repeat(160_000) } })).status).toBe(400);
    expect((await call({ type: 'save', version: 1, stash: [1, 2] })).status).toBe(400);
    expect((await call({ type: 'save', version: 1, stash: { notText: 1 } })).status).toBe(400);
    expect(((await call({ type: 'load' })).body as unknown as LoadReply).stash).toEqual({ text: 'a' });
  }
  {
    const services = memoryServices({ settings: () => ({ enabled: false }) });
    expect((await handleMatch(services, 'amy', { type: 'load' })).body.enabled).toBe(false);
    expect((await handleMatch(services, 'amy', { type: 'start' })).status).toBe(403);
  }
  {
    const handler = makeHandler({ ...memoryServices(), userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
    const post = (who: string | null, raw: string, method = 'POST') =>
      handler(new Request('https://x/match', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
    expect((await post(null, '{"type":"load"}')).status).toBe(401);
    expect((await post('nobody', '{"type":"load"}')).status).toBe(401);
    expect((await post('pupil-a', '', 'GET')).status).toBe(405);
    expect((await post('pupil-a', 'not json')).status).toBe(400);
    expect((await post('pupil-a', '{"type":"start"}')).status).toBe(200);
    for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await post('pupil-b', '{"type":"load"}');
    expect((await post('pupil-b', '{"type":"load"}')).status).toBe(429);
  }
});
