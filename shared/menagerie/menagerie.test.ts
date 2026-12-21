import { expect, it } from 'vitest';
import { makeHandler, MAX_REQUESTS_PER_MINUTE } from '../../supabase/functions/menagerie/handler';
import { LADDER } from '../maths/ladder';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import { RUNS_A_DAY, MAX_TOWER, VISIT_POINTS, VISIT_QUESTIONS } from './config';
import { memoryServices, type MemoryOptions } from './memoryServices';
import { handleMenagerie, makeVisitQuestions, type AnswerReply, type LoadReply, type VisitReply } from './server';

// Menagerie's one server test (docs/TESTING.md): questions, crates, runs, the switch and the request checks.
it('makes markable crates for every ladder skill, marks in order and once, keeps runs, obeys the switch and checks requests', async () => {
  for (const skill of LADDER) {
    const focus = { source: 'teacher-class' as const, skills: [skill.id], onlyThese: true, endsAt: null, canChoose: false, own: null };
    const qs = makeVisitQuestions({ facts: [], settings: {}, focus }, seededRandom(`menagerie-${skill.id}`));
    expect(qs.length, skill.id).toBe(VISIT_QUESTIONS);
    for (const q of qs) expect(markQuestion(q), skill.id).not.toBeNull();
  }
  {
    const log: NonNullable<MemoryOptions['log']> = { answers: [], points: [] };
    const services = memoryServices({ now: () => Date.UTC(2026, 11, 1), random: seededRandom('menagerie-server'), log });
    const call = (player: string, body: Record<string, unknown>) => handleMenagerie(services, player, body);

    const first = (await call('amy', { type: 'load' })).body as unknown as LoadReply;
    expect(first.turns).toBe(RUNS_A_DAY);
    expect([first.enabled, first.visit, first.tallies.visits]).toEqual([true, null, 0]);

    const visit = (await call('amy', { type: 'start' })).body as unknown as VisitReply;
    expect(visit.questions).toHaveLength(VISIT_QUESTIONS);
    expect(JSON.stringify(visit)).not.toContain('"answer"');
    expect(((await call('amy', { type: 'start' })).body as unknown as VisitReply).seed).toBe(visit.seed);

    const kept = services.data.visits[0].questions;
    const right = (n: number) => markQuestion(kept[n])!.answer;
    // Out of order, another pupil, unknown moment: refused.
    expect((await call('amy', { type: 'answer', seed: visit.seed, slot: 1, value: right(1), ms: 900, activity: 'glue' })).status).toBe(409);
    expect((await call('ben', { type: 'answer', seed: visit.seed, slot: 0, value: right(0), ms: 900, activity: 'glue' })).status).toBe(409);
    expect((await call('amy', { type: 'answer', seed: visit.seed, slot: 0, value: right(0), ms: 900, activity: 'shop' })).status).toBe(400);

    const a0 = (await call('amy', { type: 'answer', seed: visit.seed, slot: 0, value: right(0), ms: 900, activity: 'rescue' })).body as unknown as AnswerReply;
    expect([a0.correct, a0.finished]).toEqual([true, false]);
    const twice = (await call('amy', { type: 'answer', seed: visit.seed, slot: 0, value: -1, ms: 900, activity: 'rescue' })).body as unknown as AnswerReply;
    expect([twice.correct, twice.again]).toEqual([true, true]);
    const wrong = (await call('amy', { type: 'answer', seed: visit.seed, slot: 1, value: right(1) + 1, ms: 900, activity: 'glue' })).body as unknown as AnswerReply;
    expect([wrong.correct, wrong.answer]).toEqual([false, right(1)]);

    let last: AnswerReply | null = null;
    for (let n = 2; n < VISIT_QUESTIONS; n++) {
      last = (await call('amy', { type: 'answer', seed: visit.seed, slot: n, value: right(n), ms: 900, activity: 'swap' })).body as unknown as AnswerReply;
    }
    expect([last?.finished, last?.points]).toEqual([true, VISIT_POINTS + VISIT_QUESTIONS - 1]);
    expect(log.points).toEqual([{ player: 'amy', points: VISIT_POINTS + VISIT_QUESTIONS - 1, once: `menagerie:${visit.seed}` }]);
    expect(log.answers).toHaveLength(VISIT_QUESTIONS);
    expect(log.answers[1].answers[0]).toMatchObject({ correct: false, given: right(1) + 1 });

    // Runs: counted, the best tower kept, silly heights refused.
    expect((await call('amy', { type: 'run', height: 7 })).body).toEqual({ best: 7 });
    expect((await call('amy', { type: 'run', height: 3 })).body).toEqual({ best: 7 });
    expect((await call('amy', { type: 'run', height: MAX_TOWER + 1 })).status).toBe(400);
    expect((await call('amy', { type: 'run', height: 2.5 })).status).toBe(400);

    const after = (await call('amy', { type: 'load' })).body as unknown as LoadReply;
    expect(after.tallies).toEqual({ rescue: 1, glue: 0, swap: VISIT_QUESTIONS - 2, visits: 1, days: 1, runs: 2, best: 7 });
    expect(after.visit).toBeNull();
    expect(((await call('amy', { type: 'start' })).body as unknown as VisitReply).seed).not.toBe(visit.seed);
  }
  {
    const twice = memoryServices({ settings: () => ({ enabled: true, double: true }) });
    expect((((await handleMenagerie(twice, 'amy', { type: 'load' })).body as unknown) as LoadReply).turns).toBe(2 * RUNS_A_DAY);
    const free = memoryServices({ settings: () => ({ enabled: true, unlimited: true }) });
    expect((((await handleMenagerie(free, 'amy', { type: 'load' })).body as unknown) as LoadReply).turns).toBeNull();
    const services = memoryServices({ settings: () => ({ enabled: false }) });
    expect((await handleMenagerie(services, 'amy', { type: 'load' })).body.enabled).toBe(false);
    expect((await handleMenagerie(services, 'amy', { type: 'start' })).status).toBe(403);
    expect((await handleMenagerie(services, 'amy', { type: 'run', height: 4 })).status).toBe(403);
  }
  {
    const handler = makeHandler({ ...memoryServices(), userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
    const post = (who: string | null, raw: string, method = 'POST') =>
      handler(new Request('https://x/menagerie', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
    expect((await post(null, '{"type":"load"}')).status).toBe(401);
    expect((await post('nobody', '{"type":"load"}')).status).toBe(401);
    expect((await post('pupil-a', '', 'GET')).status).toBe(405);
    expect((await post('pupil-a', 'not json')).status).toBe(400);
    expect((await post('pupil-a', '{"type":"start"}')).status).toBe(200);
    for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await post('pupil-b', '{"type":"load"}');
    expect((await post('pupil-b', '{"type":"load"}')).status).toBe(429);
  }
});
