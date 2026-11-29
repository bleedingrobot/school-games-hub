/**
 * Neon Jump's database jobs kept in memory, doing what the migration's functions do (progress saved only if its version
 * still matches, version 0 meaning no save yet; a seed used once per pupil; an answer marked once; a run finished once).
 * The preview's trial backend keeps this in the browser; the tests use it in place of the database.
 *
 * Exports (keep stable): memoryServices(options?) -> NeonJumpServices & { data }, emptyData(), MemoryData, MemoryRun,
 * MemoryOptions.
 */
import type { FactAnswer, FactStats } from '../maths/leitner';
import { nzDate } from '../kit/dayArc';
import { unplayed, type FinishedRun, type KeptRun, type MathsContext, type NeonJumpServices, type Saved, type Settings } from './server';

export interface MemoryRun {
  player: string;
  seed: string;
  run: KeptRun;
  day: string;
  finished?: FinishedRun;
  finishedDay?: string;
}

export interface MemoryData {
  players: Record<string, Saved>;
  runs: MemoryRun[];
  facts: Record<string, FactStats[]>;
  /** The `once` of every batch of answers or points, so one sent twice counts once. */
  recorded: string[];
}

export interface MemoryOptions {
  data?: MemoryData;
  settings?: () => Settings | null;
  now?: () => number;
  random?: () => number;
  /** Called after every change (the trial backend saves here). */
  changed?: (data: MemoryData) => void;
  /** Everything recorded, for tests. */
  log?: { answers: { player: string; once: string; answers: FactAnswer[] }[]; points: { player: string; points: number; once: string }[] };
}

const copy = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
export const emptyData = (): MemoryData => ({ players: {}, runs: [], facts: {}, recorded: [] });

export function memoryServices(options: MemoryOptions = {}): NeonJumpServices & { data: MemoryData } {
  const data: MemoryData = options.data ?? emptyData();
  const now = options.now ?? (() => Date.now());
  const saved = () => options.changed?.(data);
  const find = (player: string, seed: string) => data.runs.find((r) => r.player === player && r.seed === seed);
  const save = (player: string, version: number, progress: Saved['progress']): boolean => {
    const had = data.players[player] ?? unplayed();
    if (had.version !== version) return false;
    data.players[player] = { progress: copy(progress), version: had.version + 1 };
    return true;
  };

  return {
    data,
    now,
    random: options.random ?? Math.random,
    settings: async () => (options.settings ? options.settings() : { enabled: true, maths: true, unlimited: false }),
    load: async (player) => copy(data.players[player] ?? unplayed()),
    maths: async (player): Promise<MathsContext> => ({ facts: copy(data.facts[player] ?? []), focus: null, settings: {} }),
    async runsToday(player, day) {
      const mine = data.runs.filter((r) => r.player === player);
      const finished = mine.filter((r) => r.finishedDay === day).length;
      return { started: mine.filter((r) => r.day === day).length, finished, wins: finished };
    },
    async start(player, seed, run) {
      if (find(player, seed)) return false;
      for (const r of data.runs) if (r.player === player) r.run.open = false;
      data.runs.push({ player, seed, day: nzDate(new Date(now())), run: { ...copy(run), marks: {}, open: true, startedAt: now() } });
      saved();
      return true;
    },
    run: async (player, seed) => {
      const r = find(player, seed);
      return r ? copy(r.run) : null;
    },
    async claim(player, seed, slot, right) {
      const r = find(player, seed);
      if (!r || !r.run.open || String(slot) in r.run.marks) return false;
      r.run.marks[String(slot)] = right;
      saved();
      return true;
    },
    async finish(player, seed, version, progress, result) {
      const r = find(player, seed);
      if (!r || !r.run.open || !save(player, version, progress)) return false;
      r.run.open = false;
      r.finished = copy(result);
      r.finishedDay = nzDate(new Date(now()));
      saved();
      return true;
    },
    async saveWorkshop(player, version, progress) {
      const done = save(player, version, progress);
      if (done) saved();
      return done;
    },
    async recordAnswers(player, once, answers) {
      if (data.recorded.includes(once)) return;
      data.recorded.push(once);
      options.log?.answers.push({ player, once, answers: copy(answers) });
      saved();
    },
    async awardPoints(player, points, once) {
      if (data.recorded.includes(once)) return;
      data.recorded.push(once);
      options.log?.points.push({ player, points, once });
      saved();
    },
    progressChanged: async () => undefined,
  };
}
