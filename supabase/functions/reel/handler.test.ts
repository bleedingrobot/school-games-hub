import { expect, it } from 'vitest';
import { botFight } from '../../../shared/reel/bot';
import { encodeInputs } from '../../../shared/reel/fight';
import { memoryServices } from '../../../shared/reel/memoryServices';
import { makeHandler, MAX_REQUESTS_PER_MINUTE } from './handler';

// Reel Bay's server tests: the request checks, then one whole trip (the rules have their own tests in shared/reel).

function setup() {
  let clock = Date.UTC(2026, 11, 1, 1);
  let seed = 0.1;
  const log = { answers: [], points: [] } as NonNullable<Parameters<typeof memoryServices>[0]>['log'] & object;
  const services = memoryServices({ now: () => clock, random: () => (seed = (seed * 9301 + 0.4927) % 1), log });
  const handler = makeHandler({ ...services, userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
  const post = (who: string | null, raw: string, method = 'POST') =>
    handler(new Request('https://x/reel', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
  const send = async (who: string | null, body: object) => {
    const res = await post(who, JSON.stringify(body));
    return { status: res.status, body: (await res.json()) as Record<string, any> };
  };
  return { send, post, log, services, wait: (s: number) => (clock += s * 1000) };
}

it('checks each request (sign-in, POST, readable body, too big, too many asks), then runs one whole trip: start, mark a bite once, replay the fights, save once with points', async () => {
  {
  const { send, post } = setup();
  expect((await send(null, { type: 'load' })).status).toBe(401);
  expect((await send('nobody', { type: 'load' })).status).toBe(401);
  expect((await post('pupil-a', '', 'GET')).status).toBe(405);
  expect((await post('pupil-a', 'not json')).status).toBe(400);
  expect((await post('pupil-a', '[1]')).status).toBe(400);
  expect((await send('pupil-a', { type: 'nope' })).body.code).toBe('bad');
  expect((await post('pupil-a', JSON.stringify({ type: 'load', pad: 'x'.repeat(170 * 1024) }))).status).toBe(400);
  for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await send('pupil-b', { type: 'load' });
  expect((await send('pupil-b', { type: 'load' })).status).toBe(429);
  }
  {
  const { send, log, services, wait } = setup();
  const start = (await send('pupil-a', { type: 'start', spot: 'wharf', time: 'morning' })).body;
  expect(JSON.stringify(start)).not.toContain('"answer"'); // the browser never sees an answer
  const seed = start.seed as string;
  const kept = services.data.runs[0].run;
  const fights = start.bites.map((bite: any, slot: number) => (slot === 0 ? encodeInputs(botFight(bite, start.stats, { gentle: start.gentle, safe: start.firstTrip }).inputs) : ''));

  expect((await send('pupil-a', { type: 'answer', seed, slot: 0, value: kept.questions[0].answer, ms: 3000 })).body).toMatchObject({ correct: true });
  expect((await send('pupil-a', { type: 'answer', seed, slot: 0, value: -1, ms: 3000 })).body).toMatchObject({ correct: true, again: true });
  expect(log.answers).toHaveLength(1);
  expect((await send('pupil-b', { type: 'answer', seed, slot: 0, value: 1, ms: 1 })).body.code).toBe('not-yours');

  expect((await send('pupil-a', { type: 'finish', seed, fights })).body.code).toBe('too-fast'); // quicker than the fight could take
  wait(300);
  const done = (await send('pupil-a', { type: 'finish', seed, fights })).body;
  expect(done).toMatchObject({ valid: true });
  expect(done.results[0].outcome).toBe('caught');
  expect(done.results[1].outcome).toBe('missed'); // no right answer, no fish
  expect((await send('pupil-a', { type: 'finish', seed, fights })).body.code).toBe('ended'); // saved once
  expect(log.points).toHaveLength(1);
  expect((await send('pupil-a', { type: 'load' })).body.progress.fish).toBe(1);
  expect((await send('pupil-a', { type: 'start', spot: 'deep', time: 'morning' })).body.code).toBe('locked'); // the Deep needs the launch
  }
});
