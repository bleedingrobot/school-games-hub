import { expect, it } from 'vitest';
import { makeHandler, MAX_REQUESTS_PER_MINUTE } from '../../supabase/functions/catduck/handler';
import { LADDER } from '../maths/ladder';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import { LEVEL_TARGETS, TABLE_IDS, VISIT_POINTS, VISIT_QUESTIONS } from './config';
import { memoryServices, type MemoryOptions } from './memoryServices';
import { handleCatDuck, makeVisitQuestions, type AnswerReply, type LevelReply, type LoadReply, type VisitReply } from './server';

// CatDuck Pinball's one test (the suite's test budget, docs/TESTING.md): questions, visits, saves, the switch and the request checks.
it('makes markable visits for every ladder skill, marks in order and once, saves by version, obeys the switch and checks requests', async () => {
  {
    for (const skill of LADDER) {
      const focus = { source: 'teacher-class' as const, skills: [skill.id], onlyThese: true, endsAt: null, canChoose: false, own: null };
      const qs = makeVisitQuestions({ facts: [], settings: {}, focus }, seededRandom(`catduck-${skill.id}`));
      expect(qs.length, skill.id).toBe(VISIT_QUESTIONS);
      for (const q of qs) expect(markQuestion(q), skill.id).not.toBeNull();
    }
  }
  {
    const log: NonNullable<MemoryOptions['log']> = { answers: [], points: [] };
    const services = memoryServices({ now: () => Date.UTC(2026, 11, 1), random: seededRandom('catduck-server'), log });
    const call = (player: string, body: Record<string, unknown>) => handleCatDuck(services, player, body);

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
      last = (await call('amy', { type: 'answer', seed: visit.seed, slot: n, value: right(n), ms: 900, activity: 'wear' })).body as unknown as AnswerReply;
    }
    expect([last?.finished, last?.points]).toEqual([true, VISIT_POINTS + VISIT_QUESTIONS - 1]);
    expect(log.points).toEqual([{ player: 'amy', points: VISIT_POINTS + VISIT_QUESTIONS - 1, once: `catduck:${visit.seed}` }]);
    expect(log.answers).toHaveLength(VISIT_QUESTIONS);
    expect(log.answers[1].answers[0]).toMatchObject({ correct: false, given: right(1) + 1 });

    const after = (await call('amy', { type: 'load' })).body as unknown as LoadReply;
    expect(after.tallies).toEqual({ rescue: 1, bonus: 0, lucky: 0, wear: VISIT_QUESTIONS - 2, endless: 0, visits: 1, days: 1 });
    expect(after.visit).toBeNull();
    const next = (await call('amy', { type: 'start' })).body as unknown as VisitReply;
    expect(next.seed).not.toBe(visit.seed);
  }
  {
    const services = memoryServices();
    const call = (body: Record<string, unknown>) => handleCatDuck(services, 'amy', body);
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
    expect((await handleCatDuck(services, 'amy', { type: 'load' })).body.enabled).toBe(false);
    expect((await handleCatDuck(services, 'amy', { type: 'start' })).status).toBe(403);
  }
  {
    const handler = makeHandler({ ...memoryServices(), userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
    const post = (who: string | null, raw: string, method = 'POST') =>
      handler(new Request('https://x/catduck', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
    expect((await post(null, '{"type":"load"}')).status).toBe(401);
    expect((await post('nobody', '{"type":"load"}')).status).toBe(401);
    expect((await post('pupil-a', '', 'GET')).status).toBe(405);
    expect((await post('pupil-a', 'not json')).status).toBe(400);
    expect((await post('pupil-a', '{"type":"start"}')).status).toBe(200);
    for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await post('pupil-b', '{"type":"load"}');
    expect((await post('pupil-b', '{"type":"load"}')).status).toBe(429);
  }
});

it('keeps levels (the next one only, two a day on each table, the score must reach the target) and every table is fair', async () => {
  {
    let day = Date.UTC(2026, 11, 1, 1);
    const services = memoryServices({ now: () => day });
    const call = (body: Record<string, unknown>) => handleCatDuck(services, 'amy', body);
    const level = (table: string, n: number, score: number) => call({ type: 'level', table, level: n, score });
    expect((await level('pond', 1, LEVEL_TARGETS.pond[0] - 1)).status).toBe(400);
    expect((await level('moon', 1, 1e9)).status).toBe(400);
    expect((await level('pond', 2, 1e9)).status).toBe(409);
    expect(((await level('pond', 1, LEVEL_TARGETS.pond[0])).body as unknown as LevelReply).levels.pond).toEqual({ cleared: 1, today: 1 });
    expect(((await level('pond', 2, 1e9)).body as unknown as LevelReply).levels.pond).toEqual({ cleared: 2, today: 2 });
    const capped = await level('pond', 3, 1e9);
    expect([capped.status, capped.body.code]).toEqual([409, 'limit']);
    expect((await level('candy', 1, 1e9)).status).toBe(200); // each table has its own two
    day += 24 * 3600_000;
    const loaded = (await call({ type: 'load' })).body as unknown as LoadReply;
    expect([loaded.levels.pond, loaded.levels.candy, loaded.levels.snow]).toEqual([{ cleared: 2, today: 0 }, { cleared: 1, today: 0 }, { cleared: 0, today: 0 }]);
    expect((await level('pond', 3, 1e9)).status).toBe(200);
  }
  {
    // A fair table, on every table: every ball lost went between the flippers (never down a side), none is trapped or
    // juggled up top for good, steady tapping beats not flipping, and the targets are the hub's.
    const tablesPath = '../../public/catduck/src/tables.js';
    const { TABLES, TABLE_IDS: FRAME_TABLES } = await import(/* @vite-ignore */ tablesPath);
    expect(FRAME_TABLES).toEqual([...TABLE_IDS]);
    for (const id of TABLE_IDS) expect(TABLES[id].targets10, id).toEqual(LEVEL_TARGETS[id]);
    const path = '../../public/catduck/src/simulate.js';
    const { createGame, startGame, stepGame, STEP } = await import(/* @vite-ignore */ path);
    const real = Math.random;
    Math.random = seededRandom('catduck-table');
    try {
      for (const id of TABLE_IDS) {
        const average = (flip: boolean) => {
          let total = 0;
          for (let n = 0; n < 20; n++) {
            const game = createGame(id);
            startGame(game, { table: id });
            let waited = 0;
            let high = 0;
            let t = 0;
            for (; game.screen === 'playing' && t < 600; t += STEP) {
              const { ball } = game;
              waited = ball.state === 'plunger' ? waited + STEP : 0;
              game.input.space = waited > 0.1 && waited < 1.3;
              game.input.left = flip && t % 0.4 < 0.15;
              game.input.right = flip && (t + 0.2) % 0.4 < 0.15;
              stepGame(game, STEP);
              high = ball.state === 'play' && ball.y < 560 ? high + STEP : 0;
              expect(high, id).toBeLessThan(15);
              if (ball.state === 'lost') expect(Math.abs(ball.x - 240), id).toBeLessThan(110);
            }
            expect(t, id).toBeLessThan(600);
            total += game.score.score;
          }
          return total / 20;
        };
        expect(average(true), id).toBeGreaterThan(average(false) * 1.5);
      }
    } finally {
      Math.random = real;
    }
  }
}, 60_000); // Plays every table 40 times over: about 9 s of plain work on its own, so the usual 20 s is too close on a busy test machine.
