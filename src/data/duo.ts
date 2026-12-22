/**
 * Two-player and co-op games talking to the server (docs/game-guide/12-two-player-live.md): the `duo` function, and who is
 * here to challenge. Challenges themselves are the hub's invites (src/data/boardInvites.ts).
 */
import { readClassBits, type SchoolPlayer } from '../components/SchoolPlayerList';
import { fromServer, type DuoBackend } from '../duo/backend';
import { askGameFunction } from '../lib/gameFunction';
import { supabase } from '../lib/supabase';

/** The real school server for one game. Make it once, outside the component. */
export const liveDuo = (game: string): DuoBackend =>
  fromServer(game, (body) => askGameFunction('duo', body, 'The game couldn’t be reached. Check the internet and try again.'));

export interface DuoFriend extends SchoolPlayer {
  avatar: unknown;
  /** Their class has this game or friends' games off, or they have another challenge waiting. */
  state: 'ok' | 'off' | 'busy';
}

export interface DuoHere {
  /** Friends' games and this game are on for me. */
  friends: boolean;
  online: DuoFriend[];
  /** My own challenge, waiting for a yes. */
  invite: { id: number; with: string; deadline: string } | null;
  /** A match from the last few minutes to go back to. */
  match: { id: number; with: string } | null;
}

/** Reads duo_here()'s reply, leaving out anything it can't read. */
export function readDuoHere(data: unknown): DuoHere | null {
  if (!data || typeof data !== 'object') return null;
  const raw = data as { friends?: unknown; online?: unknown; invite?: Record<string, unknown> | null; match?: Record<string, unknown> | null };
  return {
    friends: raw.friends === true,
    online: (Array.isArray(raw.online) ? raw.online : []).flatMap((o: Record<string, unknown>) =>
      o && typeof o.id === 'string' && typeof o.name === 'string'
        ? [{ id: o.id, name: o.name, avatar: o.avatar ?? null, state: o.state === 'ok' || o.state === 'busy' ? o.state : 'off', ...readClassBits(o) }]
        : []),
    invite: raw.invite && typeof raw.invite.id === 'number' && typeof raw.invite.with === 'string' && typeof raw.invite.deadline === 'string'
      ? { id: raw.invite.id, with: raw.invite.with, deadline: raw.invite.deadline } : null,
    match: raw.match && typeof raw.match.id === 'number' && typeof raw.match.with === 'string' ? { id: raw.match.id, with: raw.match.with } : null,
  };
}

/** Null when it couldn't be read. */
export async function fetchDuoHere(game: string): Promise<DuoHere | null> {
  try {
    const { data, error } = await supabase.rpc('duo_here' as never, { game } as never);
    return error ? null : readDuoHere(data);
  } catch {
    return null;
  }
}
