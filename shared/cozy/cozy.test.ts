import { describe, expect, it } from 'vitest';
import { LADDER } from '../maths/ladder';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import { VISIT_POINTS, VISIT_QUESTIONS } from './config';
import { memoryServices, type MemoryOptions } from './memoryServices';
import { handleCozy, makeVisitQuestions, type AnswerReply, type LoadReply, type VisitReply } from './server';

describe('Cozy Island questions', () => {
  it('every ladder skill makes a visit of questions the server can mark', () => {
    for (const skill of LADDER) {
      const focus = { source: 'teacher-class' as const, skills: [skill.id], onlyThese: true, endsAt: null, canChoose: false, own: null };
      const qs = makeVisitQuestions({ facts: [], settings: {}, focus }, seededRandom(`cozy-${skill.id}`));
      expect(qs.length, skill.id).toBe(VISIT_QUESTIONS);
      for (const q of qs) expect(markQuestion(q), skill.id).not.toBeNull();
    }
  });
});

describe('Cozy Island server', () => {
  it('starts a visit, marks in order and once, tallies right answers, finishes with points and starts afresh', async () => {
    const log: NonNullable<MemoryOptions['log']> = { answers: [], points: [] };
    const services = memoryServices({ now: () => Date.UTC(2026, 11, 1), random: seededRandom('cozy-server'), log });
    const call = (player: string, body: Record<string, unknown>) => handleCozy(services, player, body);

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
    expect((await call('amy', { type: 'answer', seed: visit.seed, slot: 1, value: right(1), ms: 900, activity: 'fish' })).status).toBe(409);
    expect((await call('ben', { type: 'answer', seed: visit.seed, slot: 0, value: right(0), ms: 900, activity: 'fish' })).status).toBe(409);
    expect((await call('amy', { type: 'answer', seed: visit.seed, slot: 0, value: right(0), ms: 900, activity: 'boat' })).status).toBe(400);

    const a0 = (await call('amy', { type: 'answer', seed: visit.seed, slot: 0, value: right(0), ms: 900, activity: 'fish' })).body as unknown as AnswerReply;
    expect([a0.correct, a0.finished]).toEqual([true, false]);
    const twice = (await call('amy', { type: 'answer', seed: visit.seed, slot: 0, value: -1, ms: 900, activity: 'fish' })).body as unknown as AnswerReply;
    expect([twice.correct, twice.again]).toEqual([true, true]);
    const wrong = (await call('amy', { type: 'answer', seed: visit.seed, slot: 1, value: right(1) + 1, ms: 900, activity: 'garden' })).body as unknown as AnswerReply;
    expect([wrong.correct, wrong.answer]).toEqual([false, right(1)]);

    let last: AnswerReply | null = null;
    for (let n = 2; n < VISIT_QUESTIONS; n++) {
      last = (await call('amy', { type: 'answer', seed: visit.seed, slot: n, value: right(n), ms: 900, activity: 'bird' })).body as unknown as AnswerReply;
    }
    expect([last?.finished, last?.points]).toEqual([true, VISIT_POINTS + VISIT_QUESTIONS - 1]);
    expect(log.points).toEqual([{ player: 'amy', points: VISIT_POINTS + VISIT_QUESTIONS - 1, once: `cozy:${visit.seed}` }]);
    expect(log.answers).toHaveLength(VISIT_QUESTIONS);
    expect(log.answers[1].answers[0]).toMatchObject({ correct: false, given: right(1) + 1 });

    const after = (await call('amy', { type: 'load' })).body as unknown as LoadReply;
    expect(after.tallies).toEqual({ fish: 1, garden: 0, cook: 0, bird: VISIT_QUESTIONS - 2, visits: 1, days: 1 });
    expect(after.visit).toBeNull();
    const next = (await call('amy', { type: 'start' })).body as unknown as VisitReply;
    expect(next.seed).not.toBe(visit.seed);
  });

  it('saves the island only when the version matches, and refuses big or odd saves', async () => {
    const services = memoryServices();
    const call = (body: Record<string, unknown>) => handleCozy(services, 'amy', body);
    expect((await call({ type: 'save', version: 0, island: { 'p.fish': 2 } })).body).toEqual({ version: 1 });
    const stale = await call({ type: 'save', version: 0, island: { 'p.fish': 3 } });
    expect([stale.status, stale.body.version]).toEqual([409, 1]);
    expect((await call({ type: 'save', version: 1, island: { big: 'x'.repeat(70_000) } })).status).toBe(400);
    expect((await call({ type: 'save', version: 1, island: [1, 2] })).status).toBe(400);
    expect(((await call({ type: 'load' })).body as unknown as LoadReply).island).toEqual({ 'p.fish': 2 });
  });

  it('refuses everything but load while the teacher has it off', async () => {
    const services = memoryServices({ settings: () => ({ enabled: false }) });
    expect((await handleCozy(services, 'amy', { type: 'load' })).body.enabled).toBe(false);
    expect((await handleCozy(services, 'amy', { type: 'start' })).status).toBe(403);
  });
});
