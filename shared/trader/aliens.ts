/**
 * The Alien Invasion, wave one (B.2, docs/plans/trader-frontier/PLAN.md): Zorblet drone swarms, Abductor saucers,
 * Watcher probes (and the mothership a probe calls), and Mimics. Pure rules; only after Arrival day (B.1).
 */
import { seededRandom } from '../maths/serverQuestions';
import { CRYSTAL_CRACKS } from './alientech';

export type AlienKind = 'drones' | 'abductor' | 'mothership' | 'mimic' | 'hive' | 'convoy' | 'crystal' | 'raid' | 'queen';

/** An alien met on landing, waiting for the pupil. */
export type AlienPending =
  /** A swarm: drones, a mothership's, or (B.3) the swarm guarding a shield panel of an occupied planet. */
  | { kind: 'alien'; alien: 'drones' | 'mothership' | 'hive' | 'raid'; left: number; total: number; tries: number; planet?: number }
  | { kind: 'alien'; alien: 'abductor'; good: number; hold: number; pull: number }
  | { kind: 'alien'; alien: 'mimic'; mimicAt: 0 | 1; tell: number }
  /** B.4: drones attack the refugee convoy being escorted; each wrong answer loses one refugee ship. */
  | { kind: 'alien'; alien: 'convoy'; left: number; total: number; ships: number; tries: number }
  /** B.5: a crystal walker; lasers bounce off, only the Sonic cannon cracks it (`left` cracks to go). */
  | { kind: 'alien'; alien: 'crystal'; left: number; tries: number }
  /** B.6: the Hive Queen, in one of her four phases (QUEEN_PHASES), with right answers still needed in it. */
  | { kind: 'alien'; alien: 'queen'; phase: number; left: number; tries: number };

/** One alien encounter in ALIEN_IN landings after Arrival day. */
export const ALIEN_IN = 3;
/** A drone swarm is this many small ships; each right answer zaps one. */
export const DRONES_MIN = 5;
export const DRONES_MAX = 8;
export const DRONE_HIT = 4;
export const DRONE_BOUNTY = 60;
/** Tries before a swarm gives up and flies off. */
export const DRONE_TRIES = 14;
/** Running from aliens costs this much hull. */
export const FLEE_HIT = 10;
/** The Abductor's tractor beam: keep the pod with ABDUCT_KEEP right answers before ABDUCT_PULL wrong ones. */
export const ABDUCT_KEEP = 3;
export const ABDUCT_PULL = 3;
/** The most of one good an Abductor takes. */
export const ABDUCT_TAKE = 5;
export const POD_SAVED_CREDITS = 150;
/** A Watcher probe: destroy it within this many jumps or a mothership comes. */
export const PROBE_JUMPS = 3;
export const MOTHERSHIP_DRONES = 10;
export const MOTHERSHIP_HIT = 6;
export const MOTHERSHIP_BOUNTY = 2500;
/** Catching a Mimic, and what one takes when it fools you. */
export const MIMIC_REWARD = 400;
export const MIMIC_STEALS = 150;

/** A Mimic's tell: the one odd thing about the trader it is copying. The real trader's card has none. */
export const MIMIC_TELLS = [
  'Its shadow points towards the sun.',
  'Its ship name is written backwards: "REDART YLDNEIRF".',
  'It blinks sideways, with three eyelids.',
  'Its cargo crates have no corners.',
  'It says "hello" before you hail it.',
  'Its reflection in the window is purple.',
  'Its engines are off, but it is still moving.',
  'It wants to swap your fuel for "shiny thinking".',
] as const;

/** Ordinary details both traders' cards show, so the pupil has to read carefully. */
export const TRADER_DETAILS = [
  'Waves from the cockpit.',
  'Ship has a dented left wing.',
  'Flying a red and white Firefly.',
  'Sells Food, Water and Ore.',
  'Has a parrot on one shoulder.',
  'Wears a big blue hat.',
] as const;

/** Which alien (if any) is met on this landing: drones 35%, abductor 22%, a probe 18% (if none is following), mimic 13%, crystal walker 12%. */
export function alienMeet(seed: string, day: number, jumpNo: number, probeFollowing: boolean): Exclude<AlienKind, 'hive' | 'convoy' | 'raid' | 'queen'> | 'probe' | null {
  const r = seededRandom(`trader-alien:${seed}:${day}:${jumpNo}`);
  if (Math.floor(r() * ALIEN_IN) !== 0) return null;
  const x = r() * 100;
  if (x < 35) return 'drones';
  if (x < 57) return 'abductor';
  if (x < 75) return probeFollowing ? 'drones' : 'probe';
  if (x < 88) return 'mimic';
  return 'crystal';
}

/** A new alien encounter of this kind (the abductor goes for the good the pupil has most of). */
export function meetAlien(kind: Exclude<AlienKind, 'hive' | 'convoy' | 'raid' | 'queen'>, seed: string, cargo: readonly number[]): AlienPending | null {
  const r = seededRandom(`trader-alien-make:${seed}:${kind}`);
  if (kind === 'drones') {
    const total = DRONES_MIN + Math.floor(r() * (DRONES_MAX - DRONES_MIN + 1));
    return { kind: 'alien', alien: 'drones', left: total, total, tries: 0 };
  }
  if (kind === 'mothership') return { kind: 'alien', alien: 'mothership', left: MOTHERSHIP_DRONES, total: MOTHERSHIP_DRONES, tries: 0 };
  if (kind === 'crystal') return { kind: 'alien', alien: 'crystal', left: CRYSTAL_CRACKS, tries: 0 };
  if (kind === 'abductor') {
    const most = cargo.reduce((best, qty, good) => (qty > cargo[best] ? good : best), 0);
    if (!cargo[most]) return null;
    return { kind: 'alien', alien: 'abductor', good: most, hold: 0, pull: 0 };
  }
  return { kind: 'alien', alien: 'mimic', mimicAt: r() < 0.5 ? 0 : 1, tell: Math.floor(r() * MIMIC_TELLS.length) };
}

/** The two traders' detail lines for a Mimic encounter (the same seed always gives the same cards). */
export function mimicCards(p: Extract<AlienPending, { alien: 'mimic' }>, seed: string): [string[], string[]] {
  const r = seededRandom(`trader-mimic-cards:${seed}`);
  const pick = () => [...TRADER_DETAILS].sort(() => r() - 0.5).slice(0, 2);
  const cards: [string[], string[]] = [pick(), pick()];
  cards[p.mimicAt] = [...cards[p.mimicAt], MIMIC_TELLS[p.tell]].sort(() => r() - 0.5);
  const real = p.mimicAt === 0 ? 1 : 0;
  cards[real] = [...cards[real], TRADER_DETAILS[(p.tell + 3) % TRADER_DETAILS.length]];
  return cards;
}
