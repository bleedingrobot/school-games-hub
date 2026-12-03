import { beforeEach, expect, it, vi } from 'vitest';

let token: string | undefined = 'token';
vi.mock('./supabase', () => ({
  supabase: { auth: { getSession: async () => ({ data: { session: token ? { access_token: token } : null } }) } },
}));

import { askGameFunction, callGameFunction } from './gameFunction';

const fetchMock = vi.fn<typeof fetch>();
beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockReset();
  token = 'token';
});

it('sends a game\'s request as the signed-in pupil and gives back the reply, or says why it couldn\'t', async () => {
  fetchMock.mockResolvedValueOnce(new Response('{"left":3}', { status: 200 }));
  expect(await callGameFunction('weka', { action: 'load' })).toEqual({ status: 200, body: { left: 3 } });
  const [url, init] = fetchMock.mock.calls[0];
  expect(String(url)).toMatch(/\/functions\/v1\/weka$/);
  expect(init?.method).toBe('POST');
  expect((init?.headers as Record<string, string>).Authorization).toBe('Bearer token');
  expect(init?.body).toBe('{"action":"load"}');

  // A broken body still gives its status.
  fetchMock.mockResolvedValueOnce(new Response('oops', { status: 502 }));
  expect(await callGameFunction('weka', {})).toEqual({ status: 502, body: {} });

  // No internet: the game's own words, as a 503.
  fetchMock.mockRejectedValueOnce(new Error('offline'));
  expect(await askGameFunction('weka', {}, 'The stream couldn’t be reached.')).toEqual({ status: 503, body: { error: 'The stream couldn’t be reached.' } });

  // Signed out: nothing is sent.
  token = undefined;
  expect(await askGameFunction('weka', {}, 'x')).toEqual({ status: 401, body: { error: 'Please sign in again.' } });
  expect(fetchMock).toHaveBeenCalledTimes(3);
});
