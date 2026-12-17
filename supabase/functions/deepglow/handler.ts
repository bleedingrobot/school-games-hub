/**
 * The Deepglow server function (docs/plans/deepglow/CONTRACT.md). This file checks who is asking and how often;
 * what each action does is in shared/deepglow/server.ts, which the preview runs too.
 */
import { handleDeepglow, type DeepglowServices } from '../../../shared/deepglow/server';
import { bearerToken, corsHeaders } from '../_shared/http';
import { RateLimiter } from '../_shared/limits';

export interface Services extends DeepglowServices {
  /** Who owns this sign-in token? Null if it's missing, expired or fake. */
  userIdFor(token: string): Promise<string | null>;
}

/** Requests one pupil may make a minute (a floor is a start, a few question answers and a finish; the camp adds a few). */
export const MAX_REQUESTS_PER_MINUTE = 40;

/**
 * A floor's inputs can be longer than the shared 64 KB request limit (a ten minute run is at most MAX_INPUT_TEXT = 200,000
 * characters in shared/deepglow/config.ts, checked by engine.ts decodeInputs), so this function reads its own body, a little
 * over that.
 */
export const MAX_BODY_BYTES = 210 * 1024;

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

  return async function handleDeepglowRequest(request: Request): Promise<Response> {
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
    const r = await handleDeepglow(services, player, raw as Record<string, unknown>);
    return reply(r.status, r.body);
  };
}
