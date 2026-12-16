/**
 * Star Trader's late-game bosses (docs/plans/trader-frontier/PLAN.md, A.4): Queen Cutlass, Rust-Beard's big sister, and the
 * Space Kraken in the far corners of the chart. Pure rules; the server plays them.
 */
import { seededRandom } from '../maths/serverQuestions';
import { GOVERNMENTS } from './config';
import { distance, startPlanet, type Galaxy } from './galaxy';

/** Queen Cutlass: after quest 20 (Vega) and from this rank index (6, Commander). */
export const CUTLASS_RANK = 5;
export const CUTLASS_REWARD = 5000;
/** Her ship is half as tough again as the Pirate Captain's. */
export const CUTLASS_HULL_PCT = 150;

/** Where Queen Cutlass waits: the Pirate haven furthest from the start (else the furthest planet). The same all year. */
export function cutlassPlanet(galaxy: Galaxy): number {
  const start = galaxy.planets[startPlanet(galaxy)];
  const havens = galaxy.planets.filter((p) => GOVERNMENTS[p.government].name === 'Pirate haven');
  const pool = havens.length ? havens : galaxy.planets;
  return [...pool].sort((a, b) => distance(b, start) - distance(a, start) || a.id - b.id)[0].id;
}

/** The Space Kraken: from this rank index (5, Navigator), 1 jump in KRAKEN_IN to a far corner. */
export const KRAKEN_RANK = 4;
export const KRAKEN_IN = 25;
export const KRAKEN_TENTACLES = 6;
/** Tries before it lets go (a loss: knocked about, nothing taken). */
export const KRAKEN_TRIES = 10;
/** Hull a wrong answer costs (never below 1). */
export const KRAKEN_SQUEEZE = 5;
/** What its pearl sells for. */
export const KRAKEN_PEARL = 2000;

/** The four planets furthest from the start: the Kraken's corners. */
export function krakenPlanets(galaxy: Galaxy): number[] {
  const start = galaxy.planets[startPlanet(galaxy)];
  return [...galaxy.planets].sort((a, b) => distance(b, start) - distance(a, start) || a.id - b.id).slice(0, 4).map((p) => p.id);
}

/** Does the jump just made (number `jumpNo`, landing at `planet`) meet the Kraken? */
export function krakenMeet(galaxy: Galaxy, seed: string, planet: number, day: number, jumpNo: number): boolean {
  if (!krakenPlanets(galaxy).includes(planet)) return false;
  return Math.floor(seededRandom(`trader-kraken:${seed}:${day}:${jumpNo}`)() * KRAKEN_IN) === 0;
}
