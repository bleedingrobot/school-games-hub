import { describe, expect, it } from 'vitest';
import { makeHandler, MAX_REQUESTS_PER_MINUTE } from '../../supabase/functions/weather/handler';
import { LADDER } from '../maths/ladder';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import { MIN_FINISH_MS, VISIT_POINTS, VISIT_QUESTIONS } from './config';
import { memoryServices, type MemoryOptions } from './memoryServices';
import { handleWeather, makeVisitQuestions, type AnswerReply, type FinishReply, type LoadReply, type Settings, type VisitReply } from './server';

// Tiny Weather's tests (docs/TESTING.md): levels in order, the day's new levels, marking once, the finish gap, save clashes.
describe('weather', () => {
  const start = Date.UTC(2026, 11, 1);
  const game = (settings: Settings = { enabled: true }) => {
    let at = start;
    const services = memoryServices({ now: () => at, random: seededRandom('weather'), settings: () => settings });
    const call = (body: Record<string, unknown>, player = 'amy') => handleWeather(services, player, body);
    const finish = async (level: number) => {
      at += MIN_FINISH_MS;
      return call({ type: 'finish', level });
    };
    const load = async () => (await call({ type: 'load' })).body as unknown as LoadReply;
    return { services, call, finish, load, wait: (ms: number) => { at += ms; } };
  };

  it('opens levels strictly in order, and replays are free', async () => {
    const g = game();
    const skip = await g.finish(2);
    expect([skip.status, skip.body.code]).toEqual([409, 'order']);
    for (const bad of [0, 37, 1.5, '1']) expect((await g.call({ type: 'finish', level: bad })).status).toBe(400);
    expect((await g.finish(1)).body).toEqual({ counted: true, level: 1, leftToday: 3 });
    expect((await g.finish(1)).body).toEqual({ counted: true, level: 1, leftToday: 3 });
    expect(await g.load()).toMatchObject({ level: 1, leftToday: 3, tallies: { finishes: 2, finishDays: 1 } });
  });

  it('opens 4 forecasts on the first day, then 2 a day, 4 on a Double Turns Day and any number when unlimited', async () => {
    const g = game();
    for (let level = 1; level <= 4; level++) expect((await g.finish(level)).body).toEqual({ counted: true, level, leftToday: 4 - level });
    const fifth = await g.finish(5);
    expect([fifth.status, fifth.body.code, fifth.body.level, fifth.body.leftToday]).toEqual([409, 'today', 4, 0]);
    expect((await g.load()).tallies.finishes).toBe(4);
    g.wait(86_400_000);
    expect((await g.load()).leftToday).toBe(2);
    expect((await g.finish(5)).body).toEqual({ counted: true, level: 5, leftToday: 1 });
    await g.finish(6);
    expect((await g.finish(7)).body.code).toBe('today');

    const slow = game();
    await slow.finish(1);
    slow.wait(86_400_000);
    expect((await slow.load()).leftToday).toBe(3);

    const double = game({ enabled: true, double: true });
    for (let level = 1; level <= 4; level++) await double.finish(level);
    double.wait(86_400_000);
    expect((await double.load()).leftToday).toBe(4);

    const unlimited = game({ enabled: true, unlimited: true });
    for (let level = 1; level <= 6; level++) expect((await unlimited.finish(level)).body).toEqual({ counted: true, level, leftToday: null });
  });

  it('makes markable questions for every ladder skill and marks each once, in order, with points for the set', async () => {
    for (const skill of LADDER) {
      const focus = { source: 'teacher-class' as const, skills: [skill.id], onlyThese: true, endsAt: null, canChoose: false, own: null };
      const qs = makeVisitQuestions({ facts: [], settings: {}, focus }, seededRandom(`weather-${skill.id}`));
      expect(qs.length, skill.id).toBe(VISIT_QUESTIONS);
      for (const q of qs) expect(markQuestion(q), skill.id).not.toBeNull();
    }
    const log: NonNullable<MemoryOptions['log']> = { answers: [], points: [] };
    const services = memoryServices({ random: seededRandom('weather-marks'), log });
    const call = (body: Record<string, unknown>, player = 'amy') => handleWeather(services, player, body);
    const visit = (await call({ type: 'start' })).body as unknown as VisitReply;
    expect(JSON.stringify(visit)).not.toContain('"answer"');
    const kept = services.data.visits[0].questions;
    const answer = (slot: number, over: Record<string, unknown> = {}, player = 'amy') =>
      call({ type: 'answer', seed: visit.seed, slot, value: markQuestion(kept[slot])!.answer, ms: 900, activity: 'again', ...over }, player);
    expect((await answer(1)).status).toBe(409);
    expect((await answer(0, {}, 'ben')).status).toBe(409);
    expect((await answer(0, { activity: 'gem' })).status).toBe(400);
    expect((await answer(0)).body).toMatchObject({ correct: true, finished: false });
    expect((await answer(0, { value: -1 })).body).toMatchObject({ correct: true, again: true });
    let last: AnswerReply | null = null;
    for (let n = 1; n < VISIT_QUESTIONS; n++) last = (await answer(n)).body as unknown as AnswerReply;
    expect([last?.finished, last?.points]).toEqual([true, VISIT_POINTS + VISIT_QUESTIONS]);
    expect(log.points).toHaveLength(1);
    expect(log.answers).toHaveLength(VISIT_QUESTIONS);
    expect(((await call({ type: 'load' })).body as unknown as LoadReply).tallies).toMatchObject({ again: VISIT_QUESTIONS, visits: 1 });
  });

  it('does not count a level finished too soon after the last one, and changes nothing', async () => {
    const g = game();
    await g.finish(1);
    g.wait(MIN_FINISH_MS - 1);
    expect((await g.call({ type: 'finish', level: 2 })).body).toEqual({ counted: false, level: 1, leftToday: 3 });
    g.wait(1);
    const later = (await g.call({ type: 'finish', level: 2 })).body as unknown as FinishReply;
    expect([later.counted, later.level]).toEqual([true, 2]);
    expect((await g.load()).tallies.finishes).toBe(2);
  });

  it('saves by version, obeys the switch and checks requests', async () => {
    const g = game();
    expect((await g.call({ type: 'save', version: 0, stash: { text: 'a' } })).body).toEqual({ version: 1 });
    const stale = await g.call({ type: 'save', version: 0, stash: { text: 'b' } });
    expect([stale.status, stale.body.version]).toEqual([409, 1]);
    for (const stash of [{ text: 'x'.repeat(60_000) }, [1, 2], { notText: 1 }]) expect((await g.call({ type: 'save', version: 1, stash })).status).toBe(400);
    expect((await g.load()).stash).toEqual({ text: 'a' });

    const off = game({ enabled: false });
    expect((await off.load()).enabled).toBe(false);
    expect((await off.finish(1)).status).toBe(403);

    const handler = makeHandler({ ...memoryServices(), userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
    const post = (who: string | null, raw: string, method = 'POST') =>
      handler(new Request('https://x/weather', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
    expect((await post(null, '{"type":"load"}')).status).toBe(401);
    expect((await post('pupil-a', '', 'GET')).status).toBe(405);
    expect((await post('pupil-a', 'not json')).status).toBe(400);
    for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await post('pupil-b', '{"type":"load"}');
    expect((await post('pupil-b', '{"type":"load"}')).status).toBe(429);
  });
});
