import { expect, it } from 'vitest';
import { makeHandler, MAX_REQUESTS_PER_MINUTE } from '../../supabase/functions/halfpipe/handler';
import { LADDER } from '../maths/ladder';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import { SESSIONS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from './config';
import { memoryServices, type MemoryOptions } from './memoryServices';
import { handleHalfpipe, makeVisitQuestions, type AnswerReply, type LoadReply, type VisitReply } from './server';

// Skateboard Halfpipe's one test (the suite's test budget, docs/TESTING.md): questions, visits, saves, the switch and the request checks.
it('makes markable visits for every ladder skill, marks in order and once, saves by version, obeys the switch and checks requests', async () => {
  {
    for (const skill of LADDER) {
      const focus = { source: 'teacher-class' as const, skills: [skill.id], onlyThese: true, endsAt: null, canChoose: false, own: null };
      const qs = makeVisitQuestions({ facts: [], settings: {}, focus }, seededRandom(`halfpipe-${skill.id}`));
      expect(qs.length, skill.id).toBe(VISIT_QUESTIONS);
      for (const q of qs) expect(markQuestion(q), skill.id).not.toBeNull();
    }
  }
  {
    const log: NonNullable<MemoryOptions['log']> = { answers: [], points: [] };
    const services = memoryServices({ now: () => Date.UTC(2026, 11, 1), random: seededRandom('halfpipe-server'), log });
    const call = (player: string, body: Record<string, unknown>) => handleHalfpipe(services, player, body);

    const first = (await call('amy', { type: 'load' })).body as unknown as LoadReply;
    expect(first.turns).toBe(SESSIONS_A_DAY);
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
      last = (await call('amy', { type: 'answer', seed: visit.seed, slot: n, value: right(n), ms: 900, activity: 'wear' })).body as unknown as AnswerReply;
    }
    expect([last?.finished, last?.points]).toEqual([true, VISIT_POINTS + VISIT_QUESTIONS - 1]);
    expect(log.points).toEqual([{ player: 'amy', points: VISIT_POINTS + VISIT_QUESTIONS - 1, once: `halfpipe:${visit.seed}` }]);
    expect(log.answers).toHaveLength(VISIT_QUESTIONS);
    expect(log.answers[1].answers[0]).toMatchObject({ correct: false, given: right(1) + 1 });

    const after = (await call('amy', { type: 'load' })).body as unknown as LoadReply;
    expect(after.tallies).toEqual({ rescue: 1, bonus: 0, lucky: 0, wear: VISIT_QUESTIONS - 2, visits: 1, days: 1 });
    expect(after.visit).toBeNull();
    const next = (await call('amy', { type: 'start' })).body as unknown as VisitReply;
    expect(next.seed).not.toBe(visit.seed);
  }
  {
    const services = memoryServices();
    const call = (body: Record<string, unknown>) => handleHalfpipe(services, 'amy', body);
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
    expect((((await handleHalfpipe(twice, 'amy', { type: 'load' })).body as unknown) as LoadReply).turns).toBe(2 * SESSIONS_A_DAY);
    const free = memoryServices({ settings: () => ({ enabled: true, unlimited: true }) });
    expect((((await handleHalfpipe(free, 'amy', { type: 'load' })).body as unknown) as LoadReply).turns).toBeNull();
    const services = memoryServices({ settings: () => ({ enabled: false }) });
    expect((await handleHalfpipe(services, 'amy', { type: 'load' })).body.enabled).toBe(false);
    expect((await handleHalfpipe(services, 'amy', { type: 'start' })).status).toBe(403);
  }
  {
    const handler = makeHandler({ ...memoryServices(), userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
    const post = (who: string | null, raw: string, method = 'POST') =>
      handler(new Request('https://x/halfpipe', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
    expect((await post(null, '{"type":"load"}')).status).toBe(401);
    expect((await post('nobody', '{"type":"load"}')).status).toBe(401);
    expect((await post('pupil-a', '', 'GET')).status).toBe(405);
    expect((await post('pupil-a', 'not json')).status).toBe(400);
    expect((await post('pupil-a', '{"type":"start"}')).status).toBe(200);
    for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await post('pupil-b', '{"type":"load"}');
    expect((await post('pupil-b', '{"type":"load"}')).status).toBe(429);
  }
  {
    // The park itself (public/halfpipe/halfpipe.js, run with a pretend page): pumping gets air over the coping, the clock
    // waits for extra time, a lucky start doubles points, and the session bonus adds once and keeps the best score.
    const saved: Record<string, string> = {};
    const seen: { timeUp: number; over: { score: number; newBest: boolean }[] } = { timeUp: 0, over: [] };
    const noop = () => {};
    const ctx = new Proxy({}, { get: (_t, k) => (k === 'createLinearGradient' ? () => ({ addColorStop: noop }) : noop), set: () => true });
    const canvas = { getContext: () => ctx, addEventListener: noop, focus: noop, dataset: {} };
    const page: Record<string, unknown> = {
      devicePixelRatio: 1, addEventListener: noop, requestAnimationFrame: noop, Math, JSON, Object, Number, String, Array, Set, Map,
      document: { getElementById: (id: string) => (id === 'halfpipe' ? canvas : null), addEventListener: noop },
      HalfpipeStore: { get: (k: string) => saved[k] ?? null, set: (k: string, v: string) => { saved[k] = v; } },
      HalfpipeHooks: { menu: true, timeUp: () => { seen.timeUp++; }, over: (o: { score: number; newBest: boolean }) => { seen.over.push(o); } },
    };
    page.window = page;
    const { readFileSync } = await import('node:fs');
    const { runInNewContext } = await import('node:vm');
    runInNewContext(readFileSync(new URL('../../public/halfpipe/halfpipe.js', import.meta.url), 'utf8'), page);
    const HP = (page as { Halfpipe: { T: { keys: Record<string, boolean>; state: Record<string, number | string | boolean>; update: (dt: number) => void; TH: number[]; segAt: (s: number) => number };
      begin: (lucky: number) => void; addTime: (s: number) => void; stop: () => void; bonus: (pct: number) => number; best: number; press: (k: string, d: boolean) => void } }).Halfpipe;
    const ride = (seconds: number, lucky: number) => {
      HP.begin(lucky);
      const K = HP.T.keys;
      let maxH = 0;
      for (let t = 0; t < seconds; t += 1 / 120) {
        const st = HP.T.state;
        if (st.mode === 'ground') {
          const sn = Math.sin(HP.T.TH[HP.T.segAt(st.s as number)]);
          K.down = (st.v as number) * sn < -0.3 && Math.abs(sn) > 0.3;
        } else K.down = false;
        if (st.mode === 'vert') maxH = Math.max(maxH, st.h as number);
        HP.T.update(1 / 120);
      }
      return maxH;
    };
    expect(ride(61, 0)).toBeGreaterThan(1.5);
    expect([seen.timeUp, HP.T.state.paused, seen.over.length]).toEqual([1, true, 0]);
    HP.press('jump', true); // menu up: a tap doesn't start or move anything
    HP.addTime(20);
    expect([HP.T.state.paused, HP.T.state.time]).toEqual([false, 20]);
    for (let t = 0; t < 25 && HP.T.state.mode !== 'over'; t += 1 / 120) HP.T.update(1 / 120);
    expect(seen.timeUp).toBe(1); // once a session: the second time the session ends
    expect(seen.over).toHaveLength(1);
    const score = HP.T.state.score as number;
    expect(score).toBeGreaterThan(0);
    const add = HP.bonus(20);
    expect([add, HP.bonus(20), HP.best, saved['halfpipe-best']]).toEqual([Math.round(score * 0.2), 0, score + add, String(score + add)]);
    // A lucky start: the same steady pumping scores more (points double for the first 30 seconds).
    ride(30, 0);
    const plain = HP.T.state.score as number;
    HP.stop();
    ride(30, 30);
    expect(HP.T.state.score as number).toBeGreaterThan(plain * 1.5);
    HP.stop();
  }
});
