/**
 * Boost Ball's database jobs kept in memory, doing what the migration's functions do (progress saved only if its version still
 * matches, version 0 meaning no save yet; a seed used once per pupil; an answer marked once; a match finished once). The
 * preview's trial backend keeps this in the browser; the tests use it in place of the database.
 *
 * Exports (keep stable): memoryServices(options?) -> BoostballServices & { data }, emptyData(), MemoryData, MemoryMatch, MemoryOptions.
 */
import type { FactAnswer, FactStats } from '../maths/leitner';
import type { MathsContext } from '../maths/serverQuestions';
import { nzDate } from '../kit/dayArc';
import { unplayed, type BoostballServices, type FinishedMatch, type KeptMatch, type Saved, type Settings } from './server';

export interface MemoryMatch {
  player: string;
  seed: string;
  match: KeptMatch;
  day: string;
  finished?: FinishedMatch;
  finishedDay?: string;
}

export interface MemoryData {
  players: Record<string, Saved>;
  matches: MemoryMatch[];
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
export const emptyData = (): MemoryData => ({ players: {}, matches: [], facts: {}, recorded: [] });

export function memoryServices(options: MemoryOptions = {}): BoostballServices & { data: MemoryData } {
  const data: MemoryData = options.data ?? emptyData();
  const now = options.now ?? (() => Date.now());
  const saved = () => options.changed?.(data);
  const find = (player: string, seed: string) => data.matches.find((m) => m.player === player && m.seed === seed);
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
    settings: async () => (options.settings ? options.settings() : { enabled: true, unlimited: false }),
    load: async (player) => copy(data.players[player] ?? unplayed()),
    maths: async (player): Promise<MathsContext> => ({ facts: copy(data.facts[player] ?? []), settings: {} }),
    async matchesToday(player, day) {
      const mine = data.matches.filter((m) => m.player === player);
      return { started: mine.filter((m) => m.day === day).length, finished: mine.filter((m) => m.finishedDay === day).length };
    },
    async start(player, seed, match, day) {
      if (find(player, seed)) return false;
      for (const m of data.matches) if (m.player === player) m.match.open = false;
      data.matches.push({ player, seed, day, match: { ...copy(match), marks: {}, open: true, startedAt: now() } });
      saved();
      return true;
    },
    match: async (player, seed) => {
      const m = find(player, seed);
      return m ? copy(m.match) : null;
    },
    async claim(player, seed, slot, right) {
      const m = find(player, seed);
      if (!m || !m.match.open || String(slot) in m.match.marks) return false;
      m.match.marks[String(slot)] = right;
      saved();
      return true;
    },
    async finish(player, seed, version, progress, result) {
      const m = find(player, seed);
      if (!m || !m.match.open || !save(player, version, progress)) return false;
      m.match.open = false;
      m.finished = copy(result);
      m.finishedDay = nzDate(new Date(now()));
      saved();
      return true;
    },
    async quit(player, seed) {
      const m = find(player, seed);
      if (!m || !m.match.open) return false;
      m.match.open = false;
      saved();
      return true;
    },
    async saveProgress(player, version, progress) {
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
