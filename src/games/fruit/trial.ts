/**
 * Fruit Slice Party without the school's server: the shared server rules (shared/fruit/server.ts) run in this browser, with the
 * pretend pupil kept in localStorage. Used by the preview (preview/fruit/) so the game can be tried with no sign-in.
 */
import { withLiteracy } from '../../../shared/literacy/visit';
import { handleFruit } from '../../../shared/fruit/server';
import { emptyData, memoryServices, type MemoryData } from '../../../shared/fruit/memoryServices';
import { fromServer, type FruitBackend } from './backend';

const PLAYER = 'trial-pupil';

export function trialBackend(o: { storageKey: string }): { backend: FruitBackend; restart(): void } {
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
  const services = memoryServices({ data, changed: keep });
  return {
    backend: fromServer((body) => withLiteracy(handleFruit, services, PLAYER, body)),
    restart() {
      delete services.data.players[PLAYER];
      services.data.visits = services.data.visits.filter((v) => v.player !== PLAYER);
      keep(services.data);
    },
  };
}
