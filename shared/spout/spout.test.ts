import { expect, it } from 'vitest';
import { makeHandler, MAX_REQUESTS_PER_MINUTE } from '../../supabase/functions/spout/handler';
import { LADDER } from '../maths/ladder';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import { ROUNDS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from './config';
import { memoryServices, type MemoryOptions } from './memoryServices';
import { handleSpout, townNumber, makeVisitQuestions, type AnswerReply, type LoadReply, type VisitReply } from './server';

// Spout Town's one test (the suite's 650-test budget, docs/TESTING.md): questions, visits, saves, the switch and the request checks.
it('makes markable visits for every ladder skill, marks in order and once, saves by version, obeys the switch and checks requests', async () => {
  {
    for (const skill of LADDER) {
      const focus = { source: 'teacher-class' as const, skills: [skill.id], onlyThese: true, endsAt: null, canChoose: false, own: null };
      const qs = makeVisitQuestions({ facts: [], settings: {}, focus }, seededRandom(`spout-${skill.id}`));
      expect(qs.length, skill.id).toBe(VISIT_QUESTIONS);
      for (const q of qs) expect(markQuestion(q), skill.id).not.toBeNull();
    }
  }
  {
    const log: NonNullable<MemoryOptions['log']> = { answers: [], points: [] };
    const services = memoryServices({ now: () => Date.UTC(2026, 11, 1), random: seededRandom('spout-server'), log });
    const call = (player: string, body: Record<string, unknown>) => handleSpout(services, player, body);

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
    expect((await call('amy', { type: 'answer', seed: visit.seed, slot: 1, value: right(1), ms: 900, activity: 'overtime' })).status).toBe(409);
    expect((await call('ben', { type: 'answer', seed: visit.seed, slot: 0, value: right(0), ms: 900, activity: 'overtime' })).status).toBe(409);
    expect((await call('amy', { type: 'answer', seed: visit.seed, slot: 0, value: right(0), ms: 900, activity: 'boat' })).status).toBe(400);

    const a0 = (await call('amy', { type: 'answer', seed: visit.seed, slot: 0, value: right(0), ms: 900, activity: 'overtime' })).body as unknown as AnswerReply;
    expect([a0.correct, a0.finished]).toEqual([true, false]);
    const twice = (await call('amy', { type: 'answer', seed: visit.seed, slot: 0, value: -1, ms: 900, activity: 'overtime' })).body as unknown as AnswerReply;
    expect([twice.correct, twice.again]).toEqual([true, true]);
    const wrong = (await call('amy', { type: 'answer', seed: visit.seed, slot: 1, value: right(1) + 1, ms: 900, activity: 'bonus' })).body as unknown as AnswerReply;
    expect([wrong.correct, wrong.answer]).toEqual([false, right(1)]);

    let last: AnswerReply | null = null;
    for (let n = 2; n < VISIT_QUESTIONS; n++) {
      last = (await call('amy', { type: 'answer', seed: visit.seed, slot: n, value: right(n), ms: 900, activity: 'shop' })).body as unknown as AnswerReply;
    }
    expect([last?.finished, last?.points]).toEqual([true, VISIT_POINTS + VISIT_QUESTIONS - 1]);
    expect(log.points).toEqual([{ player: 'amy', points: VISIT_POINTS + VISIT_QUESTIONS - 1, once: `spout:${visit.seed}` }]);
    expect(log.answers).toHaveLength(VISIT_QUESTIONS);
    expect(log.answers[1].answers[0]).toMatchObject({ correct: false, given: right(1) + 1 });

    const after = (await call('amy', { type: 'load' })).body as unknown as LoadReply;
    expect(after.tallies).toEqual({ overtime: 1, bonus: 0, shop: VISIT_QUESTIONS - 2, visits: 1, days: 1, singularities: 0, tier: 0 });
    // Rounds: ROUNDS_A_DAY a day, counted by the server (Unlimited today lifts it).
    let left: unknown = null;
    for (let i = 0; i < ROUNDS_A_DAY; i++) left = (await call('amy', { type: 'round' })).body.roundsLeft;
    expect(left).toBe(0);
    expect((await call('amy', { type: 'round' })).body.code).toBe('turns');
    expect(((await call('amy', { type: 'load' })).body as unknown as LoadReply).roundsLeft).toBe(0);
    // Singularities and tier come from the game's own save text, like the database's spout_town_number.
    expect([townNumber({ text: '{"tier":10,"stats":{"prestiges":3}}' }, ['tier']), townNumber({ text: '{"tier":10,"stats":{"prestiges":3}}' }, ['stats', 'prestiges']), townNumber({ text: 'nope' }, ['tier']), townNumber({ text: '{"tier":5000}' }, ['tier'])]).toEqual([10, 3, 0, 1000]);
    expect(after.visit).toBeNull();
    const next = (await call('amy', { type: 'start' })).body as unknown as VisitReply;
    expect(next.seed).not.toBe(visit.seed);
  }
  {
    const services = memoryServices();
    const call = (body: Record<string, unknown>) => handleSpout(services, 'amy', body);
    expect((await call({ type: 'save', version: 0, town: { text: 'a' } })).body).toEqual({ version: 1 });
    const stale = await call({ type: 'save', version: 0, town: { text: 'b' } });
    expect([stale.status, stale.body.version]).toEqual([409, 1]);
    expect((await call({ type: 'save', version: 1, town: { text: 'x'.repeat(110_000) } })).status).toBe(400);
    expect((await call({ type: 'save', version: 1, town: [1, 2] })).status).toBe(400);
    expect((await call({ type: 'save', version: 1, town: { notText: 1 } })).status).toBe(400);
    expect(((await call({ type: 'load' })).body as unknown as LoadReply).town).toEqual({ text: 'a' });
  }
  {
    const services = memoryServices({ settings: () => ({ enabled: false }) });
    expect((await handleSpout(services, 'amy', { type: 'load' })).body.enabled).toBe(false);
    expect((await handleSpout(services, 'amy', { type: 'start' })).status).toBe(403);
  }
  {
    // Unlimited turns today: no round limit.
    const services = memoryServices({ settings: () => ({ enabled: true, unlimited: true }) });
    for (let i = 0; i < ROUNDS_A_DAY + 2; i++) expect((await handleSpout(services, 'amy', { type: 'round' })).body.roundsLeft).toBeNull();
  }
  {
    const handler = makeHandler({ ...memoryServices(), userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
    const post = (who: string | null, raw: string, method = 'POST') =>
      handler(new Request('https://x/spout', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
    expect((await post(null, '{"type":"load"}')).status).toBe(401);
    expect((await post('nobody', '{"type":"load"}')).status).toBe(401);
    expect((await post('pupil-a', '', 'GET')).status).toBe(405);
    expect((await post('pupil-a', 'not json')).status).toBe(400);
    expect((await post('pupil-a', '{"type":"start"}')).status).toBe(200);
    for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await post('pupil-b', '{"type":"load"}');
    expect((await post('pupil-b', '{"type":"load"}')).status).toBe(429);
  }
});
