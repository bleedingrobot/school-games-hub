/**
 * A Real-life Four Corners station iPad with nobody signed in ("Start with my class", James, 16 Dec 2026 NZ;
 * docs/JAIL-PLAN.md): it talks to the `classlive` server function with no sign-in token, only `station: true`, the room
 * and the key it got for typing the code. The function answers these with classLiveStationStep (shared/classlive/server.ts).
 */
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '../../config';
import type { Reply } from './link';

export type StationSend = (body: Record<string, unknown>) => Promise<Reply>;

export async function stationCall(body: Record<string, unknown>): Promise<Reply> {
  let response: Response;
  try {
    response = await fetch(`${SUPABASE_URL}/functions/v1/classlive`, {
      method: 'POST',
      signal: AbortSignal.timeout(15_000),
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, station: true }),
    });
  } catch {
    return { status: 503, body: { error: 'Class Live couldn’t be reached. Check the internet and try again.' } };
  }
  let parsed: Record<string, unknown> = {};
  try {
    parsed = (await response.json()) as Record<string, unknown>;
  } catch {
    // An empty or broken reply: the status still says what happened.
  }
  return { status: response.status, body: parsed };
}

/** Every step of a station that typed its code: the room and key go with it. */
export const stationLink = (room: number, key: string, call: StationSend = stationCall) => ({
  send: (body: Record<string, unknown>) => call({ ...body, room, key }),
});
