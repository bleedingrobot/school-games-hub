/**
 * Tiny Town's database jobs kept in memory, doing what the migration's functions do (a save kept only if its version still
 * matches, version 0 meaning no save yet; a seed used once per pupil; an answer marked once; a cart finished once). The
 * preview keeps this in the browser; the tests use it in place of the database.
 */
import type { FactAnswer, FactStats } from '../maths/leitner';
import { nzDate } from '../kit/dayArc';
import type { Progress } from './progress';
import { unplayed, type KeptCart, type Saved, type Settings, type TinyTownServices } from './server';

export interface MemoryCart {
  player: string;
  seed: string;
  cart: KeptCart;
  day: string;
  finishedDay?: string;
  right?: number;
  bricks?: number;
}

export interface MemoryData {
  players: Record<string, Saved & { pieces?: number }>;
  carts: MemoryCart[];
  facts: Record<string, FactStats[]>;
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
export const emptyData = (): MemoryData => ({ players: {}, carts: [], facts: {} });

export function memoryServices(options: MemoryOptions = {}): TinyTownServices & { data: MemoryData } {
  const data: MemoryData = options.data ?? emptyData();
  const now = options.now ?? (() => Date.now());
  const day = () => nzDate(new Date(now()));
  const changed = () => options.changed?.(data);
  const find = (player: string, seed: string) => data.carts.find((c) => c.player === player && c.seed === seed);
  const write = (player: string, version: number, next: Partial<Saved> & { pieces?: number }): boolean => {
    const had = data.players[player] ?? unplayed();
    if (had.version !== version) return false;
    data.players[player] = { ...had, ...copy(next), version: had.version + 1 };
    changed();
    return true;
  };

  return {
    data,
    now,
    random: options.random ?? Math.random,
    settings: async () => (options.settings ? options.settings() : { enabled: true, maths: true }),
    load: async (player) => copy(data.players[player] ?? unplayed()),
    maths: async (player) => ({ facts: data.facts[player] ?? [], focus: null, settings: {} }),
    cartsToday: async (player, d) => ({
      started: data.carts.filter((c) => c.player === player && c.day === d).length,
      finished: data.carts.filter((c) => c.player === player && c.finishedDay === d).length,
    }),
    openCart: async (player) => {
      const c = data.carts.find((x) => x.player === player && x.cart.open);
      return c ? { seed: c.seed, cart: copy(c.cart) } : null;
    },
    startCart: async (player, seed, cart) => {
      if (find(player, seed)) return false;
      for (const c of data.carts) if (c.player === player) c.cart.open = false;
      data.carts.push({ player, seed, day: day(), cart: { maths: cart.maths, questions: copy(cart.questions), marks: {}, open: true } });
      changed();
      return true;
    },
    cart: async (player, seed) => {
      const c = find(player, seed);
      return c ? copy(c.cart) : null;
    },
    claim: async (player, seed, slot, right) => {
      const c = find(player, seed);
      if (!c || !c.cart.open || String(slot) in c.cart.marks) return false;
      c.cart.marks[String(slot)] = right;
      changed();
      return true;
    },
    finishCart: async (player, seed, version, progress: Progress, right, bricks) => {
      const c = find(player, seed);
      if (!c || !c.cart.open) return false;
      if (!write(player, version, { progress })) return false;
      c.cart.open = false;
      c.finishedDay = day();
      c.right = right;
      c.bricks = bricks;
      changed();
      return true;
    },
    saveProgress: async (player, version, progress) => write(player, version, { progress }),
    saveTown: async (player, version, progress, town, pieces) => write(player, version, { progress, town, pieces }),
    recordAnswers: async (player, once, answers) => {
      options.log?.answers.push({ player, once, answers });
    },
    awardPoints: async (player, points, once) => {
      options.log?.points.push({ player, points, once });
    },
    progressChanged: async () => undefined,
  };
}
