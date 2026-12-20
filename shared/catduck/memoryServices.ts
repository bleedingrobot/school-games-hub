/**
 * CatDuck Pinball's database jobs kept in memory, doing what the migration's functions do (the stash saved only if its
 * version still matches, version 0 meaning no save yet; a seed used once; an answer marked once; a visit closed after its
 * last answer, with the tallies). The preview's trial backend keeps this in the browser; the tests use it in place of the
 * database.
 *
 * Exports (keep stable): memoryServices(options?) -> CatDuckServices & { data }, emptyData(), MemoryData, MemoryOptions.
 */
import type { FactAnswer, FactStats } from '../maths/leitner';
import { nzDate } from '../kit/dayArc';
import { LEVELS, LEVELS_PER_DAY, TABLE_IDS, type Activity } from './config';
import { emptyLevels, emptyTallies, type CatDuckServices, type KeptVisit, type Saved, type Settings } from './server';

export interface MemoryData {
  players: Record<string, Saved & { lastDay?: string }>;
  visits: (KeptVisit & { player: string })[];
  facts: Record<string, FactStats[]>;
  /** Each pupil's levels per table, with the NZ day of the last one cleared. */
  levels?: Record<string, Record<string, { cleared: number; today: number; day: string }>>;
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
export const emptyData = (): MemoryData => ({ players: {}, visits: [], facts: {}, recorded: [] });

export function memoryServices(options: MemoryOptions = {}): CatDuckServices & { data: MemoryData } {
  const data: MemoryData = options.data ?? emptyData();
  const now = options.now ?? (() => Date.now());
  const changed = () => options.changed?.(data);
  const player0 = (player: string) => (data.players[player] ??= { stash: {}, version: 1, tallies: emptyTallies() });

  return {
    data,
    now,
    random: options.random ?? Math.random,
    settings: async () => (options.settings ? options.settings() : { enabled: true }),
    load: async (player) => {
      const p = data.players[player];
      return p ? copy({ stash: p.stash, version: p.version, tallies: p.tallies }) : null;
    },
    maths: async (player) => ({ facts: data.facts[player] ?? [], focus: null, settings: {} }),
    openVisit: async (player) => {
      const v = data.visits.find((x) => x.player === player && x.open);
      return v ? copy({ seed: v.seed, questions: v.questions, marks: v.marks, open: v.open }) : null;
    },
    startVisit: async (player, seed, questions) => {
      if (data.visits.some((v) => v.player === player && v.seed === seed)) return false;
      for (const v of data.visits) if (v.player === player) v.open = false;
      data.visits.push({ player, seed, questions: copy(questions), marks: {}, open: true });
      changed();
      return true;
    },
    claim: async (player, seed, slot, right, activity: Activity) => {
      const v = data.visits.find((x) => x.player === player && x.seed === seed && x.open);
      if (!v || String(slot) in v.marks) return null;
      v.marks[String(slot)] = right;
      const p = player0(player);
      if (right) p.tallies[activity] = (p.tallies[activity] ?? 0) + 1;
      const finished = Object.keys(v.marks).length >= v.questions.length;
      if (finished) {
        v.open = false;
        p.tallies.visits += 1;
        const day = nzDate(new Date(now()));
        if (p.lastDay !== day) {
          p.tallies.days += 1;
          p.lastDay = day;
        }
      }
      changed();
      return { finished, right: Object.values(v.marks).filter(Boolean).length };
    },
    levels: async (player) => {
      const out = emptyLevels();
      const day = nzDate(new Date(now()));
      for (const t of TABLE_IDS) {
        const row = data.levels?.[player]?.[t];
        if (row) out[t] = { cleared: row.cleared, today: row.day === day ? row.today : 0 };
      }
      return out;
    },
    clearLevel: async (player, table, level) => {
      const day = nzDate(new Date(now()));
      data.levels ??= {};
      const mine = (data.levels[player] ??= {});
      const row = (mine[table] ??= { cleared: 0, today: 0, day });
      if (row.day !== day) Object.assign(row, { today: 0, day });
      if (level !== row.cleared + 1 || level > LEVELS || row.today >= LEVELS_PER_DAY) return null;
      row.cleared = level;
      row.today += 1;
      changed();
      return { cleared: row.cleared, today: row.today };
    },
    saveStash: async (player, version, stash) => {
      // Version 0: the first save (none kept yet). A row a marked answer made starts at version 1, like the database's.
      const had = data.players[player];
      if (version === 0 ? !!had : had?.version !== version) return false;
      const p = player0(player);
      p.stash = copy(stash);
      if (version > 0) p.version += 1;
      changed();
      return true;
    },
    recordAnswers: async (player, once, answers) => {
      options.log?.answers.push({ player, once, answers });
      if (data.recorded.includes(once)) return;
      data.recorded.push(once);
      changed();
    },
    awardPoints: async (player, points, once) => {
      options.log?.points.push({ player, points, once });
    },
    progressChanged: async () => undefined,
  };
}
