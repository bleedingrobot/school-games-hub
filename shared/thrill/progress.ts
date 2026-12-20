/**
 * A pupil's Thrill Park progress as the server saves it (thrill_saves.progress), and the pure sums on it. The park itself is
 * saved beside it (thrill_saves.park, the gzipped OpenCoaster save) and read with park.ts.
 *
 * Exports (keep stable): Progress, emptyProgress, readProgress, grantCash, addGrant, addPark, nextStep, NEXT_STEPS
 */
import { CASH_PER_RIGHT, GRANT_QUESTIONS, NO_MATHS_GRANT, PERFECT_BONUS } from './config';
import type { ParkFacts } from './park';

export interface Progress {
  /** Park grants finished. */
  grants: number;
  /** Grants with every answer right. */
  perfect: number;
  /** Right answers in grants, all time. */
  right: number;
  /** Park money given by grants, all time (cents). */
  cashGiven: number;
  /** Bests from saved parks (achievements and the trophy). */
  ridesBest: number;
  guestsBest: number;
  ratingBest: number;
  /** Scenario ids the pupil has won. */
  wins: string[];
  /** The first-go guide has been seen (or skipped). */
  guideDone: boolean;
}

export const emptyProgress = (): Progress => ({
  grants: 0, perfect: 0, right: 0, cashGiven: 0, ridesBest: 0, guestsBest: 0, ratingBest: 0, wins: [], guideDone: false,
});

const whole = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);

/** Any saved progress, with every field it should have (junk and old saves come back usable). */
export function readProgress(raw: unknown): Progress {
  const p = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const wins = Array.isArray(p.wins) ? p.wins.filter((w): w is string => typeof w === 'string' && /^[a-z0-9-]{1,60}$/.test(w)) : [];
  return {
    grants: whole(p.grants),
    perfect: whole(p.perfect),
    right: whole(p.right),
    cashGiven: whole(p.cashGiven),
    ridesBest: whole(p.ridesBest),
    guestsBest: whole(p.guestsBest),
    ratingBest: whole(p.ratingBest),
    wins: [...new Set(wins)].slice(0, 60),
    guideDone: p.guideDone === true,
  };
}

/** The park money a finished grant gives: $1,500 a right answer and $2,500 more for all right; a whole grant with maths off. */
export function grantCash(right: number, maths: boolean): number {
  if (!maths) return NO_MATHS_GRANT;
  const r = Math.max(0, Math.min(GRANT_QUESTIONS, Math.floor(right)));
  return r * CASH_PER_RIGHT + (r === GRANT_QUESTIONS ? PERFECT_BONUS : 0);
}

export function addGrant(p: Progress, right: number, maths: boolean): { progress: Progress; cash: number; perfect: boolean } {
  const cash = grantCash(right, maths);
  const perfect = maths && right >= GRANT_QUESTIONS;
  return {
    cash,
    perfect,
    progress: {
      ...p,
      grants: p.grants + 1,
      perfect: p.perfect + (perfect ? 1 : 0),
      right: p.right + (maths ? Math.max(0, Math.min(GRANT_QUESTIONS, right)) : 0),
      cashGiven: p.cashGiven + cash,
      guideDone: true,
    },
  };
}

/** The progress after a park save: bests go up, a won scenario joins the wins. */
export function addPark(p: Progress, facts: ParkFacts, scenario: string | null): Progress {
  const wins = facts.won && scenario && !p.wins.includes(scenario) ? [...p.wins, scenario].slice(0, 60) : p.wins;
  return {
    ...p,
    ridesBest: Math.max(p.ridesBest, facts.rides),
    guestsBest: Math.max(p.guestsBest, facts.guests),
    ratingBest: Math.max(p.ratingBest, facts.rating),
    wins,
  };
}

/** The helper's next-step lines (fixed, so Bella has a clip for each). */
export const NEXT_STEPS = {
  start: 'Tap New park and pick a park to build.',
  firstRide: 'Open the rides button on the top bar and build your first ride.',
  firstGrant: 'Short of money? Tap Park grant and answer questions for more.',
  grow: 'Keep building! More rides bring more guests.',
  noGrants: 'No park grants left today. Your guests still pay for rides and food!',
} as const;

/** One sentence, one action: what to do next. `rides` in the open park (null: none open), `grantsLeft` null when unlimited. */
export function nextStep(p: Progress, rides: number | null, grantsLeft: number | null): string {
  if (rides === null) return NEXT_STEPS.start;
  if (rides === 0) return NEXT_STEPS.firstRide;
  if (p.grants === 0) return grantsLeft === 0 ? NEXT_STEPS.noGrants : NEXT_STEPS.firstGrant;
  if (grantsLeft === 0) return NEXT_STEPS.noGrants;
  return NEXT_STEPS.grow;
}
