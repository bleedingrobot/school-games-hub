/**
 * CatDuck Pinball without the school's server: the shared server rules (shared/catduck/server.ts) run in this browser, with the
 * pretend pupil kept in localStorage. Used by the preview (preview/catduck/) so the game can be tried with no sign-in.
 */
import { withLiteracy } from '../../../shared/literacy/visit';
import { handleCatDuck } from '../../../shared/catduck/server';
import { emptyData, memoryServices, type MemoryData } from '../../../shared/catduck/memoryServices';
import { fromServer, type CatDuckBackend } from './backend';

const PLAYER = 'trial-pupil';

export function trialBackend(o: { storageKey: string }): { backend: CatDuckBackend; restart(): void } {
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
    backend: fromServer((body) => withLiteracy(handleCatDuck, services, PLAYER, body)),
    restart() {
      delete services.data.players[PLAYER];
      services.data.visits = services.data.visits.filter((v) => v.player !== PLAYER);
      if (services.data.levels) delete services.data.levels[PLAYER];
      keep(services.data);
    },
  };
}
