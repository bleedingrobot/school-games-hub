import { expect, it } from 'vitest';
import { MAX_ASKS_PER_MINUTE, makeHandler, type Services } from './handler';

// The legacy function: asking sends a request (or shows its status); claiming signs in to the OLD account only when linked.

function setup(over: Partial<Services> = {}) {
  const keysFor: string[] = [];
  const asked: string[][] = [];
  const handler = makeHandler({
    now: () => 0,
    userIdFromToken: async (token) => (token === 'ghost-token' ? 'ghost' : token === 'other-token' ? 'other' : null),
    ask: async (oldEmail, newEmail) => {
      asked.push([oldEmail, newEmail]);
      if (oldEmail.startsWith('nobody')) return { problem: 'We couldn’t find a Year 6 player with that school email.' };
      return { status: 'pending', newEmail, sent: true };
    },
    oldEmailFor: async (account) => (account === 'ghost' ? 'ava.k@school.test' : null),
    signInKeyFor: async (email) => {
      keysFor.push(email);
      return `key-for-${email}`;
    },
    ...over,
  });
  const send = async (body: unknown, opts: { ip?: string; token?: string } = {}) => {
    const headers: Record<string, string> = { 'x-forwarded-for': opts.ip ?? '1.2.3.4' };
    if (opts.token) headers.Authorization = `Bearer ${opts.token}`;
    const res = await handler(new Request('https://x/legacy', { method: 'POST', headers, body: JSON.stringify(body) }));
    return { status: res.status, body: (await res.json()) as Record<string, unknown> };
  };
  return { handler, send, keysFor, asked };
}

it('asks (with limits), claims only a linked account, and says busy when the database is', async () => {
  {
    // sends a request with tidy emails, and passes on why one was refused
    const { send, asked } = setup();
    const ok = await send({ action: 'ask', oldEmail: ' Ava.K@School.test ', newEmail: 'AVA@gmail.com' });
    expect(ok).toEqual({ status: 200, body: { status: 'pending', newEmail: 'ava@gmail.com', sent: true } });
    expect(asked).toEqual([['ava.k@school.test', 'ava@gmail.com']]);
    expect((await send({ action: 'ask', oldEmail: 'nobody@school.test', newEmail: 'x@gmail.com' })).body.error).toMatch(/Year 6/);
    expect((await send({ action: 'ask', oldEmail: 'ava', newEmail: 'x@gmail.com' })).status).toBe(400);
    expect((await send({ action: 'ask', oldEmail: 'a@b.co', newEmail: 'a@b.co' })).status).toBe(400);
    expect((await send({ action: 'nope' })).status).toBe(400);
  }
  {
    // limits how many requests one address can send a minute
    const { send } = setup();
    for (let i = 0; i < MAX_ASKS_PER_MINUTE; i++) {
      expect((await send({ action: 'ask', oldEmail: 'ava.k@school.test', newEmail: `a${i}@gmail.com` })).status).toBe(200);
    }
    expect((await send({ action: 'ask', oldEmail: 'ava.k@school.test', newEmail: 'z@gmail.com' })).status).toBe(429);
    expect((await send({ action: 'ask', oldEmail: 'ava.k@school.test', newEmail: 'z@gmail.com' }, { ip: '9.9.9.9' })).status).toBe(200);
  }
  {
    // signs in to the old account only for a linked new-email account
    const { send, keysFor } = setup();
    expect(await send({ action: 'claim' }, { token: 'ghost-token' })).toEqual({ status: 200, body: { key: 'key-for-ava.k@school.test' } });
    expect((await send({ action: 'claim' }, { token: 'other-token' })).status).toBe(403);
    expect((await send({ action: 'claim' }, { token: 'fake' })).status).toBe(401);
    expect((await send({ action: 'claim' })).status).toBe(401);
    expect(keysFor).toEqual(['ava.k@school.test']);
  }
  {
    // says busy when the database is, and answers the browser’s pre-check
    const { send, handler } = setup({ oldEmailFor: async () => 'busy', ask: async () => 'busy' });
    expect((await send({ action: 'claim' }, { token: 'ghost-token' })).status).toBe(503);
    expect((await send({ action: 'ask', oldEmail: 'ava.k@school.test', newEmail: 'a@gmail.com' })).status).toBe(503);
    expect((await handler(new Request('https://x/legacy', { method: 'OPTIONS' }))).status).toBe(204);
    expect((await handler(new Request('https://x/legacy', { method: 'GET' }))).status).toBe(405);
  }
});
