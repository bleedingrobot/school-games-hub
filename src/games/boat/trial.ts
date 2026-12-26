/**
 * Paper Boat without the school's server: the shared server rules (shared/boat/server.ts) run in this browser, with the
 * pretend pupil kept in localStorage. Used by the preview (preview/boat/) so the game can be tried with no sign-in.
 */
import { withLiteracy } from '../../../shared/literacy/visit';
import { handleBoat, type BoatServices } from '../../../shared/boat/server';
import { emptyData, memoryServices, type MemoryData } from '../../../shared/boat/memoryServices';
import { fromServer, type BoatBackend } from './backend';

const PLAYER = 'trial-pupil';

export function trialBackend(o: { storageKey: string; asks?: Partial<Pick<BoatServices, 'maths'>> }): { backend: BoatBackend; restart(): void } {
  let data: MemoryData = emptyData();
  try {
    const kept = localStorage.getItem(o.storageKey);
    if (kept) data = JSON.parse(kept) as MemoryData;
  } catch {
    // A private window: start fresh each time.
  }
  const keep = (d: MemoryData) => {
    try {
      localStorage.setItem(o.storageKey, JSON.stringify(d));
    } catch {
      // Nothing to do: the preview just won't remember.
    }
  };
  const services = { ...memoryServices({ data, changed: keep }), ...o.asks };
  return {
    backend: fromServer((body) => withLiteracy(handleBoat, services, PLAYER, body)),
    restart() {
      delete services.data.players[PLAYER];
      services.data.visits = services.data.visits.filter((v) => v.player !== PLAYER);
      keep(services.data);
    },
  };
}
