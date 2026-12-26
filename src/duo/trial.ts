/**
 * A two-player game with no school server, for previews and tests: the shared rules (shared/duo/server.ts) run in this page
 * and the pretend pupil is kept in this browser. With `rooms` (a room running on this computer: `npm run duo:rooms`), two
 * browsers can play each other: open the preview with ?match=1&seat=0 in one and ?match=1&seat=1 in the other.
 */
import { withLiteracy } from '../../shared/literacy/visit';
import { emptyData, memoryServices, type MemoryData, type MemoryOptions } from '../../shared/duo/memoryServices';
import { handleDuo } from '../../shared/duo/server';
import { fromServer, type DuoBackend } from './backend';

/** The secret cloudflare/duo-rooms is given by `npm run duo:rooms`. Only ever on this computer. */
export const TRIAL_SECRET = 'only-for-trying-it-out';

export function trialDuo(game: string, o: { storageKey?: string; rooms?: string; seat?: 0 | 1; match?: number; names?: [string, string]; setup?: unknown; options?: MemoryOptions } = {}): { backend: DuoBackend; data: MemoryData; restart(): void } {
  const players: [string, string] = ['pupil-0', 'pupil-1'];
  const me = players[o.seat ?? 0];
  let data = emptyData();
  try {
    const kept = o.storageKey && localStorage.getItem(o.storageKey);
    if (kept) data = JSON.parse(kept) as MemoryData;
  } catch {
    // A private window: fresh each time.
  }
  if (o.match) data.matches = [{ match: o.match, game, seats: players, names: o.names ?? ['Ana', 'Ben'], seed: 1000 + o.match, setup: o.setup ?? null }];
  const keep = (d: MemoryData) => {
    try {
      if (o.storageKey) localStorage.setItem(o.storageKey, JSON.stringify(d));
    } catch {
      // The preview just won't remember.
    }
  };
  const services = memoryServices({ data, changed: keep, ...(o.rooms ? { rooms: o.rooms, secret: TRIAL_SECRET } : {}), ...o.options });
  return {
    backend: fromServer(game, (body) => withLiteracy(handleDuo, services, me, body)),
    data,
    restart() {
      Object.assign(data, emptyData());
      keep(data);
    },
  };
}
