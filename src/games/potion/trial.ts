/**
 * Potion Shop without the school's server: the shared server rules (shared/potion/handle.ts) run in this browser, with the
 * pretend pupil kept in localStorage. Used by the preview (preview/potion/) so the game can be tried with no sign-in.
 */
import { handlePotion } from '../../../shared/potion/handle';
import { emptyData, memoryServices, type MemoryData } from '../../../shared/potion/memoryServices';
import { CRAZY_MAX } from '../../../shared/potion/config';
import { crazyChance, rareChance, rareTier, shinyAt, specialAt, type Special } from '../../../shared/potion/engine';
import { fromServer, type PotionBackend } from './backend';

const PLAYER = 'trial-pupil';

export function trialBackend(o: { storageKey: string }): { backend: PotionBackend; tools: { restart(): void; addCoins(n: number): void; addStones(n: number): void; rare(tier: number, shiny?: boolean): void; special(kind: Special): void; streak(): void } } {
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
  const backend = fromServer(async (body) => handlePotion(services, PLAYER, body));
  return {
    backend,
    tools: {
      restart() {
        delete services.data.players[PLAYER];
        keep(services.data);
      },
      addCoins(n) {
        const p = services.data.players[PLAYER];
        if (!p) return;
        p.row.shop.coins += n;
        p.row.shop.earned += n;
        p.row.shop.allTime += n;
        p.row.shop.best = Math.max(p.row.shop.best, p.row.shop.earned);
        keep(services.data);
      },
      /** Preview only: moonstones earned, to try decorating. */
      addStones(n) {
        const p = services.data.players[PLAYER];
        if (!p) return;
        p.row.shop.stones += n;
        keep(services.data);
      },
      /** Preview only: that rare bubble floats up in a moment (a new secret that rolls it), to try its looks and the book. */
      rare(tier, shiny = false) {
        const p = services.data.players[PLAYER];
        if (!p) return;
        const k = (Math.floor(rareChance(Date.now() - p.row.paused) / CRAZY_MAX) + 1) * CRAZY_MAX;
        for (let i = 0; i < 20_000_000; i++) {
          if (rareTier(`trial-${i}`, k) === tier && (!shiny || shinyAt(`trial-${i}`, k))) {
            p.row.rareSeed = `trial-${i}`;
            p.row.rareTaken = k - 1;
            break;
          }
        }
        keep(services.data);
      },
      /** Preview only: a crazy, lucky or rush bubble floats up in a moment (a new secret that rolls one). */
      special(kind) {
        const p = services.data.players[PLAYER];
        if (!p) return;
        const k = crazyChance(Date.now() - p.row.paused) + 1;
        for (let i = 0; i < 100_000; i++) {
          if (specialAt(`trial-c${i}`, kind, k)) {
            p.row.rareSeed = `trial-c${i}`;
            if (kind === 'crazy' || kind === 'lucky' || kind === 'rush' || kind === 'fast') p.row[`${kind}Taken`] = k - 1;
            else p.row.gamesTaken = { ...p.row.gamesTaken, [kind]: k - 1 };
            break;
          }
        }
        keep(services.data);
      },
      /** Preview only: the next right answer makes a streak of 5 (a streak bubble floats up). */
      streak() {
        const p = services.data.players[PLAYER];
        if (!p) return;
        p.row.streak = 4;
        keep(services.data);
      },
    },
  };
}
