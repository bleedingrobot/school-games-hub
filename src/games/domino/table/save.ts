/** The pupil's own save: stars, sets, bests, today's count of new levels and the party table as it was left. */
import { FREE_LEVELS } from '../../../../shared/domino/config';
import { LEVEL_COUNT } from './game/levels';
import { PLACEABLE_KINDS } from './game/pieces';
import type { PlaceableKind, PlacedPiece } from './game/types';
import { SETS } from './sets';

/** Reached the goal, knocked the star, answered for the gold star. */
export type Stars = [0 | 1, 0 | 1, 0 | 1];
export interface Save {
  stars: Record<string, Stars>;
  /** All the stars won (the leaderboard reads this, `party` and `fallen` from the kept text: keep the names). */
  sum: number;
  /** The most toppled in one go at the Topple Party. */
  party: number;
  /** Everything ever toppled. */
  fallen: number;
  sets: string[];
  set: string;
  /** Tries in a row that missed, by level (for offering the Magic hand). */
  misses: Record<string, number>;
  /** The NZ day `fresh` counts new levels finished on. */
  day: string;
  fresh: number;
  /** The party table: one short word for each piece. */
  table: string;
  room: number;
}

export const newSave = (): Save => ({ stars: {}, sum: 0, party: 0, fallen: 0, sets: SETS.filter((s) => !s.stars).map((s) => s.id), set: SETS[0].id, misses: {}, day: '', fresh: 0, table: '', room: 0 });

const whole = (v: unknown, most = 1e9): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(most, Math.floor(v)) : 0);

/** Reads a kept save; anything odd in it is left out. */
export function readSave(text: string | null | undefined): Save {
  const s = newSave();
  let raw: Partial<Record<keyof Save, unknown>>;
  try {
    raw = JSON.parse(text ?? '{}') as typeof raw;
  } catch {
    return s;
  }
  if (!raw || typeof raw !== 'object') return s;
  for (const [k, v] of Object.entries((raw.stars ?? {}) as Record<string, unknown>)) {
    const n = Number(k);
    if (Number.isInteger(n) && n >= 1 && n <= LEVEL_COUNT && Array.isArray(v)) s.stars[n] = [0, 1, 2].map((i) => (v[i] ? 1 : 0)) as Stars;
  }
  s.sum = starSum(s);
  s.party = whole(raw.party, 5000);
  s.fallen = whole(raw.fallen);
  if (Array.isArray(raw.sets)) for (const id of raw.sets) if (SETS.some((x) => x.id === id) && !s.sets.includes(id as string)) s.sets.push(id as string);
  if (typeof raw.set === 'string' && s.sets.includes(raw.set)) s.set = raw.set;
  for (const [k, v] of Object.entries((raw.misses ?? {}) as Record<string, unknown>)) if (whole(v)) s.misses[k] = whole(v, 99);
  if (typeof raw.day === 'string') s.day = raw.day;
  s.fresh = whole(raw.fresh, 99);
  if (typeof raw.table === 'string') s.table = raw.table.slice(0, 12_000);
  s.room = whole(raw.room, 4);
  return s;
}

export const starSum = (s: Save): number => Object.values(s.stars).reduce((n, x) => n + x[0] + x[1] + x[2], 0);
export const isDone = (s: Save, level: number): boolean => s.stars[level]?.[0] === 1;
/** The first level not finished yet, or null when all are. */
export function nextLevel(s: Save): number | null {
  for (let n = 1; n <= LEVEL_COUNT; n++) if (!isDone(s, n)) return n;
  return null;
}
/** `perDay` null: no limit today. */
export function levelState(s: Save, level: number, today: string, perDay: number | null): 'done' | 'open' | 'tomorrow' | 'locked' {
  if (isDone(s, level)) return 'done';
  if (level !== nextLevel(s)) return 'locked';
  return level <= FREE_LEVELS || perDay === null || (s.day === today ? s.fresh : 0) < perDay ? 'open' : 'tomorrow';
}

/** A go on a level that ended: the new save, and whether it was the first win. */
export function endGo(s: Save, level: number, run: { won: boolean; star: boolean; toppled: number }, today: string): Save {
  const had = s.stars[level] ?? [0, 0, 0], first = run.won && !had[0];
  const next: Save = { ...s, fallen: s.fallen + run.toppled, misses: { ...s.misses } };
  if (!run.won) {
    next.misses[level] = (s.misses[level] ?? 0) + 1;
    return next;
  }
  delete next.misses[level];
  next.stars = { ...s.stars, [level]: [1, had[1] || run.star ? 1 : 0, had[2]] };
  next.sum = starSum(next);
  if (first && level > FREE_LEVELS) Object.assign(next, { day: today, fresh: (s.day === today ? s.fresh : 0) + 1 });
  return next;
}
export function winGold(s: Save, level: number): Save {
  const had = s.stars[level] ?? [1, 0, 0], next = { ...s, stars: { ...s.stars, [level]: [had[0], had[1], 1] as Stars } };
  return { ...next, sum: starSum(next) };
}

/** What's in the Topple Party box: more of everything as the stars come in. */
export function partyBox(stars: number, extra = 0): Partial<Record<PlaceableKind, number>> {
  const more = (first: number, every: number, most: number) => (stars < first ? 0 : Math.min(most, 1 + Math.floor((stars - first) / every)));
  return {
    domino: 60 + Math.min(110, stars) + extra, tallDomino: 8 + Math.min(16, Math.floor(stars / 6)), giant: 2 + Math.min(8, Math.floor(stars / 12)), tower: 2 + Math.min(5, Math.floor(stars / 20)),
    stairs: more(12, 40, 2), bridge: more(12, 40, 2), lever: more(24, 60, 1), marble: more(24, 30, 3), ramp: more(24, 60, 1), spring: more(48, 60, 1), cannon: more(62, 24, 3),
  };
}

/** The party table in a few letters a piece: its kind, then x, z and turn in whole tenths and hundredths. */
export const packTable = (pieces: PlacedPiece[]): string =>
  pieces.map((p) => `${PLACEABLE_KINDS.indexOf(p.kind as PlaceableKind).toString(36)}${Math.round(p.x * 10)},${Math.round(p.z * 10)},${Math.round(p.rotY * 100)}`).join(';');
export function unpackTable(text: string): PlacedPiece[] {
  const out: PlacedPiece[] = [];
  for (const word of text.split(';')) {
    const kind = PLACEABLE_KINDS[parseInt(word[0], 36)], [x, z, r] = word.slice(1).split(',').map(Number);
    if (kind && [x, z, r].every(Number.isFinite)) out.push({ id: `p${out.length + 1}`, kind, x: x / 10, y: 0, z: z / 10, rotY: r / 100 });
  }
  return out;
}
