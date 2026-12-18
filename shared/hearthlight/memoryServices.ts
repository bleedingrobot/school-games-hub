/**
 * Hearthlight's database jobs kept in memory, doing what the migration's functions do (the save text kept as the latest
 * one; a seed used once; an answer marked once; a lantern closed after its last answer, with the tallies). The tests use
 * it in place of the database.
 *
 * Exports (keep stable): memoryServices(options?) -> HearthlightServices & { data }, emptyData(), MemoryData, MemoryOptions.
 */
import type { FactAnswer, FactStats } from '../maths/leitner';
import { nzDate } from '../kit/dayArc';
import type { Activity } from './config';
import { emptyTallies, type HearthlightServices, type KeptLantern, type Settings, type Tallies } from './server';

export interface MemoryData {
  players: Record<string, { save: string | null; tallies: Tallies; lastDay?: string }>;
  lanterns: (KeptLantern & { player: string })[];
  facts: Record<string, FactStats[]>;
  /** The `once` of every batch of answers, so one sent twice counts once. */
  recorded: string[];
}

export interface MemoryOptions {
  data?: MemoryData;
  settings?: () => Settings | null;
  now?: () => number;
  random?: () => number;
  /** Called after every change. */
  changed?: (data: MemoryData) => void;
  /** Everything recorded, for tests. */
  log?: { answers: { player: string; once: string; answers: FactAnswer[] }[]; points: { player: string; points: number; once: string }[] };
}

const copy = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
export const emptyData = (): MemoryData => ({ players: {}, lanterns: [], facts: {}, recorded: [] });

export function memoryServices(options: MemoryOptions = {}): HearthlightServices & { data: MemoryData } {
  const data: MemoryData = options.data ?? emptyData();
  const now = options.now ?? (() => Date.now());
  const changed = () => options.changed?.(data);
  const player0 = (player: string) => (data.players[player] ??= { save: null, tallies: emptyTallies() });

  return {
    data,
    now,
    random: options.random ?? Math.random,
    settings: async () => (options.settings ? options.settings() : { enabled: true }),
    loadSave: async (player) => data.players[player]?.save ?? null,
    tallies: async (player) => {
      const p = data.players[player];
      return p ? copy(p.tallies) : null;
    },
    maths: async (player) => ({ facts: data.facts[player] ?? [], focus: null, settings: {} }),
    openLantern: async (player) => {
      const v = data.lanterns.find((x) => x.player === player && x.open);
      return v ? copy({ seed: v.seed, questions: v.questions, marks: v.marks, open: v.open }) : null;
    },
    startLantern: async (player, seed, questions) => {
      if (data.lanterns.some((v) => v.player === player && v.seed === seed)) return false;
      for (const v of data.lanterns) if (v.player === player) v.open = false;
      data.lanterns.push({ player, seed, questions: copy(questions), marks: {}, open: true });
      changed();
      return true;
    },
    claim: async (player, seed, slot, right, activity: Activity) => {
      const v = data.lanterns.find((x) => x.player === player && x.seed === seed && x.open);
      if (!v || String(slot) in v.marks) return null;
      v.marks[String(slot)] = right;
      const p = player0(player);
      if (right) p.tallies[activity] += 1;
      const finished = Object.keys(v.marks).length >= v.questions.length;
      if (finished) {
        v.open = false;
        p.tallies.lanterns += 1;
        const day = nzDate(new Date(now()));
        if (p.lastDay !== day) {
          p.tallies.days += 1;
          p.lastDay = day;
        }
      }
      changed();
      return { finished, right: Object.values(v.marks).filter(Boolean).length };
    },
    saveText: async (player, save) => {
      player0(player).save = save;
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
