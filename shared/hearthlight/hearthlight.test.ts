import { expect, it } from 'vitest';
import { makeHandler, MAX_REQUESTS_PER_MINUTE } from '../../supabase/functions/hearthlight/handler';
import { LADDER } from '../maths/ladder';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import { NEW_DAYS_A_DAY, LANTERN_POINTS, LANTERN_QUESTIONS, MAX_SAVE_BYTES } from './config';
import { memoryServices, type MemoryOptions } from './memoryServices';
import { handleHearthlight, makeLanternQuestions, type AnswerReply, type LanternReply, type LoadReply } from './server';

// Hearthlight solo's server test (the test budget, docs/TESTING.md): questions, lanterns, the save, the switch and the request checks.
it('makes markable lanterns for every ladder skill, marks in order and once, keeps the save, obeys the switch and checks requests', async () => {
  {
    for (const skill of LADDER) {
      const focus = { source: 'teacher-class' as const, skills: [skill.id], onlyThese: true, endsAt: null, canChoose: false, own: null };
      const qs = makeLanternQuestions({ facts: [], settings: {}, focus }, seededRandom(`hearthlight-${skill.id}`));
      expect(qs.length, skill.id).toBe(LANTERN_QUESTIONS);
      for (const q of qs) expect(markQuestion(q), skill.id).not.toBeNull();
    }
  }
  {
    const log: NonNullable<MemoryOptions['log']> = { answers: [], points: [] };
    const services = memoryServices({ now: () => Date.UTC(2026, 11, 1), random: seededRandom('hearthlight-server'), log });
    const call = (player: string, body: Record<string, unknown>) => handleHearthlight(services, player, body);
    const answer = (player: string, seed: string, slot: number, value: number, activity: string) =>
      call(player, { type: 'answer', seed, slot, value, ms: 900, activity });

    const first = (await call('amy', { type: 'load' })).body as unknown as LoadReply;
    expect([first.newDays, first.today]).toEqual([NEW_DAYS_A_DAY, '2026-12-01']); // 3 new game days a NZ day
    expect([first.enabled, first.lantern, first.save]).toEqual([true, null, null]);

    const lantern = (await call('amy', { type: 'start' })).body as unknown as LanternReply;
    expect(lantern.questions).toHaveLength(LANTERN_QUESTIONS);
    expect(JSON.stringify(lantern)).not.toContain('"answer"');
    // Asking again gives the same open lantern.
    expect(((await call('amy', { type: 'start' })).body as unknown as LanternReply).seed).toBe(lantern.seed);

    const kept = services.data.lanterns[0].questions;
    const right = (n: number) => markQuestion(kept[n])!.answer;
    // Out of order, another pupil, bad moment: refused.
    expect((await answer('amy', lantern.seed, 1, right(1), 'shop')).status).toBe(409);
    expect((await answer('ben', lantern.seed, 0, right(0), 'shop')).status).toBe(409);
    expect((await answer('amy', lantern.seed, 0, right(0), 'boat')).status).toBe(400);

    const a0 = (await answer('amy', lantern.seed, 0, right(0), 'shop')).body as unknown as AnswerReply;
    expect([a0.correct, a0.finished]).toEqual([true, false]);
    const twice = (await answer('amy', lantern.seed, 0, -1, 'shop')).body as unknown as AnswerReply;
    expect([twice.correct, twice.again]).toEqual([true, true]);
    const wrong = (await answer('amy', lantern.seed, 1, right(1) + 1, 'chest')).body as unknown as AnswerReply;
    expect([wrong.correct, wrong.answer]).toEqual([false, right(1)]);

    let last: AnswerReply | null = null;
    for (let n = 2; n < LANTERN_QUESTIONS; n++) last = (await answer('amy', lantern.seed, n, right(n), 'morning')).body as unknown as AnswerReply;
    expect([last?.finished, last?.points]).toEqual([true, LANTERN_POINTS + LANTERN_QUESTIONS - 1]);
    expect(log.points).toEqual([{ player: 'amy', points: LANTERN_POINTS + LANTERN_QUESTIONS - 1, once: `hearthlight:${lantern.seed}` }]);
    expect(log.answers).toHaveLength(LANTERN_QUESTIONS);
    expect(log.answers[1].answers[0]).toMatchObject({ correct: false, given: right(1) + 1 });

    const after = (await call('amy', { type: 'load' })).body as unknown as LoadReply;
    expect(after.tallies).toEqual({ shop: 1, chest: 0, project: 0, morning: LANTERN_QUESTIONS - 2, lanterns: 1, days: 1 });
    expect(after.lantern).toBeNull();
    expect(((await call('amy', { type: 'start' })).body as unknown as LanternReply).seed).not.toBe(lantern.seed);
  }
  {
    const services = memoryServices();
    const call = (body: Record<string, unknown>) => handleHearthlight(services, 'amy', body);
    expect((await call({ type: 'save', save: '{"day":2}' })).body).toEqual({ saved: true });
    expect((await call({ type: 'save', save: '{"day":3}' })).status).toBe(200);
    expect(((await call({ type: 'load' })).body as unknown as LoadReply).save).toBe('{"day":3}');
    expect((await call({ type: 'save', save: 'x'.repeat(MAX_SAVE_BYTES + 1) })).status).toBe(413);
    expect((await call({ type: 'save', save: { day: 1 } })).status).toBe(400);
    expect(((await call({ type: 'load' })).body as unknown as LoadReply).save).toBe('{"day":3}');
  }
  {
    const twice = memoryServices({ settings: () => ({ enabled: true, double: true }) });
    expect(((await handleHearthlight(twice, 'amy', { type: 'load' })).body as unknown as LoadReply).newDays).toBe(2 * NEW_DAYS_A_DAY);
    const free = memoryServices({ settings: () => ({ enabled: true, unlimited: true }) });
    expect(((await handleHearthlight(free, 'amy', { type: 'load' })).body as unknown as LoadReply).newDays).toBeNull();
    const services = memoryServices({ settings: () => ({ enabled: false }) });
    expect((await handleHearthlight(services, 'amy', { type: 'load' })).body.enabled).toBe(false);
    expect((await handleHearthlight(services, 'amy', { type: 'start' })).status).toBe(403);
  }
  {
    const handler = makeHandler({ ...memoryServices(), userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
    const post = (who: string | null, raw: string, method = 'POST') =>
      handler(new Request('https://x/hearthlight', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
    expect((await post(null, '{"type":"load"}')).status).toBe(401);
    expect((await post('nobody', '{"type":"load"}')).status).toBe(401);
    expect((await post('pupil-a', '', 'GET')).status).toBe(405);
    expect((await post('pupil-a', 'not json')).status).toBe(400);
    expect((await post('pupil-a', '{"type":"start"}')).status).toBe(200);
    for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await post('pupil-b', '{"type":"load"}');
    expect((await post('pupil-b', '{"type":"load"}')).status).toBe(429);
  }
});
