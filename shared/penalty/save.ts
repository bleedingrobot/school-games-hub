/**
 * Penalty Shootout's own save (docs/PENALTY-PLAN.md): the cup, the fans, what is won and worn, and the bests. The shared `duo`
 * function keeps it (public.duo_players.stash) and it decides nothing that counts for points or achievements. Pure functions, so
 * the page and the tests use the same ones. The leaderboard reads `streak`, `saves`, `stars` and `fans` (the migration).
 */
import type { Seat } from '../duo/types';
import { turnsLeft } from '../unlimited';
import { FANS, FREE, LOOK_KINDS, LOOKS, NEW_RIVALS_A_DAY, OPEN_AT_START, RIVALS, type Look, type LookKind } from './config';
import { readWear, starGoalMet, type PenaltyView, type Setup, type Wear } from './duo';

export interface PenaltySave {
  /** Stars against each rival, as bits: 1 won, 2 saved two, 4 the rival's own challenge. */
  cup: Record<string, number>;
  /** Losses in a row against each rival (they get easier to read). */
  lost: Record<string, number>;
  /** Rivals open, the NZ day of the newest one, and how many opened that day. */
  open: number;
  day: string;
  newToday: number;
  fans: number;
  /** Looks won, by id. */
  looks: string[];
  wear: Wear;
  /** Bests and totals. */
  streak: number;
  goals: number;
  saves: number;
  stars: number;
  rounds: number;
  /** Seen the welcome. */
  guide: boolean;
  /** The ground for friends' matches. */
  ground: number;
  /** The last friends' round rewarded (`match:round`), so coming back to its result doesn't pay twice. */
  last: string;
}

export interface Today { today: string; unlimited: boolean; double: boolean }

const count = (v: unknown, most = 10_000_000): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(most, Math.floor(v))) : 0);
const bitsOf = (n: number) => (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1);
export const starsOf = (s: PenaltySave, rival: number): number => bitsOf(s.cup[rival] ?? 0);

/** Any save, old, odd or none, made safe. */
export function readSave(raw: Record<string, unknown> | null, today: string): PenaltySave {
  const r = raw ?? {};
  const numbers = (v: unknown, most: number): Record<string, number> =>
    Object.fromEntries(Object.entries(v && typeof v === 'object' ? v : {}).filter(([k]) => /^\d+$/.test(k) && Number(k) < RIVALS.length).map(([k, n]) => [k, count(n, most)]));
  const cup = numbers(r.cup, 7);
  const looks = Array.isArray(r.looks) ? LOOKS.filter((l) => (r.looks as unknown[]).includes(l.id)).map((l) => l.id) : [];
  const wear = readWear(r.wear ?? {}, 0);
  for (const k of LOOK_KINDS) if (wear[k] >= FREE[k] && !looks.includes(`${k}${wear[k]}`)) wear[k] = 0;
  return {
    cup, lost: numbers(r.lost, 99), looks, wear,
    open: Math.min(RIVALS.length, Math.max(OPEN_AT_START, count(r.open, RIVALS.length))),
    // The first day already has three new ones.
    day: typeof r.day === 'string' ? r.day : today, newToday: typeof r.day === 'string' ? count(r.newToday, 99) : NEW_RIVALS_A_DAY,
    fans: count(r.fans), streak: count(r.streak, 400), goals: count(r.goals), saves: count(r.saves),
    stars: Object.values(cup).reduce((n, b) => n + bitsOf(b), 0), rounds: count(r.rounds), guide: r.guide === true, ground: count(r.ground, 3), last: typeof r.last === 'string' ? r.last.slice(0, 40) : '',
  };
}

/** Opens the next rival if every open one is beaten and today has one left. `more`: another opens tomorrow. */
export function openNext(s: PenaltySave, t: Today): PenaltySave {
  const beaten = Array.from({ length: s.open }, (_, i) => i).every((i) => (s.cup[i] ?? 0) & 1);
  if (!beaten || s.open >= RIVALS.length) return s;
  const used = s.day === t.today ? s.newToday : 0;
  const left = turnsLeft(NEW_RIVALS_A_DAY, used, t);
  if (left !== null && left <= 0) return s;
  return { ...s, open: s.open + 1, day: t.today, newToday: used + 1 };
}
export const comesTomorrow = (s: PenaltySave): boolean => s.open < RIVALS.length && Array.from({ length: s.open }, (_, i) => i).every((i) => (s.cup[i] ?? 0) & 1);

export interface Outcome {
  save: PenaltySave;
  fans: number;
  /** Where the fans came from, for the result card. */
  lines: { words: string; fans: number }[];
  /** Bits of the three stars got this time, and those that are new. */
  stars: number;
  newStars: number;
  bestStreak: boolean;
  opened: number | null;
}

