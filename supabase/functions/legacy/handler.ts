/**
 * The "legacy" server function (docs/plans/legacy-players/PLAN.md): Year 6 leavers keep their account with a new email.
 *
 * - `{ action: 'ask', oldEmail, newEmail }`, signed out (from the sign-in screen): sends the request for a school admin to
 *   approve, or says how an earlier one stands. Signed-out visitors can't call database functions directly, so it comes here.
 * - `{ action: 'claim' }` with the sign-in token of the account the NEW email made: if a school admin approved the link,
 *   hands back a one-time key that signs in to the pupil's OLD account (the same kind of key a QR badge gets).
 */
import { bearerToken, corsHeaders, readJsonBody } from '../_shared/http';
import { RateLimiter } from '../_shared/limits';

export type AskResult = { status: 'pending' | 'approved' | 'declined'; newEmail: string; sent?: boolean } | { problem: string } | 'busy';

export interface Services {
  now(): number;
  /** Who owns this sign-in token, or null. */
  userIdFromToken(token: string): Promise<string | null>;
  /** legacy_request(): the request's status, or the friendly reason it was refused, or 'busy'. */
  ask(oldEmail: string, newEmail: string): Promise<AskResult>;
  /** legacy_account_for(): the old account's sign-in email for this new-email account, null if not linked, or 'busy'. */
  oldEmailFor(account: string): Promise<string | null | 'busy'>;
  /** A one-time key that signs this account in (its hash, for verifyOtp), or 'busy'. */
  signInKeyFor(email: string): Promise<string | 'busy'>;
}

/** Requests one internet address may send a minute: plenty for a pupil fixing a typo, too few to try lots of emails. */
export const MAX_ASKS_PER_MINUTE = 6;
/** Sign-ins one address may make a minute (a whole school may share one address). */
export const MAX_CLAIMS_PER_MINUTE = 120;

const EMAIL = /^[^@\s]{1,80}@[^@\s]{1,80}\.[^@\s]{1,40}$/;

export function makeHandler(services: Services) {
  const limiter = new RateLimiter(() => services.now());

  return async function handleLegacyRequest(request: Request): Promise<Response> {
    const cors = corsHeaders(request.headers.get('Origin'));
    const reply = (status: number, body: object) =>
      new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return reply(405, { error: 'Not allowed.' });

    const from = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const raw = (await readJsonBody(request)) as { action?: unknown; oldEmail?: unknown; newEmail?: unknown } | null;

    if (raw?.action === 'ask') {
      if (!limiter.allow(`ask:${from}`, MAX_ASKS_PER_MINUTE)) return reply(429, { error: 'Too many tries. Wait a minute and try again.' });
      const oldEmail = typeof raw.oldEmail === 'string' ? raw.oldEmail.trim().toLowerCase() : '';
      const newEmail = typeof raw.newEmail === 'string' ? raw.newEmail.trim().toLowerCase() : '';
      if (!EMAIL.test(oldEmail) || !EMAIL.test(newEmail)) return reply(400, { error: 'Type both emails in full, like name@example.com.' });
      if (oldEmail === newEmail) return reply(400, { error: 'The new email must be different from your school email.' });
      const result = await services.ask(oldEmail, newEmail);
      if (result === 'busy') return reply(503, { error: 'That didn’t send. Try again in a minute.' });
      if ('problem' in result) return reply(400, { error: result.problem });
      return reply(200, result);
    }

    if (raw?.action === 'claim') {
      if (!limiter.allow(`claim:${from}`, MAX_CLAIMS_PER_MINUTE)) return reply(429, { error: 'Sign-in is busy. Try again in a minute.' });
      const token = bearerToken(request);
      const account = token ? await services.userIdFromToken(token) : null;
      if (!account) return reply(401, { error: 'Please sign in again.' });
      const email = await services.oldEmailFor(account);
      if (email === 'busy') return reply(503, { error: 'Sign-in is busy. Try again in a minute.' });
      if (!email) return reply(403, { error: 'This email isn’t linked to a Games Hub account. Ask the school office.' });
      const key = await services.signInKeyFor(email);
      if (key === 'busy') return reply(503, { error: 'Sign-in is busy. Try again in a minute.' });
      return reply(200, { key });
    }

    return reply(400, { error: 'Not a request this function knows.' });
  };
}
