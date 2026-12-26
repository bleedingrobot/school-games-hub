/** Neon Jump's trial backend: the whole game in this browser, for the preview. Never talks to the school's server. */
import { emptyData, memoryServices, type MemoryData } from '../../../shared/neonjump/memoryServices';
import { handleNeonJump, unplayed, type NeonJumpServices } from '../../../shared/neonjump/server';
import { emptyProgress, LOOKS, type Progress } from '../../../shared/neonjump/collection';
import { LEVELS } from '../../../shared/neonjump/levels';
import { fromServer } from './backend';

interface TrialSave {
  data: MemoryData;
  maths: boolean;
  /** How far the pretend clock runs ahead (skip to tomorrow). */
  ahead: number;
}

/** The preview's one pretend pupil. */
const PUPIL = 'preview-pupil';

/** The whole game in this browser, kept under `storageKey`, plus the preview's tools. */
export function trialBackend({ storageKey, asks }: { storageKey: string; asks?: Pick<NeonJumpServices, 'maths'> }) {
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
  // The server refuses a run finished faster than real time; the preview plays in real time, so only a skip needs it.
  const services = () =>
    ({ ...memoryServices({ data: save.data, settings: () => ({ enabled: true, maths: save.maths, unlimited: false }), now: () => Date.now() + save.ahead, changed: write }), ...asks });

  const backend = fromServer(async (body) => {
    save = read();
    return handleNeonJump(services(), PUPIL, body);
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
      const levels = { ...p.levels };
      const firstFinishDay = { ...p.firstFinishDay };
      for (const l of LEVELS) {
        const had = levels[l.id];
        levels[l.id] = { finishes: Math.max(had?.finishes ?? 0, 1), best: had?.best ?? l.seconds + 5, bestPlain: had?.bestPlain ?? null, medal: had?.medal ?? 'bronze', chips: had?.chips ?? [true, false, false], gear: had?.gear ?? false, bestBits: had?.bestBits ?? 20 };
        firstFinishDay[l.id] ??= '2026-01-01';
      }
      setProgress({ ...p, levels, firstFinishDay, guideDone: true });
    },
    richer: () => {
      const p = progress();
      setProgress({ ...p, bits: p.bits + 2000, gears: p.gears + 5, owned: [...new Set([...p.owned, ...LOOKS.filter((l) => !l.rule && l.bits <= 300 && !l.gears).map((l) => l.id)])] });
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
    restart: () => {
      save = { ...fresh(), maths: save.maths };
      write();
    },
  };
  return { backend, tools };
}
