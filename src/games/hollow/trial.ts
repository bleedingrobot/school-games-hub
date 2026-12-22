/**
 * Harvest Hollow without the school's server: the shared server rules (shared/hollow/handle.ts) run in this browser, with
 * the pretend pupil kept in localStorage. Used by the preview (preview/hollow/) so the game can be tried with no sign-in.
 */
import { handleHollow } from '../../../shared/hollow/handle';
import { ITEM_IDS, MAX_LEVEL } from '../../../shared/hollow/config';
import { emptyData, memoryServices, type MemoryData } from '../../../shared/hollow/memoryServices';
import { fromServer, type HollowBackend } from './backend';

const PLAYER = 'trial-pupil';

export function trialBackend(o: { storageKey: string }): { backend: HollowBackend; tools: { restart(): void; addCoins(n: number): void; levelUp(): void; fillBarn(): void } } {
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
  const backend = fromServer(async (body) => handleHollow(services, PLAYER, body));
  const farm = () => services.data.players[PLAYER]?.row.farm;
  return {
    backend,
    tools: {
      restart() {
        delete services.data.players[PLAYER];
        keep(services.data);
      },
      addCoins(n) {
        const f = farm();
        if (!f) return;
        f.coins += n;
        keep(services.data);
      },
      /** Preview only: 50 of everything. */
      fillBarn() {
        const f = farm();
        if (!f) return;
        for (const id of ITEM_IDS) f.barn[id] = (f.barn[id] ?? 0) + 50;
        keep(services.data);
      },
      /** Preview only: one level up. */
      levelUp() {
        const f = farm();
        if (!f) return;
        f.level = Math.min(MAX_LEVEL, f.level + 1);
        f.best = Math.max(f.best, f.level);
        keep(services.data);
      },
    },
  };
}
