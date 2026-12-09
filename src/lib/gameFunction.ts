/**
 * Sends a request to one of the site's server functions (supabase/functions/<name>) as the signed-in pupil, the same
 * way for every game (shared code item 5, Dec 2026; before, each game's data file had its own copy of this block).
 */
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '../config';
import { reportError } from './errorLog';
import { supabase } from './supabase';

export interface FunctionReply {
  status: number;
  body: Record<string, unknown>;
}

/**
 * The server's reply (an empty or broken body still gives its status), 'signed-out' when nobody is signed in, or
 * 'unreachable' when the request didn't get through (no internet, or no answer within `timeoutMs`).
 */
export async function callGameFunction(
  name: string,
  body: object,
  options: { timeoutMs?: number; keepalive?: boolean } = {},
): Promise<FunctionReply | 'signed-out' | 'unreachable'> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return 'signed-out';
  let response: Response;
  try {
    response = await fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
      method: 'POST',
      signal: AbortSignal.timeout(options.timeoutMs ?? 12_000),
      ...(options.keepalive ? { keepalive: true } : {}),
      headers: { Authorization: `Bearer ${token}`, apikey: SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    return 'unreachable';
  }
  let parsed: Record<string, unknown> = {};
  try {
    parsed = (await response.json()) as Record<string, unknown>;
  } catch {
    // An empty or broken reply: the status still says what happened.
  }
  // A server error (not "busy" 503, which every game already handles) goes in Admin -> Site health.
  if (response.status >= 500 && response.status !== 503) {
    const said = typeof parsed.error === 'string' ? `: ${parsed.error}` : '';
    reportError('call', `${name} answered ${response.status}${said}`, `functions/${name}`);
  }
  return { status: response.status, body: parsed };
}

/**
 * The same, always as a reply a game's backend understands: 401 "Please sign in again." when signed out, and 503 with
 * `offline` (the game's own words) when the server couldn't be reached.
 */
export async function askGameFunction(name: string, body: object, offline: string, timeoutMs?: number): Promise<FunctionReply> {
  const reply = await callGameFunction(name, body, { timeoutMs });
  if (reply === 'signed-out') return { status: 401, body: { error: 'Please sign in again.' } };
  if (reply === 'unreachable') return { status: 503, body: { error: offline } };
  return reply;
}
