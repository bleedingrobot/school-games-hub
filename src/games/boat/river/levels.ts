/**
 * Paper Boat's 15 voyages (James, 19 Dec 2026 NZ: "15 levels that unlock daily as well as the current mode"). Each is a
 * fixed stretch of water from the same seed every try, ending at a harbour. river.ts reads these numbers; nothing that
 * counts for points is decided here (the maths is the same five-question voyage as the Storm run).
 *
 * Distances are in river units (the boat sails about 1.2 to 3.8 a second). `density` is how crowded the bumps get,
 * 0 (the gentle start of the Storm run) to 1 (the Storm run after a minute and more).
 */
export interface Level {
  n: number;
  name: string;
  /** Where the harbour is. */
  length: number;
  /** Speed at the start and at the harbour. */
  speed: readonly [number, number];
  /** Bump density at the start and at the harbour. */
  density: readonly [number, number];
  /** Lock gates on the way (each one a maths moment), spread evenly. */
  locks: number;
  grates: boolean;
  whirls: boolean;
  seed: number;
}

const L = (n: number, name: string, length: number, speed: [number, number], density: [number, number], locks: number, grates: boolean, whirls: boolean): Level => ({
  n, name, length, speed, density, locks, grates, whirls, seed: 7919 * n + 104729,
});

export const LEVELS: readonly Level[] = [
  L(1, 'Puddle Lane', 70, [1.1, 1.5], [0, 0.1], 0, false, false),
  L(2, 'Gutter Run', 85, [1.2, 1.7], [0.05, 0.2], 1, false, false),
  L(3, 'Leafy Drain', 95, [1.3, 1.8], [0.1, 0.3], 1, true, false),
  L(4, 'Bus Stop Bend', 105, [1.3, 1.9], [0.15, 0.35], 1, true, false),
  L(5, 'Market Street', 115, [1.4, 2.0], [0.2, 0.4], 1, true, false),
  L(6, 'Bottle Cap Alley', 125, [1.4, 2.1], [0.25, 0.5], 2, true, false),
  L(7, 'Whirlpool Corner', 130, [1.5, 2.2], [0.25, 0.5], 2, true, true),
  L(8, 'Lamp Post Row', 140, [1.5, 2.3], [0.3, 0.55], 2, true, true),
  L(9, 'Firefly Park', 150, [1.6, 2.4], [0.3, 0.6], 2, true, true),
  L(10, 'Old Mill Canal', 160, [1.6, 2.5], [0.35, 0.65], 3, true, true),
  L(11, 'Grate Street', 170, [1.7, 2.6], [0.4, 0.7], 3, true, true),
  L(12, 'Storm Drain', 180, [1.8, 2.7], [0.45, 0.75], 3, true, true),
  L(13, 'Lighthouse Road', 190, [1.8, 2.8], [0.5, 0.8], 3, true, true),
  L(14, 'Thunder Bridge', 200, [1.9, 2.9], [0.55, 0.85], 3, true, true),
  L(15, 'Harbour Lights', 215, [2.0, 3.0], [0.6, 0.9], 4, true, true),
];

/** Stars for reaching the harbour: 1 for getting there, 1 for catching half the lanterns, 1 for one bump or none. */
export function starsFor(r: { caught: number; spawned: number; bumps: number }): number {
  return 1 + (r.spawned > 0 && r.caught >= Math.ceil(r.spawned * LANTERN_SHARE) ? 1 : 0) + (r.bumps <= MOST_BUMPS ? 1 : 0);
}

/** Share of a voyage's lanterns that earns the second star. */
export const LANTERN_SHARE = 0.5;

/** Most bumps for the third star (an autopilot test-sail bumps 1 to 9 times, so none at all was too hard). */
export const MOST_BUMPS = 1;

/** Lanterns for each star won for the first time. */
export const STAR_LANTERNS = 10;
