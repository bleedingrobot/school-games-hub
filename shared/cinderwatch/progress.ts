/**
 * A pupil's Cinderwatch progress as cinderwatch_saves.progress keeps it, and the pure rules on it: which lands are open, what a
 * finished battle adds, and the next-step line. The migration's counts read these same field names.
 */
import { LANDS, MAX_FLAMES, WAVES_PER_BATTLE, landByN } from './config';
import { turnsToday } from '../unlimited';

export interface LandRecord {
  /** Battles finished here (won or lost). */
  plays: number;
  /** Battles won (boss beaten). */
  wins: number;
  /** Most waves survived in one battle (5 = won). */
  best: number;
  /** Most flames left after a win (20 = not one lost). */
  bestFlames: number;
  /** The NZ day (YYYY-MM-DD) of the first win here; the next land opens the day after (James, 18 Dec 2026 NZ: one new
   * land a day). Saves from before that have none, and their next land is open. */
  wonOn?: string;
}

export interface Progress {
  /** By land number, "1" to "20". */
  lands: Record<string, LandRecord>;
  battles: number;
  wins: number;
  /** Waves survived, all battles. */
  waves: number;
  /** Towers built or upgraded (each took a right answer). */
  builds: number;
  /** Monsters beaten, all battles. */
  slain: number;
  /** Battles won without losing a flame. */
  flawless: number;
  /** The guided first battle is done or skipped. */
  guideDone: boolean;
}

export const emptyProgress = (): Progress => ({ lands: {}, battles: 0, wins: 0, waves: 0, builds: 0, slain: 0, flawless: 0, guideDone: false });

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const whole = (v: unknown, max = 1e9): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0);

/** A saved progress with every field present and sane (an odd or old save never breaks the game). */
export function readProgress(raw: unknown): Progress {
  const p = emptyProgress();
  if (!raw || typeof raw !== 'object') return p;
  const r = raw as Record<string, unknown>;
  for (const key of ['battles', 'wins', 'waves', 'builds', 'slain', 'flawless'] as const) p[key] = whole(r[key]);
  p.guideDone = r.guideDone === true;
  const lands = r.lands && typeof r.lands === 'object' ? (r.lands as Record<string, unknown>) : {};
  for (const land of LANDS) {
    const rec = lands[String(land.n)] as Record<string, unknown> | undefined;
    if (!rec || typeof rec !== 'object') continue;
    p.lands[String(land.n)] = { plays: whole(rec.plays), wins: whole(rec.wins), best: whole(rec.best, WAVES_PER_BATTLE), bestFlames: whole(rec.bestFlames, MAX_FLAMES) };
    if (typeof rec.wonOn === 'string' && DAY.test(rec.wonOn)) p.lands[String(land.n)].wonOn = rec.wonOn;
  }
  return p;
}

export const landsWon = (p: Progress): number => LANDS.filter((l) => (p.lands[String(l.n)]?.wins ?? 0) > 0).length;

/** Land 1 is always open; each next land opens the NZ day after the one before it is first won (one new land a day).
 * `today` is the NZ day (YYYY-MM-DD). */
/** Lands first won today. */
const newToday = (p: Progress, today: string): number => Object.values(p.lands).filter((r) => r.wonOn === today).length;

/** Land 1 is always open; each next land opens the NZ day after the one before it is first won (one new land a day).
 * `today` is the NZ day (YYYY-MM-DD). The teacher's "Unlimited today" opens it straight away; a Century Chest Double Turns
 * Day (`double`) lets two new lands open today. A land once won stays open. */
export const landOpen = (p: Progress, n: number, today: string, unlimited = false, double = false): boolean => {
  if (!landByN(n)) return false;
  if (n === 1 || (p.lands[String(n)]?.wins ?? 0) > 0) return true;
  const before = p.lands[String(n - 1)];
  if (!before || before.wins === 0) return false;
  return unlimited || !before.wonOn || before.wonOn < today || newToday(p, today) < turnsToday(1, double);
};

/** Is land n waiting for tomorrow (the land before it is won, but today's new land is used)? */
export const opensTomorrow = (p: Progress, n: number, today: string, unlimited = false, double = false): boolean =>
  !!landByN(n) && n > 1 && (p.lands[String(n - 1)]?.wins ?? 0) > 0 && !landOpen(p, n, today, unlimited, double);

/** The furthest open land. */
export const furthestOpen = (p: Progress, today: string, unlimited = false, double = false): number =>
  LANDS.filter((l) => landOpen(p, l.n, today, unlimited, double)).reduce((m, l) => Math.max(m, l.n), 1);

export interface BattleSummary {
  land: number;
  won: boolean;
  /** Waves survived (5 when won). */
  waves: number;
  /** Flames left (0 when lost). */
  flames: number;
  slain: number;
  /** Right answers in the battle: each built or upgraded a tower. */
  builds: number;
}

export interface Added {
  progress: Progress;
  /** This land was won for the first time. */
  firstWin: boolean;
  /** The next land, which opens tomorrow (NZ) after this first win. */
  opened: number | null;
}

export function addBattle(before: Progress, b: BattleSummary, today: string): Added {
  const p: Progress = { ...before, lands: { ...before.lands } };
  const key = String(b.land);
  const old = p.lands[key] ?? { plays: 0, wins: 0, best: 0, bestFlames: 0 };
  const firstWin = b.won && old.wins === 0;
  p.lands[key] = {
    plays: old.plays + 1,
    wins: old.wins + (b.won ? 1 : 0),
    best: Math.max(old.best, b.waves),
    bestFlames: b.won ? Math.max(old.bestFlames, b.flames) : old.bestFlames,
    ...(old.wonOn ? { wonOn: old.wonOn } : firstWin ? { wonOn: today } : {}),
  };
  p.battles += 1;
  p.wins += b.won ? 1 : 0;
  p.waves += b.waves;
  p.builds += b.builds;
  p.slain += b.slain;
  p.flawless += b.won && b.flames >= MAX_FLAMES ? 1 : 0;
  p.guideDone = true;
  const opened = firstWin && landByN(b.land + 1) ? b.land + 1 : null;
  return { progress: p, firstWin, opened };
}

/** The always-there next step: one sentence, one action. */
export function nextStep(p: Progress, today: string, unlimited = false, double = false): string {
  if (p.battles === 0) return 'Start in Ashen Pass: tap a glowing flag, answer the question, and your tower is built.';
  const next = LANDS.find((l) => landOpen(p, l.n, today, unlimited, double) && (p.lands[String(l.n)]?.wins ?? 0) === 0);
  if (next) return `Beat ${next.boss} in ${next.name} to open the next land.`;
  const waiting = LANDS.find((l) => opensTomorrow(p, l.n, today, unlimited, double));
  if (waiting) return `${waiting.name} opens tomorrow. Play any land you have won to beat your best.`;
  const notFlawless = LANDS.find((l) => (p.lands[String(l.n)]?.bestFlames ?? 0) < MAX_FLAMES);
  if (notFlawless) return `Every land is won! Try to win ${notFlawless.name} without losing a single flame.`;
  return 'You have guarded every beacon perfectly. Play any land for fun and points.';
}
