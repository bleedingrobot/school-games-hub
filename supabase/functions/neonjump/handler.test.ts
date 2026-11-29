import { expect, it } from 'vitest';
import { botRun } from '../../../shared/neonjump/bot';
import { encodeInputs } from '../../../shared/neonjump/engine';
import { buildCourse, LEVELS } from '../../../shared/neonjump/levels';
import { memoryServices } from '../../../shared/neonjump/memoryServices';
import { makeHandler, MAX_REQUESTS_PER_MINUTE } from './handler';

// Neon Jump's server tests: the request checks, then one whole run (the rules have their own tests in shared/neonjump).

function setup() {
  let clock = Date.UTC(2026, 10, 11, 1);
  let seed = 0.1;
  const log = { answers: [], points: [] } as NonNullable<Parameters<typeof memoryServices>[0]>['log'] & object;
  const services = memoryServices({ now: () => clock, random: () => (seed = (seed * 9301 + 0.4927) % 1), log });
  const handler = makeHandler({ ...services, userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
  const post = (who: string | null, raw: string, method = 'POST') =>
    handler(new Request('https://x/neonjump', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
  const send = async (who: string | null, body: object) => {
    const res = await post(who, JSON.stringify(body));
    return { status: res.status, body: (await res.json()) as Record<string, any> };
  };
  return { send, post, log, wait: (s: number) => (clock += s * 1000) };
}

it('needs a sign-in, a POST and a readable body, and slows a pupil who asks too often', async () => {
  const { send, post } = setup();
  expect((await send(null, { action: 'load' })).status).toBe(401);
  expect((await send('nobody', { action: 'load' })).status).toBe(401);
  expect((await post('pupil-a', '', 'GET')).status).toBe(405);
  expect((await post('pupil-a', 'not json')).status).toBe(400);
  expect((await post('pupil-a', '[1]')).status).toBe(400);
  expect((await send('pupil-a', { action: 'nope' })).body.code).toBe('bad');
  for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await send('pupil-b', { action: 'load' });
  expect((await send('pupil-b', { action: 'load' })).status).toBe(429);
});

it('starts a level, marks an answer once, replays the inputs, and saves the run once with points', async () => {
  const { send, log, wait } = setup();
  expect((await send('pupil-a', { action: 'start', level: '2' })).body.code).toBe('locked'); // level 2 opens after level 1

  const start = (await send('pupil-a', { action: 'start', level: '1' })).body;
  expect(JSON.stringify(start)).not.toContain('"answer"'); // the browser never sees an answer
  const seed = start.seed as string;
  const course = buildCourse(LEVELS[0]);
  const bot = botRun(course)!;
  const inputs = encodeInputs(bot.masks);

  const wrong = (await send('pupil-a', { action: 'answer', seed, slot: 0, value: -1, ms: 3000 })).body;
  expect(wrong.correct).toBe(false);
  expect((await send('pupil-a', { action: 'answer', seed, slot: 0, value: wrong.answer, ms: 3000 })).body).toMatchObject({ correct: false, again: true });
  expect(log.answers).toHaveLength(1);
  expect((await send('pupil-b', { action: 'answer', seed, slot: 0, value: 1, ms: 1 })).body.code).toBe('not-yours');

  expect((await send('pupil-a', { action: 'finish', seed, inputs })).body.code).toBe('too-fast'); // quicker than running it could take
  wait(300);
  const done = (await send('pupil-a', { action: 'finish', seed, inputs })).body;
  expect(done).toMatchObject({ valid: true, unlocks: { firstFinish: true } });
  expect(done.progress.levels['1'].finishes).toBe(1);
  expect((await send('pupil-a', { action: 'finish', seed, inputs })).body.code).toBe('ended'); // saved once
  expect(log.points).toHaveLength(1);
  expect((await send('pupil-a', { action: 'load' })).body.progress.levels['1'].finishes).toBe(1);
});
