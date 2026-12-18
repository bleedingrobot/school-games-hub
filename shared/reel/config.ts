/**
 * Reel Bay's numbers (docs/REEL-PLAN.md, docs/plans/reel/CONTRACT.md). Where the fish live (SPOTS), when they bite (ACTIVITY),
 * and the fight numbers. Ported from Tidewater's Bites.js `activity()` and CatchMinigame.js (MIT, see TIDEWATER-LICENSE.md),
 * with Tidewater's smooth curves turned into plain numbers so a fight replays the same everywhere.
 *
 * Exports (keep stable): STEPS_PER_SECOND, DT, MAX_FIGHT_STEPS, MAX_INPUT_TEXT, POINTS, POINT_TRIPS_A_DAY, SPOTS, SPOT_IDS, TIMES,
 * ACTIVITY, FIGHT, GENTLE, FIRST_TRIP, spotById, timeIndex, and the types Spot, SpotId, Time, Habitat, TimePref.
 */
export const STEPS_PER_SECOND = 30;
/** One fight step in seconds. */
export const DT = 1 / STEPS_PER_SECOND;
/** A fight ends (the fish gets away) after 90 seconds. */
export const MAX_FIGHT_STEPS = 30 * 90;
/** The longest encoded fight text the server reads. */
export const MAX_INPUT_TEXT = 4000;

/** Hub points: a finished trip, and each new kind of fish in the fish log. Only the day's first POINT_TRIPS_A_DAY trips pay. */
export const POINTS = { trip: 2, newSpecies: 1 };
export const POINT_TRIPS_A_DAY = 8;

export type Habitat = 'shallows' | 'reef' | 'pier' | 'bay' | 'deep' | 'river' | 'wreck' | 'pool';
export type SpotId = 'wharf' | 'beach' | 'rocks' | 'harbour' | 'deep' | 'river' | 'wreck' | 'pools';
export type Time = 'morning' | 'day' | 'evening' | 'night';
export type TimePref = 'day' | 'dawnDusk' | 'night' | 'any';

export interface Spot {
  id: SpotId;
  name: string;
  /** What opens it: nothing, one finished trip, the Dinghy, the Launch, or the Rock Pools unlock (collection.ts poolsOpen). */
  needs: null | 'dinghy' | 'launch' | 'firstTrip' | 'pools';
  habitat: Record<Habitat, number>;
}

const h = (p: Partial<Record<Habitat, number>>): Record<Habitat, number> => ({ shallows: 0, reef: 0, pier: 0, bay: 0, deep: 0, river: 0, wreck: 0, pool: 0, ...p });

export const SPOTS: Spot[] = [
  { id: 'wharf', name: 'The Wharf', needs: null, habitat: h({ pier: 1, shallows: 0.6 }) },
  { id: 'beach', name: 'The Beach', needs: null, habitat: h({ shallows: 1, bay: 0.4 }) },
  { id: 'rocks', name: 'The Rocks', needs: 'firstTrip', habitat: h({ reef: 1, shallows: 0.2 }) },
  { id: 'harbour', name: 'The Harbour', needs: 'dinghy', habitat: h({ bay: 1, pier: 0.2 }) },
  { id: 'deep', name: 'The Deep', needs: 'launch', habitat: h({ deep: 1, bay: 0.2 }) },
  { id: 'river', name: 'The River Mouth', needs: 'dinghy', habitat: h({ river: 1, shallows: 0.3 }) },
  { id: 'wreck', name: 'The Shipwreck', needs: 'launch', habitat: h({ wreck: 1, deep: 0.3 }) },
  { id: 'pools', name: 'The Rock Pools', needs: 'pools', habitat: h({ pool: 1 }) },
];
/** Spots where you scoop from rock pools instead of casting a line. */
export const isPoolSpot = (id: SpotId): boolean => id === 'pools';
export const SPOT_IDS: SpotId[] = SPOTS.map((s) => s.id);
export const spotById = (id: unknown): Spot | undefined => SPOTS.find((s) => s.id === id);

/** Morning (6:30), Day (noon), Evening (6:30 pm) and Night (10 pm; needs the lantern). */
export const TIMES: Time[] = ['morning', 'day', 'evening', 'night'];
export const timeIndex = (t: Time): number => TIMES.indexOf(t);

/** How well a kind of fish bites at each time (Tidewater's activity() at hours 6.5, 12, 18.5 and 22), in the order of TIMES. */
export const ACTIVITY: Record<TimePref, [number, number, number, number]> = {
  day: [0.6, 1, 0.45, 0.25],
  dawnDusk: [1, 0.4, 1, 0.3],
  night: [0.3, 0.15, 0.85, 1],
  any: [1, 0.8, 1, 0.8],
};

/**
 * The fight (Tidewater's CatchMinigame): tension 0..1+ (1 = the line breaks). Times are in seconds, applied once per 1/30 s step.
 * `smoothSurge`, `smoothReel` and `smoothSlack` are Tidewater's `1 - exp(-dt * k)` for k = 6, 2.2 and 3 at dt = 1/30, as plain numbers.
 */
export const FIGHT = {
  startDistance: 15,
  band: [0.3, 0.85] as [number, number],
  /** Seconds above tension 1 that snap the line. */
  snapSeconds: 0.45,
  /** Tension under this counts as slack; this many seconds of it and the fish throws the hook. */
  slackBelow: 0.12,
  slackSeconds: 4,
  /** Metres from the rod that count as landed. */
  catchDistance: 1.2,
  smoothSurge: 0.18126924692201818,
  smoothReel: 0.07070942796880797,
  smoothSlack: 0.09516258196404048,
  /** The most a fish can pull relative to the line. */
  maxPower: 2.2,
};

/** "Gentle" (a pupil's choice, or the class's "gentle for all"): a wide green band, the line never snaps, more slack allowed. */
export const GENTLE = { band: [0.15, 0.95] as [number, number], slackSeconds: 6 };

/** The guided first trip: the Wharf in the morning, four casts, small fish, and the fight can't snap or escape (`safe`). */
export const FIRST_TRIP = { spot: 'wharf' as SpotId, time: 'morning' as Time, casts: 4, fish: ['spotty', 'mullet', 'kahawai', 'parore'] as const, safePower: 0.5 };
