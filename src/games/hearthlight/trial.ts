/**
 * Hearthlight solo without the school's server: the shared server rules (shared/hearthlight/server.ts) run in this
 * browser, with the pretend pupil kept in localStorage. Used by the preview (preview/hearthlight/).
 */
import { handleHearthlight } from '../../../shared/hearthlight/server';
import { emptyData, memoryServices, type MemoryData } from '../../../shared/hearthlight/memoryServices';
import { fromServer, type HearthlightBackend } from './backend';

const PLAYER = 'trial-pupil';

export function trialBackend(o: { storageKey: string }): { backend: HearthlightBackend; restart(): void } {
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
    backend: fromServer(async (body) => handleHearthlight(services, PLAYER, body)),
    restart() {
      delete services.data.players[PLAYER];
      services.data.lanterns = services.data.lanterns.filter((v) => v.player !== PLAYER);
      keep(services.data);
    },
  };
}
