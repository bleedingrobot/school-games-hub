/**
 * Cinderwatch's server services kept in memory, for the tests: the same rules as the school's server (server.ts), with a
 * fixed maths focus and no database.
 */
import type { FactAnswer } from '../maths/leitner';
import type { Progress } from './progress';
import type { CinderwatchServices, FinishedBattle, KeptBattle, Saved, Settings } from './server';
import { unplayed } from './server';

export interface MemoryLog {
  answers: { player: string; once: string; answers: FactAnswer[] }[];
  points: { player: string; points: number; once: string }[];
  finished: { player: string; seed: string; result: FinishedBattle }[];
}

export function memoryServices(opts: { now: () => number; random: () => number; settings?: Settings; log?: MemoryLog }): CinderwatchServices {
  const saves = new Map<string, Saved>();
  const battles = new Map<string, KeptBattle & { player: string; finishedAt?: number }>();
  const log = opts.log;
  const day = (ms: number) => new Date(ms + 13 * 3600_000).toISOString().slice(0, 10);
  return {
    now: opts.now,
    random: opts.random,
    settings: async () => opts.settings ?? { enabled: true },
    load: async (player) => structuredClone(saves.get(player) ?? unplayed()),
    maths: async () => ({ facts: [], focus: null, settings: { enabledTables: [2, 5, 10] } }),
    finishedToday: async (player, d) => [...battles.values()].filter((b) => b.player === player && b.finishedAt !== undefined && day(b.finishedAt) === d).length,
    async start(player, seed, run) {
      if (battles.has(`${player}:${seed}`)) return false;
      for (const b of battles.values()) if (b.player === player) b.open = false;
      battles.set(`${player}:${seed}`, { player, land: run.land, questions: structuredClone(run.questions), marks: {}, open: true, startedAt: opts.now() });
      return true;
    },
    async battle(player, seed) {
      const b = battles.get(`${player}:${seed}`);
      return b ? structuredClone({ land: b.land, questions: b.questions, marks: b.marks, open: b.open, startedAt: b.startedAt }) : null;
    },
    async claim(player, seed, slot, right) {
      const b = battles.get(`${player}:${seed}`);
      if (!b || !b.open || String(slot) in b.marks) return false;
      b.marks[String(slot)] = right;
      return true;
    },
    async finish(player, seed, version, progress: Progress, result) {
      const b = battles.get(`${player}:${seed}`);
      const saved = saves.get(player);
      if (!b || !b.open || (saved?.version ?? 0) !== version) return false;
      saves.set(player, { progress: structuredClone(progress), version: version + 1 });
      b.open = false;
      b.finishedAt = opts.now();
      log?.finished.push({ player, seed, result });
      return true;
    },
    async saveProgress(player, version, progress) {
      if ((saves.get(player)?.version ?? 0) !== version) return false;
      saves.set(player, { progress: structuredClone(progress), version: version + 1 });
      return true;
    },
    async recordAnswers(player, once, answers) {
      log?.answers.push({ player, once, answers });
    },
    async awardPoints(player, points, once) {
      log?.points.push({ player, points, once });
    },
    async progressChanged() {},
  };
}
