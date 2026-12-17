/** Boost Ball's trial backend: the whole game in this browser, for the preview. Never talks to the school's server. */
import { emptyData, memoryServices, type MemoryData } from '../../../shared/boostball/memoryServices';
import { handleBoostball } from '../../../shared/boostball/server';
import { makeBackend } from './backend';

const PUPIL = 'preview-pupil';

export function trialBackend(storageKey: string) {
  const read = (): MemoryData => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as MemoryData | null;
      if (saved && typeof saved === 'object' && saved.players) return saved;
    } catch {
      // a private window or an old save: start fresh
    }
    return emptyData();
  };
  let data = read();
  const write = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
    } catch {
      // not kept: it lasts until the page closes
    }
  };
  /** The preview may skip the real-time check (?fast), so its clock runs ahead by this much at a finish. */
  let ahead = 0;
  const backend = makeBackend(async (body) => {
    data = read();
    return handleBoostball(memoryServices({ data, changed: write, now: () => Date.now() + ahead }), PUPIL, body);
  });
  const tools = {
    restart: () => { data = emptyData(); write(); },
    skipTime: () => { ahead += 10 * 60 * 1000; },
    rich: () => {
      const s = data.players[PUPIL];
      if (s) { s.progress.coins += 1000; s.version += 1; write(); }
    },
  };
  return { backend, tools };
}
