/**
 * Thrill Park's database jobs kept in memory, doing what the migration's functions do (a save kept only if its version still
 * matches, version 0 meaning no save yet; a seed used once per pupil; an answer marked once; a grant finished once). The
 * preview keeps this in the browser; the tests use it in place of the database.
 */
import type { FactAnswer, FactStats } from '../maths/leitner';
import { nzDate } from '../kit/dayArc';
import type { Progress } from './progress';
import { unplayed, type KeptGrant, type Saved, type Settings, type ThrillServices } from './server';

export interface MemoryGrant {
  player: string;
  seed: string;
  grant: KeptGrant;
  day: string;
  finishedDay?: string;
  right?: number;
  cash?: number;
}

export interface MemoryData {
  players: Record<string, Saved>;
  grants: MemoryGrant[];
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
export const emptyData = (): MemoryData => ({ players: {}, grants: [], facts: {} });

export function memoryServices(options: MemoryOptions = {}): ThrillServices & { data: MemoryData } {
  const data: MemoryData = options.data ?? emptyData();
  const now = options.now ?? (() => Date.now());
  const day = () => nzDate(new Date(now()));
  const changed = () => options.changed?.(data);
  const find = (player: string, seed: string) => data.grants.find((g) => g.player === player && g.seed === seed);
  const write = (player: string, version: number, next: Partial<Saved>): boolean => {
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
    grantsToday: async (player, d) => ({
      started: data.grants.filter((g) => g.player === player && g.day === d).length,
      finished: data.grants.filter((g) => g.player === player && g.finishedDay === d).length,
    }),
    openGrant: async (player) => {
      const g = data.grants.find((x) => x.player === player && x.grant.open);
      return g ? { seed: g.seed, grant: copy(g.grant) } : null;
    },
    startGrant: async (player, seed, grant) => {
      if (find(player, seed)) return false;
      for (const g of data.grants) if (g.player === player) g.grant.open = false;
      data.grants.push({ player, seed, day: day(), grant: { maths: grant.maths, questions: copy(grant.questions), marks: {}, open: true } });
      changed();
      return true;
    },
    grant: async (player, seed) => {
      const g = find(player, seed);
      return g ? copy(g.grant) : null;
    },
    claim: async (player, seed, slot, right) => {
      const g = find(player, seed);
      if (!g || !g.grant.open || String(slot) in g.grant.marks) return false;
      g.grant.marks[String(slot)] = right;
      changed();
      return true;
    },
    finishGrant: async (player, seed, version, progress: Progress, right, cash) => {
      const g = find(player, seed);
      if (!g || !g.grant.open) return false;
      if (!write(player, version, { progress })) return false;
      g.grant.open = false;
      g.finishedDay = day();
      g.right = right;
      g.cash = cash;
      changed();
      return true;
    },
    saveProgress: async (player, version, progress) => write(player, version, { progress }),
    savePark: async (player, version, progress, park, scenario, name, rides) => write(player, version, { progress, park, scenario, name, rides }),
    recordAnswers: async (player, once, answers) => {
      options.log?.answers.push({ player, once, answers });
    },
    awardPoints: async (player, points, once) => {
      options.log?.points.push({ player, points, once });
    },
    progressChanged: async () => undefined,
  };
}
