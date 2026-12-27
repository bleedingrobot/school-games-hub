/**
 * Potion Shop's database jobs kept in memory, doing what the migration's functions do (a save lands only if its version
 * still matches; points once per `once`). The preview keeps this in the browser; the server function's tests use it in
 * place of the database.
 */
import type { FactAnswer, FactStats } from '../maths/leitner';
import type { MathsFocus } from '../maths/focus';
import type { PotionServices, Saved } from './handle';
import { parseSaved, toRow } from './handle';

export interface MemoryData {
  players: Record<string, { row: ReturnType<typeof toRow>; version: number }>;
}

export interface MemoryOptions {
  data?: MemoryData;
  enabled?: () => boolean;
  facts?: () => FactStats[];
  focus?: () => MathsFocus | undefined;
  now?: () => number;
  /** Called after every change (the preview saves here). */
  changed?: (data: MemoryData) => void;
  /** Everything recorded, for tests. */
  log?: { points: { player: string; points: number; once: string }[]; answers: { once: string; answer: FactAnswer }[] };
}

const copy = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
export const emptyData = (): MemoryData => ({ players: {} });

export function memoryServices(options: MemoryOptions = {}): PotionServices & { data: MemoryData } {
  const data: MemoryData = options.data ?? emptyData();
  const now = options.now ?? (() => Date.now());
  const points = new Set<string>();
  const answers = new Set<string>();
  let counter = 0;

  return {
    data,
    now,
    randomHex: (bytes) => {
      counter++;
      return (now().toString(16) + counter.toString(16).padStart(8, '0')).padStart(bytes * 2, '0').slice(-bytes * 2);
    },
    settings: async () => ({ enabled: options.enabled ? options.enabled() : true }),
    load: async (player): Promise<Saved | null> => {
      const p = data.players[player];
      return p ? parseSaved(copy(p.row), p.version, now()) : null;
    },
    async save(player, version, saved) {
      const p = data.players[player];
      if ((p?.version ?? 0) !== version) return false;
      data.players[player] = { row: copy(toRow(saved)), version: version + 1 };
      options.changed?.(data);
      return true;
    },
    async maths() {
      // The literacy preview fills in this focus.
      const picked = { focus: null as MathsFocus | null };
      return { facts: options.facts?.() ?? [], settings: {}, focus: options.focus?.() ?? picked.focus ?? undefined };
    },
    async recordAnswers(_player, once, list) {
      if (answers.has(once)) return;
      answers.add(once);
      for (const answer of list) options.log?.answers.push({ once, answer });
    },
    async awardPoints(player, pts, once) {
      if (points.has(once)) return;
      points.add(once);
      options.log?.points.push({ player, points: pts, once });
    },
    progressChanged: async () => {},
    // Everyone kept here is one class (the preview and tests).
    classCauldron: async (_player, week) => {
      const rows = Object.values(data.players).map((p) => (p.row.shop as { week?: { id?: string; right?: number } }).week);
      return { filled: rows.reduce((sum, w) => sum + (w?.id === week ? (w.right ?? 0) : 0), 0), members: Math.max(1, rows.length) };
    },
  };
}
