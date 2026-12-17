import { expect, it } from 'vitest';
import { memoryServices } from '../../../shared/boostball/memoryServices';
import { makeHandler, MAX_REQUESTS_PER_MINUTE } from './handler';

// Boost Ball's server tests: the request checks, then one call through the handler (the rules have their own tests in shared/boostball).

it('checks each request (sign-in, POST, readable body, too many asks) and then runs a start and an answer for a signed-in pupil', async () => {
  let clock = Date.UTC(2026, 11, 1, 1);
  const services = memoryServices({ now: () => clock });
  const handler = makeHandler({ ...services, userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
  const post = (who: string | null, raw: string, method = 'POST') =>
    handler(new Request('https://x/boostball', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
  const send = async (who: string | null, body: object) => {
    const res = await post(who, JSON.stringify(body));
    return { status: res.status, body: (await res.json()) as Record<string, any> };
  };
  expect((await send(null, { action: 'load' })).status).toBe(401);
  expect((await send('nobody', { action: 'load' })).status).toBe(401);
  expect((await post('pupil-a', '', 'GET')).status).toBe(405);
  expect((await post('pupil-a', '', 'OPTIONS')).status).toBe(204);
  expect((await post('pupil-a', 'not json')).status).toBe(400);
  expect((await post('pupil-a', '[1]')).status).toBe(400);
  expect((await send('pupil-a', { action: 'nope' })).body.code).toBe('bad');

  const start = (await send('pupil-a', { action: 'start', kind: 'league' })).body;
  expect(start).toMatchObject({ kind: 'league', cup: 1, round: 0 });
  expect(JSON.stringify(start)).not.toContain('"answer"');
  const kept = services.data.matches[0].match.questions[0];
  expect((await send('pupil-a', { action: 'answer', seed: start.seed, slot: 0, value: kept.answer, ms: 2500 })).body).toMatchObject({ correct: true });
  expect((await send('pupil-b', { action: 'answer', seed: start.seed, slot: 0, value: 1, ms: 1 })).body.code).toBe('not-yours');
  for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await send('pupil-c', { action: 'load' });
  expect((await send('pupil-c', { action: 'load' })).status).toBe(429);
});
