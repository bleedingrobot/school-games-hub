/**
 * Claw Machine's database jobs kept in memory, doing what the migration's functions do (the wallet filled once a NZ day;
 * a coin spent for a go; one catch per go; an answer marked once with its coins or stars; a crate closed after its last
 * answer). The preview's trial backend keeps this in the browser; the tests use it in place of the database.
 *
 * Exports (keep stable): memoryServices(options?) -> ClawServices & { data }, emptyData(), MemoryData, MemoryOptions.
 */
import type { FactAnswer, FactStats } from '../maths/leitner';
import { nzDate } from '../kit/dayArc';
import { COINS_RIGHT, COINS_WRONG, DAILY_COINS, MAX_COINS, toyDef, type Activity } from './config';
import { emptyTallies, type ClawServices, type KeptVisit, type Settings, type Tallies } from './server';

interface Player {
  tallies: Tallies;
  /** NZ day of the last wallet fill, and of the last crate finished. */
  coinDay?: string;
  lastDay?: string;
  /** A coin was spent and its go hasn't caught anything yet. */
  pending?: boolean;
  /** Stars of the last catch, and whether they were doubled already. */
  lastStars?: number;
  doubled?: boolean;
}

export interface MemoryData {
  players: Record<string, Player>;
  visits: (KeptVisit & { player: string })[];
  facts: Record<string, FactStats[]>;
  recorded: string[];
}

export interface MemoryOptions {
  data?: MemoryData;
  settings?: () => Settings | null;
  now?: () => number;
  random?: () => number;
  changed?: (data: MemoryData) => void;
  log?: { answers: { player: string; once: string; answers: FactAnswer[] }[]; points: { player: string; points: number; once: string }[] };
}

const copy = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
export const emptyData = (): MemoryData => ({ players: {}, visits: [], facts: {}, recorded: [] });

export function memoryServices(options: MemoryOptions = {}): ClawServices & { data: MemoryData } {
  const data: MemoryData = options.data ?? emptyData();
  const now = options.now ?? (() => Date.now());
  const changed = () => options.changed?.(data);
  const today = () => nzDate(new Date(now()));
  /** The pupil's row, with the wallet filled up for a new NZ day (as claw_load does). */
  const player0 = (player: string): Player => {
    const p = (data.players[player] ??= { tallies: emptyTallies() });
    p.tallies = { ...emptyTallies(), ...p.tallies };
    if (p.coinDay !== today()) {
      p.coinDay = today();
      p.tallies.coins = Math.max(p.tallies.coins, DAILY_COINS);
    }
    return p;
  };

  return {
    data,
    now,
    random: options.random ?? Math.random,
    settings: async () => (options.settings ? options.settings() : { enabled: true }),
    load: async (player) => {
      const p = player0(player);
      changed();
      return copy(p.tallies);
    },
    spend: async (player) => {
      const p = player0(player);
      if (p.tallies.coins <= 0) return null;
      p.tallies.coins -= 1;
      p.tallies.grabs += 1;
      p.pending = true;
      changed();
      return p.tallies.coins;
    },
    caught: async (player, toy) => {
      const p = player0(player);
      if (!p.pending) return null;
      const stars = toyDef(toy).stars;
      p.pending = false;
      p.tallies.catches += 1;
      p.tallies.stars += stars;
      p.tallies.album[toy] = (p.tallies.album[toy] ?? 0) + 1;
      p.lastStars = stars;
      p.doubled = false;
      changed();
      return copy(p.tallies);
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
      const t = p.tallies;
      if (activity === 'coins') {
        t.coins = Math.min(MAX_COINS, t.coins + (right ? COINS_RIGHT : COINS_WRONG));
        if (right) t.coinsRight += 1;
      } else if (activity === 'grip') {
        if (right) t.grip += 1;
      } else if (right && !p.doubled && (p.lastStars ?? 0) > 0) {
        t.double += 1;
        t.stars += p.lastStars ?? 0;
        p.doubled = true;
      }
      const finished = Object.keys(v.marks).length >= v.questions.length;
      if (finished) {
        v.open = false;
        t.visits += 1;
        if (p.lastDay !== today()) {
          t.days += 1;
          p.lastDay = today();
        }
      }
      changed();
      return { finished, right: Object.values(v.marks).filter(Boolean).length, coins: t.coins, stars: t.stars };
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
