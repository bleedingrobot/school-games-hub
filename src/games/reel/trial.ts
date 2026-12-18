/** Reel Bay's trial backend: the whole game in this browser, for the preview. Never talks to the school's server. */
import { emptyData, memoryServices, type MemoryData } from '../../../shared/reel/memoryServices';
import { handleReel, unplayed } from '../../../shared/reel/server';
import { emptyProgress, type Progress } from '../../../shared/reel/collection';
import { FISH_IDS } from '../../../shared/reel/fish';
import { fromServer } from './serverBackend';

interface TrialSave {
  data: MemoryData;
  maths: boolean;
  /** How far the pretend clock runs ahead. */
  ahead: number;
}

/** The preview's one pretend pupil. */
const PUPIL = 'preview-pupil';

/** The whole game in this browser, kept under `storageKey`, plus the preview's tools. */
export function trialBackend({ storageKey }: { storageKey: string }) {
  const fresh = (): TrialSave => ({ data: emptyData(), maths: true, ahead: 0 });
  const read = (): TrialSave => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as TrialSave | null;
      if (saved?.data?.players && Array.isArray(saved.data.runs)) return { ...fresh(), ...saved };
    } catch {
      // A private window, or an old save: start fresh.
    }
    return fresh();
  };
  let save = read();
  const write = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(save));
    } catch {
      // Not kept: it lasts until the page closes.
    }
  };
  // The server refuses a trip finished faster than real time; the preview plays in real time.
  const t0 = Date.now();
  const services = () =>
    memoryServices({ data: save.data, settings: () => ({ enabled: true, maths: save.maths, gentle: false }), now: () => t0 + (Date.now() - t0) + save.ahead, changed: write });

  const backend = fromServer(async (body) => {
    save = read();
    return handleReel(services(), PUPIL, body);
  });

  const progress = (): Progress => save.data.players[PUPIL]?.progress ?? emptyProgress();
  const setProgress = (p: Progress) => {
    const had = save.data.players[PUPIL] ?? unplayed();
    save.data.players[PUPIL] = { progress: p, version: had.version + 1 };
    write();
  };

  /** Preview-only buttons. */
  const tools = {
    /** Every spot and time open, best gear, a few fish in the log. */
    openAll: () => {
      const p = progress();
      const log = { ...p.log };
      for (const id of [...FISH_IDS.slice(0, 6), 'hermit', 'paddlecrab', 'starfish', 'duck', 'bottle'] as const) log[id] ??= { n: 2, bestG: 900, medal: 'bronze' };
      setProgress({
        ...p, trips: Math.max(p.trips, 5), guideDone: true, log, pearls: Math.max(p.pearls, 5), pools: p.pools || 'boots', notes: p.notes.length ? p.notes : ['tidemap', 'map1', 'j1', 'r1'], mapPieces: Math.max(p.mapPieces, 1),
        gear: { ...p.gear, boat: 2, lantern: 1, finder: 1, boots: 1, pot: 1, squid: 1, spinner: 1, glow: 1, decoWeed: 1, lookRed: 1 },
      });
    },
    richer: () => {
      const p = progress();
      setProgress({ ...p, coins: p.coins + 1000, coinsTotal: p.coinsTotal + 1000, trips: Math.max(p.trips, 1), guideDone: true });
    },
    setMaths: (on: boolean) => {
      save.maths = on;
      write();
    },
    maths: () => save.maths,
    restart: () => {
      save = { ...fresh(), maths: save.maths };
      write();
    },
  };
  return { backend, tools };
}
