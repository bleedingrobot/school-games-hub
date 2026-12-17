/**
 * The Tiny Town server function (docs/TINYTOWN-PLAN.md section 5). This file checks who is asking and how often; what each
 * action does is in shared/tinytown/server.ts, which the preview and the tests run too.
 */
import { handleTinyTown, type TinyTownServices } from '../../../shared/tinytown/server';
import { MAX_TOWN_CODE } from '../../../shared/tinytown/config';
import { bearerToken, corsHeaders } from '../_shared/http';
import { RateLimiter } from '../_shared/limits';

export interface Services extends TinyTownServices {
  /** Who owns this sign-in token? Null if it's missing, expired or fake. */
  userIdFor(token: string): Promise<string | null>;
}

/** Requests one pupil may make a minute (a cart is about 7; the town saves a few seconds after each change). */
export const MAX_REQUESTS_PER_MINUTE = 45;

/** A big town's code can be longer than the shared 64 KB request limit, so this function reads its own body. */
export const MAX_BODY_BYTES = MAX_TOWN_CODE + 4 * 1024;

async function readBody(request: Request): Promise<unknown> {
  if (Number(request.headers.get('Content-Length') ?? 0) > MAX_BODY_BYTES) return null;
  try {
    const text = await request.text();
    return text.length > MAX_BODY_BYTES ? null : (JSON.parse(text) as unknown);
  } catch {
    return null;
  }
}

export function makeHandler(services: Services) {
  const limiter = new RateLimiter(() => services.now());

  return async function handleTinyTownRequest(request: Request): Promise<Response> {
    const cors = corsHeaders(request.headers.get('Origin'));
    const reply = (status: number, body: object) =>
      new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return reply(405, { error: 'Not allowed.' });

    const token = bearerToken(request);
    const player = token ? await services.userIdFor(token) : null;
    if (!player) return reply(401, { error: 'Please sign in again.' });
    if (!limiter.allow(player, MAX_REQUESTS_PER_MINUTE)) return reply(429, { error: 'Slow down a little!' });

    const raw = await readBody(request);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return reply(400, { error: 'That couldn’t be read.' });
    const r = await handleTinyTown(services, player, raw as Record<string, unknown>);
    return reply(r.status, r.body);
  };
}
