import { expect, it } from 'vitest';
import { botFlight } from '../../../shared/falcon/bot';
import { encodeInputs } from '../../../shared/falcon/engine';
import { memoryServices } from '../../../shared/falcon/memoryServices';
import { buildCourse, WAVES } from '../../../shared/falcon/waves';
import { makeHandler, MAX_REQUESTS_PER_MINUTE } from './handler';

// Falcon Flight's server tests: the request checks, then one whole flight (the rules have their own tests in shared/falcon).

function setup() {
  let clock = Date.UTC(2026, 11, 1, 1);
  let seed = 0.1;
  const log = { answers: [], points: [] } as NonNullable<Parameters<typeof memoryServices>[0]>['log'] & object;
  const services = memoryServices({ now: () => clock, random: () => (seed = (seed * 9301 + 0.4927) % 1), log });
  const handler = makeHandler({ ...services, userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
  const post = (who: string | null, raw: string, method = 'POST') =>
    handler(new Request('https://x/falcon', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
  const send = async (who: string | null, body: object) => {
    const res = await post(who, JSON.stringify(body));
    return { status: res.status, body: (await res.json()) as Record<string, any> };
  };
  return { send, post, log, services, wait: (s: number) => (clock += s * 1000) };
}

it('needs a sign-in, a POST and a readable body, takes a flight longer than 64 KB, and slows a pupil who asks too often', async () => {
  const { send, post } = setup();
  expect((await send(null, { action: 'load' })).status).toBe(401);
  expect((await send('nobody', { action: 'load' })).status).toBe(401);
  expect((await post('pupil-a', '', 'GET')).status).toBe(405);
  expect((await post('pupil-a', 'not json')).status).toBe(400);
  expect((await post('pupil-a', '[1]')).status).toBe(400);
  expect((await send('pupil-a', { action: 'nope' })).body.code).toBe('bad');
  // Over the shared 64 KB limit but within a six minute flight: read, then refused by the rules as an unknown flight (not as too big).
  const long = encodeInputs(Array.from({ length: 12000 }, (_, i) => (i % 2 ? 40 | (100 << 8) : 72 | (4 << 8)) | (1 << 17)));
  expect(long.length).toBeGreaterThan(64 * 1024);
  expect((await send('pupil-a', { action: 'finish', seed: '123456', inputs: long })).body.code).toBe('not-yours');
  expect((await post('pupil-a', JSON.stringify({ action: 'load', pad: 'x'.repeat(430 * 1024) }))).status).toBe(400);
  for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await send('pupil-b', { action: 'load' });
  expect((await send('pupil-b', { action: 'load' })).status).toBe(429);
});

it('starts a flight, marks a crate once, replays the inputs, and saves the flight once with points', async () => {
  const { send, log, services, wait } = setup();
  expect((await send('pupil-a', { action: 'start', wave: '2' })).body.code).toBe('locked'); // wave 2 opens after wave 1

  const start = (await send('pupil-a', { action: 'start', wave: '1' })).body;
  expect(JSON.stringify(start)).not.toContain('"answer"'); // the browser never sees an answer
  const seed = start.seed as string;
  const course = buildCourse(WAVES[0]);
  const bot = botFlight(course, start.loadout, { firstFlight: true });
  const inputs = encodeInputs(bot.masks);

  const kept = services.data.runs[0].run.questions;
  expect((await send('pupil-a', { action: 'answer', seed, slot: 0, value: kept[0].answer, ms: 3000 })).body).toMatchObject({ correct: true });
  expect((await send('pupil-a', { action: 'answer', seed, slot: 0, value: -1, ms: 3000 })).body).toMatchObject({ correct: true, again: true });
  expect(log.answers).toHaveLength(1);
  expect((await send('pupil-b', { action: 'answer', seed, slot: 0, value: 1, ms: 1 })).body.code).toBe('not-yours');

  expect((await send('pupil-a', { action: 'finish', seed, inputs })).body.code).toBe('too-fast'); // quicker than flying it could take
  wait(300);
  const done = (await send('pupil-a', { action: 'finish', seed, inputs })).body;
  expect(done).toMatchObject({ valid: true, outcome: 'cleared', unlocks: { firstClear: true } });
  expect(done.progress.waves['1'].clears).toBe(1);
  expect((await send('pupil-a', { action: 'finish', seed, inputs })).body.code).toBe('ended'); // saved once
  expect(log.points).toHaveLength(1);
  expect((await send('pupil-a', { action: 'load' })).body.progress.waves['1'].clears).toBe(1);
});
