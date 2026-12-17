/** Bolt Brawlers' trial backend: the whole game in this browser, for the preview. Never talks to the school's server. */
import { emptyData, memoryServices, type MemoryData } from '../../../shared/brawl/memoryServices';
import { handleBrawl, unplayed } from '../../../shared/brawl/server';
import { emptyProgress, type Progress } from '../../../shared/brawl/collection';
import { RIVALS } from '../../../shared/brawl/rivals';
import { fromServer } from './serverBackend';

interface TrialSave {
  data: MemoryData;
  maths: boolean;
  /** How far the pretend clock runs ahead (skip to tomorrow). */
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
  // The server refuses a fight finished faster than real time; the preview plays in real time, so only a skip needs it.
  // (`?watch` plays faster than real time, so the pretend clock runs that much faster too.)
  const t0 = Date.now();
  let clock = 1;
  const services = () =>
    memoryServices({ data: save.data, settings: () => ({ enabled: true, maths: save.maths, unlimited: false }), now: () => t0 + (Date.now() - t0) * clock + save.ahead, changed: write });

  const backend = fromServer(async (body) => {
    save = read();
    return handleBrawl(services(), PUPIL, body);
  });

  const progress = (): Progress => save.data.players[PUPIL]?.progress ?? emptyProgress();
  const setProgress = (p: Progress) => {
    const had = save.data.players[PUPIL] ?? unplayed();
    save.data.players[PUPIL] = { progress: p, version: had.version + 1 };
    write();
  };

  /** Preview-only buttons. */
  const tools = {
    openAll: () => {
      const p = progress();
      const rivals = { ...p.rivals };
      for (const r of RIVALS) {
        const had = rivals[r.id];
        rivals[r.id] = { wins: Math.max(had?.wins ?? 0, 1), losses: had?.losses ?? 0, medal: had?.medal ?? 'bronze', bestHp: had?.bestHp ?? 70, firstWinDay: had?.firstWinDay ?? '2026-01-01' };
      }
      setProgress({ ...p, rivals, guideDone: true, fights: Math.max(p.fights, 1) });
    },
    richer: () => {
      const p = progress();
      setProgress({ ...p, bolts: p.bolts + 3000, boltsTotal: p.boltsTotal + 3000, guideDone: true });
    },
    nextDay: () => {
      save.ahead += 24 * 60 * 60 * 1000;
      write();
    },
    setMaths: (on: boolean) => {
      save.maths = on;
      write();
    },
    maths: () => save.maths,
    /** The pretend clock runs this many times faster (the preview's watch mode). */
    clockSpeed: (n: number) => {
      clock = n;
    },
    restart: () => {
      save = { ...fresh(), maths: save.maths };
      write();
    },
  };
  return { backend, tools };
}