/** A round is over: what it won, and the save after it. */
export function finishRound(before: PenaltySave, setup: Setup, v: PenaltyView, seat: Seat, t: Today): Outcome {
  const s: PenaltySave = { ...before, cup: { ...before.cup }, lost: { ...before.lost } };
  const won = v.w === seat;
  const by = v.sc[seat] - v.sc[seat === 0 ? 1 : 0];
  let stars = 0;
  let newStars = 0;
  if (setup.mode === 'cup') {
    const r = RIVALS[setup.rival];
    stars = (won ? 1 : 0) | (v.t.saves >= 2 ? 2 : 0) | (starGoalMet(r.star, v.t, won, by) ? 4 : 0);
    newStars = stars & ~(s.cup[setup.rival] ?? 0);
    s.cup[setup.rival] = (s.cup[setup.rival] ?? 0) | stars;
    s.lost[setup.rival] = won ? 0 : (s.lost[setup.rival] ?? 0) + 1;
  }
  const bestStreak = setup.mode === 'streak' && streakScore(v) > s.streak;
  if (bestStreak) s.streak = streakScore(v);
  const lines = [
    { words: 'Finished', fans: FANS.finish },
    { words: `${v.t.goals} ${v.t.goals === 1 ? 'goal' : 'goals'}`, fans: v.t.goals * FANS.goal },
    { words: `${v.t.saves} ${v.t.saves === 1 ? 'save' : 'saves'}`, fans: v.t.saves * FANS.save },
    ...(won ? [{ words: 'You won', fans: FANS.win }] : []),
    ...(newStars ? [{ words: 'New stars', fans: bitsOf(newStars) * FANS.star }] : []),
  ].filter((l) => l.fans > 0);
  let fans = lines.reduce((n, l) => n + l.fans, 0);
  if (setup.mode === 'friend') {
    lines.push({ words: 'Friend match: double!', fans });
    fans *= 2;
  }
  s.fans += fans;
  s.goals += v.t.goals;
  s.saves += v.t.saves;
  s.rounds++;
  s.stars = Object.values(s.cup).reduce((n, b) => n + bitsOf(b), 0);
  const after = openNext(s, t);
  return { save: after, fans, lines, stars, newStars, bestStreak, opened: after.open > s.open ? after.open - 1 : null };
}

/** Streak Run's score: goals and saves together. */
export const streakScore = (v: Pick<PenaltyView, 't'>): number => v.t.goals + v.t.saves;

export const isFree = (kind: LookKind, i: number): boolean => i < FREE[kind];
export const isWon = (s: PenaltySave, kind: LookKind, i: number): boolean => isFree(kind, i) || s.looks.includes(`${kind}${i}`);
export const lookOf = (kind: LookKind, i: number): Look | undefined => LOOKS.find((l) => l.id === `${kind}${i}`);
/** The next look the fans will bring, or null when all are open. */
export const nextLook = (s: PenaltySave): Look | null => LOOKS.find((l) => l.fans > s.fans) ?? null;
/** Looks waiting to be won with a right answer. */
export const waitingLooks = (s: PenaltySave): Look[] => LOOKS.filter((l) => l.fans <= s.fans && !s.looks.includes(l.id));
export const winLook = (s: PenaltySave, id: string): PenaltySave => {
  const l = LOOKS.find((x) => x.id === id);
  if (!l || s.looks.includes(id)) return s;
  return { ...s, looks: [...s.looks, id], wear: { ...s.wear, [l.kind]: Number(id.slice(l.kind.length)) } };
};

/** Two devices saved: keep the best of both, so nothing won is lost. */
export function mergeSaves(mine: PenaltySave, kept: PenaltySave): PenaltySave {
  const cup: Record<string, number> = { ...kept.cup };
  for (const [k, b] of Object.entries(mine.cup)) cup[k] = (cup[k] ?? 0) | b;
  const newer = mine.day >= kept.day ? mine : kept;
  return {
    ...mine, cup, looks: LOOKS.filter((l) => mine.looks.includes(l.id) || kept.looks.includes(l.id)).map((l) => l.id),
    open: Math.max(mine.open, kept.open), day: newer.day, newToday: mine.day === kept.day ? Math.max(mine.newToday, kept.newToday) : newer.newToday,
    fans: Math.max(mine.fans, kept.fans), streak: Math.max(mine.streak, kept.streak), goals: Math.max(mine.goals, kept.goals),
    saves: Math.max(mine.saves, kept.saves), rounds: Math.max(mine.rounds, kept.rounds),
    stars: Object.values(cup).reduce((n, b) => n + bitsOf(b), 0), guide: mine.guide || kept.guide,
  };
}

