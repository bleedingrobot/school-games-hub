/**
 * The `duo` function's database jobs kept in memory, doing what the migration's functions do. The previews keep it in the
 * browser (src/duo/backend.ts `trialDuo`); the tests use it in place of the database.
 */
import type { FactAnswer } from '../maths/leitner';
import { nzToday } from '../unlimited';
import { emptyTallies, type DuoServices, type KeptMatch, type KeptSet, type MathsContext, type Saved, type Settings } from './server';

export interface MemoryData {
  /** By `player|game`. */
  players: Record<string, Saved & { lastDay?: string; lastFinishDay?: string; lastFinishAt?: number }>;
  sets: (KeptSet & { player: string; game: string; open: boolean })[];
  matches: { match: number; game: string; seats: [string, string]; names: [string, string]; seed: number; setup: unknown }[];
  /** Answers and rounds already counted. */
  once: string[];
}

export interface MemoryOptions {
  data?: MemoryData;
  settings?: Partial<Settings>;
  secret?: string;
  rooms?: string;
  now?: () => number;
  random?: () => number;
  maths?: MathsContext;
  changed?: (data: MemoryData) => void;
  log?: { answers: FactAnswer[]; points: number[] };
}

const copy = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
export const emptyData = (): MemoryData => ({ players: {}, sets: [], matches: [], once: [] });

export function memoryServices(o: MemoryOptions = {}): DuoServices & { data: MemoryData } {
  const data = o.data ?? emptyData();
  const now = o.now ?? (() => Date.now());
  const row = (player: string, game: string) => (data.players[`${player}|${game}`] ??= { stash: {}, version: 1, tallies: emptyTallies() });
  const day = () => nzToday(new Date(now()));
  const changed = () => o.changed?.(data);
  const count = (player: string, game: string) => {
    const p = row(player, game);
    p.tallies.finishes += 1;
    if (p.lastFinishDay !== day()) p.tallies.finishDays += 1;
    p.lastFinishDay = day();
    p.lastFinishAt = now();
    return p.tallies;
  };
  return {
    data,
    now,
    random: o.random ?? Math.random,
    secret: o.secret ?? '',
    rooms: o.rooms ?? '',
    settings: async () => ({ enabled: true, friends: true, unlimited: false, double: false, ...o.settings }),
    load: async (player, game) => {
      const p = data.players[`${player}|${game}`];
      return p ? copy({ stash: p.stash, version: p.version, tallies: p.tallies }) : null;
    },
    maths: async () => o.maths ?? { facts: [], focus: null, settings: {} },
    openSet: async (player, game) => {
      const s = data.sets.find((x) => x.player === player && x.game === game && x.open);
      return s ? copy({ id: s.id, questions: s.questions, marks: s.marks }) : null;
    },
    keepSet: async (player, game, id, questions) => {
      data.sets = data.sets.filter((s) => !(s.player === player && s.game === game));
      data.sets.push({ player, game, id, questions: copy(questions), marks: {}, open: true });
      changed();
      return true;
    },
    mark: async (player, game, set, slot, right, activity) => {
      const s = data.sets.find((x) => x.player === player && x.game === game && x.id === set && x.open);
      if (!s || String(slot) in s.marks) return null;
      s.marks[String(slot)] = right;
      const p = row(player, game);
      if (right) {
        p.tallies.right += 1;
        p.tallies.won[activity] = (p.tallies.won[activity] ?? 0) + 1;
      }
      const finished = Object.keys(s.marks).length >= s.questions.length;
      if (finished) {
        s.open = false;
        p.tallies.sets += 1;
        if (p.lastDay !== day()) p.tallies.days += 1;
        p.lastDay = day();
      }
      changed();
      return { finished, right: Object.values(s.marks).filter(Boolean).length };
    },
    save: async (player, game, version, stash) => {
      const had = data.players[`${player}|${game}`];
      if (version === 0 ? !!had : had?.version !== version) return false;
      const p = row(player, game);
      p.stash = copy(stash);
      if (version > 0) p.version += 1;
      changed();
      return true;
    },
    accept: async () => null,
    match: async (player, game, match): Promise<KeptMatch | null> => {
      const m = data.matches.find((x) => x.match === match && x.game === game && x.seats.includes(player));
      return m ? { match, game, seat: m.seats[0] === player ? 0 : 1, names: m.names, seed: m.seed, setup: m.setup } : null;
    },
    finish: async (player, game, gapMs) => {
      const p = row(player, game);
      if (p.lastFinishAt !== undefined && now() - p.lastFinishAt < gapMs) return false;
      count(player, game);
      changed();
      return true;
    },
    finishFriend: async (player, game, f) => {
      const once = `${player}:${f.match}:${f.n}`;
      if (data.once.includes(once)) return false;
      data.once.push(once);
      const t = count(player, game);
      t.friends += 1;
      if (f.won) t.friendWins += 1;
      for (const [k, v] of Object.entries(f.add)) t.sums[k] = (t.sums[k] ?? 0) + v;
      for (const [k, v] of Object.entries(f.best)) t.bests[k] = Math.max(t.bests[k] ?? 0, v);
      for (const [k, v] of Object.entries(f.least)) t.bests[k] = Math.min(t.bests[k] ?? Infinity, v);
      changed();
      return true;
    },
    recordAnswers: async (_player, _game, once, answers) => {
      if (data.once.includes(once)) return;
      data.once.push(once);
      o.log?.answers.push(...answers);
    },
    awardPoints: async (_player, _game, points) => void o.log?.points.push(points),
    progressChanged: async () => undefined,
  };
}
