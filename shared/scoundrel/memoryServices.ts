/**
 * Dungeon Scoundrel's database jobs kept in memory, doing what the migration's functions do (the stash saved only if its
 * version still matches, version 0 meaning no save yet; a seed used once; an answer marked once; a visit closed after its
 * last answer, with the tallies; a finished go counted once, floors in order and within the day's new ones). The preview's trial backend
 * keeps this in the browser; the tests use it in place of the database.
 *
 * Exports (keep stable): memoryServices(options?) -> ScoundrelServices & { data }, emptyData(), MemoryData, MemoryOptions.
 */
import type { FactAnswer, FactStats } from '../maths/leitner';
import { nzDate } from '../kit/dayArc';
import type { Activity } from './config';
import { emptyTallies, type Finished, type KeptVisit, type Saved, type ScoundrelServices, type Settings } from './server';

export interface MemoryData {
  players: Record<string, Saved & { lastDay?: string; lastFinishDay?: string; lastFinishAt?: number; lastOnce?: string }>;
  visits: (KeptVisit & { player: string })[];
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
export const emptyData = (): MemoryData => ({ players: {}, visits: [], facts: {}, recorded: [] });

export function memoryServices(options: MemoryOptions = {}): ScoundrelServices & { data: MemoryData } {
  const data: MemoryData = options.data ?? emptyData();
  const now = options.now ?? (() => Date.now());
  const changed = () => options.changed?.(data);
  const player0 = (player: string) => (data.players[player] ??= { stash: {}, version: 1, tallies: emptyTallies(), level: 0, levelDay: null, levelToday: 0 });

  return {
    data,
    now,
    random: options.random ?? Math.random,
    settings: async () => (options.settings ? options.settings() : { enabled: true }),
    load: async (player) => {
      const p = data.players[player];
      return p ? copy({ stash: p.stash, version: p.version, tallies: p.tallies, level: p.level, levelDay: p.levelDay, levelToday: p.levelToday }) : null;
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
    finishGo: async (player, once, go, gapMs, allowed) => {
      const p = player0(player);
      const day = nzDate(new Date(now()));
      const used = p.levelDay === day ? p.levelToday : 0;
      const state = (result: Finished['result']): Finished => ({ result, level: p.level, used: p.levelDay === day ? p.levelToday : 0 });
      if (p.lastOnce === once) return state('again');
      if (go.floor > p.level + 1) return state('order');
      const fresh = go.floor === p.level + 1;
      if (fresh && allowed !== null && used >= allowed) return state('today');
      if (p.lastFinishAt !== undefined && now() - p.lastFinishAt < gapMs) return state('soon');
      const t = p.tallies;
      t.finishes += 1;
      if (p.lastFinishDay !== day) t.finishDays += 1;
      t.bopped += go.bopped;
      t.streak = Math.max(t.streak, go.streak);
      if (go.mode === 'deep') t.deep = Math.max(t.deep, go.rooms);
      if (go.mode === 'daily') t.daily = Math.max(t.daily, go.score);
      if (go.floor > 0) t.floors[String(go.floor)] = (t.floors[String(go.floor)] ?? 0) | go.stars;
      t.stars = Object.values(t.floors).reduce((n, bits) => n + (bits & 1) + ((bits >> 1) & 1) + ((bits >> 2) & 1), 0);
      t.charms = [...new Set([...t.charms, ...go.charms])].sort((x, y) => x - y);
      p.lastOnce = once;
      p.lastFinishDay = day;
      p.lastFinishAt = now();
      if (fresh) {
        p.level = go.floor;
        p.levelToday = used + 1;
        p.levelDay = day;
      }
      changed();
      return state('ok');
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
