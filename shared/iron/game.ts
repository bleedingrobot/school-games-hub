/**
 * Iron Thunder's rules shared by the screens and the `iron` server function (docs/IRON-PLAN.md, sections 4 and 6): races
 * a day, coins and points, how a crate's question becomes a weapon, and what a finish sends.
 */
import type { GarageState } from './garage';
import { nzDate } from '../kit/dayArc';
import { turnsToday } from '../unlimited';
import type { CupRun, CupsWon } from './cups';
import type { ArmKind } from './items';
import { decodeLog, type InputLog } from './inputs';

/** Finished solo races a New Zealand day (Unlimited today and the teacher's Reset my turns lift it; a Century Chest Double Turns Day doubles it). */
export const RACES_A_DAY = 8;
export const DONE_TODAY = 'All done for today. See you tomorrow!';
/** Questions kept for one race (a crate each; more crates than this just give plain rolls). */
export const QUESTIONS_PER_RACE = 20;
/** An answer not marked this long after it was sent: a plain roll now, the answer queued and marked at the finish. */
export const ANSWER_WAIT_MS = 1500;
/** At most this many plain rolls (queued answers) a race. */
export const MAX_QUEUED = 3;
/** Coins: 10 a finished race, plus 8 / 5 / 3 for the podium. */
export const RACE_COINS = 10;
export const PODIUM_COINS = [8, 5, 3] as const;
/** Hub points: 2 a race, 4 for a podium (not for races past the day's 8). */
export const RACE_POINTS = 2;
export const PODIUM_POINTS = 4;

export const coinsFor = (place: number): number => RACE_COINS + (PODIUM_COINS[place - 1] ?? 0);
export const pointsFor = (place: number): number => (place <= 3 ? PODIUM_POINTS : RACE_POINTS);
/** Races left today (null = no limit today). */
export const racesLeft = (today: number, unlimited: boolean, double = false): number | null =>
  unlimited ? null : Math.max(0, turnsToday(RACES_A_DAY, double) - today);
export const nzDay = (ms: number): string => nzDate(new Date(ms));

/** How a crate's question went, from the server's mark (none = skipped). Solo races: a quick right answer is the triple. */
export function armKind(mark: { right: boolean; quick: boolean } | undefined): ArmKind {
  if (!mark) return 'skip';
  return mark.right ? (mark.quick ? 'triple' : 'right') : 'wrong';
}

/** The pupil's Iron Thunder, as `load` sends it. */
export interface IronSave {
  /** Races left today, null on an Unlimited day. */
  left: number | null;
  coins: number;
  races: number;
  wins: number;
  podiums: number;
  /** Best race time in steps (Quick Race and Grand Prix; 0 = none yet). */
  best: number;
  /** Grand Prix: the highest tier won per cup (1 Bronze, 2 Silver, 3 Gold), and the cup in progress. */
  cups: CupsWon;
  run: CupRun | null;
  /** Chief's guided first go seen (or skipped). */
  guide: boolean;
  /** Time Trial: best lap per track, in steps. */
  laps: Record<string, number>;
  /** The Garage: looks owned and what each car wears (garage.ts). */
  garage: GarageState;
}

/** Time Trial coins and points: a finish, no podium (you race alone). */
export const TRIAL_COINS = RACE_COINS;
export const TRIAL_POINTS = RACE_POINTS;

/** A crate the browser opened: its question slot, the step the weapon landed, and whether it was a plain roll. */
export type ArmReport = [slot: number, step: number, plain: 0 | 1];
/** An answer that came too late for its crate (a plain roll): marked at the finish. */
export type QueuedAnswer = [slot: number, answer: number, ms: number];

export interface FinishReport {
  seed: number;
  inputs: string;
  log: InputLog;
  arms: ArmReport[];
  queued: QueuedAnswer[];
}

const isInt = (n: unknown, lo: number, hi: number): n is number => Number.isInteger(n) && (n as number) >= lo && (n as number) <= hi;

/** Reads what a finish sends; null if anything is out of shape. */
export function parseFinish(body: Record<string, unknown>): FinishReport | null {
  const { seed, inputs, arms, queued } = body;
  if (!isInt(seed, 1, 0x7fffffff) || typeof inputs !== 'string' || inputs.length > 60_000) return null;
  const log = decodeLog(inputs);
  if (!log) return null;
  if (!Array.isArray(arms) || arms.length > QUESTIONS_PER_RACE * 3) return null;
  if (!Array.isArray(queued) || queued.length > MAX_QUEUED) return null;
  const a: ArmReport[] = [];
  for (const x of arms) {
    if (!Array.isArray(x) || x.length !== 3 || !isInt(x[0], 0, 999) || !isInt(x[1], 0, 100_000) || (x[2] !== 0 && x[2] !== 1)) return null;
    a.push([x[0], x[1], x[2]]);
  }
  // Crates come in order: slot n is the n-th crate.
  if (a.some((x, i) => x[0] !== i)) return null;
  const q: QueuedAnswer[] = [];
  for (const x of queued) {
    if (!Array.isArray(x) || x.length !== 3 || !isInt(x[0], 0, QUESTIONS_PER_RACE - 1)) return null;
    if (typeof x[1] !== 'number' || !Number.isFinite(x[1]) || Math.abs(x[1]) > 1_000_000 || typeof x[2] !== 'number' || !Number.isFinite(x[2]) || x[2] < 0) return null;
    q.push([x[0], x[1], x[2]]);
  }
  return { seed, inputs, log, arms: a, queued: q };
}
