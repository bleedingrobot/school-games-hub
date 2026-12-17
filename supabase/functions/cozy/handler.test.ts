import { expect, it } from 'vitest';
import { memoryServices } from '../../../shared/cozy/memoryServices';
import { makeHandler, MAX_REQUESTS_PER_MINUTE } from './handler';

// Cozy Island's request checks (the rules have their own tests in shared/cozy).

function setup() {
  const services = memoryServices({ now: () => Date.UTC(2026, 11, 17, 1) });
  const handler = makeHandler({ ...services, userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
  const post = (who: string | null, raw: string, method = 'POST') =>
    handler(new Request('https://x/cozy', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
  const send = async (who: string | null, body: object) => {
    const res = await post(who, JSON.stringify(body));
    return { status: res.status, body: (await res.json()) as Record<string, unknown> };
  };
  return { send, post };
}

it('needs a sign-in, a POST and a readable body, and slows a pupil who asks too often', async () => {
  const { send, post } = setup();
  expect((await send(null, { type: 'load' })).status).toBe(401);
  expect((await send('nobody', { type: 'load' })).status).toBe(401);
  expect((await post('pupil-a', '', 'GET')).status).toBe(405);
  expect((await post('pupil-a', 'not json')).status).toBe(400);
  expect((await post('pupil-a', '[1]')).status).toBe(400);
  expect((await send('pupil-a', { type: 'nope' })).body.code).toBe('bad');
  expect((await send('pupil-a', { type: 'start' })).status).toBe(200);
  for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await send('pupil-b', { type: 'load' });
  expect((await send('pupil-b', { type: 'load' })).status).toBe(429);
});
