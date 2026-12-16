/**
 * Derelict wrecks and asteroid mining (docs/plans/trader-frontier/PLAN.md, A.6). Pure rules from seeds; the server plays them.
 */
import { seededRandom } from '../maths/serverQuestions';
import { GOODS, RESOURCES } from './config';
import type { Galaxy } from './galaxy';

// ---------------------------------------------------------------------------------------------
// Wrecks
// ---------------------------------------------------------------------------------------------

export const WRECK_ROOMS = [
  { id: 'cargo', name: 'Cargo bay', icon: '📦', what: 'Goods left behind.' },
  { id: 'bridge', name: 'Bridge', icon: '🧭', what: 'The captain\'s safe.' },
  { id: 'engine', name: 'Engine room', icon: '⚙️', what: 'Fuel, and strange old parts.' },
  { id: 'cabins', name: 'Crew cabins', icon: '🛏️', what: 'Who knows what the crew left?' },
] as const;
/** Rooms a pupil may search in one wreck. */
export const WRECK_PICKS = 3;
/** From this rank index (2, Pilot): 1 jump in WRECK_IN meets a wreck, 1 in WRECK_IN_NEBULA inside a nebula. */
export const WRECK_RANK = 2;
export const WRECK_IN = 15;
export const WRECK_IN_NEBULA = 6;
/** A wrong answer in a room with a waking robot costs this much hull (never below 1). */
export const ROBOT_ZAP = 10;

export const wreckMeet = (seed: string, day: number, jumpNo: number, nebula: boolean): boolean =>
  Math.floor(seededRandom(`trader-wreck:${seed}:${day}:${jumpNo}`)() * (nebula ? WRECK_IN_NEBULA : WRECK_IN)) === 0;

export type WreckLoot = { kind: 'goods'; good: number; qty: number } | { kind: 'credits'; amount: number } | { kind: 'fuel' } | { kind: 'relic' } | { kind: 'pet' };

/** What a room holds (found with a right answer), and whether a robot sleeps there (one room in five). */
export function wreckRoom(seed: string, room: number): { loot: WreckLoot; robot: boolean } {
  const random = seededRandom(`trader-wreck-room:${seed}:${room}`);
  const robot = random() < 0.2;
  const r = random();
  const id = WRECK_ROOMS[room]?.id;
  if (id === 'cargo') return { robot, loot: { kind: 'goods', good: Math.floor(random() * GOODS.length), qty: 3 + Math.floor(r * 6) } };
  if (id === 'bridge') return { robot, loot: { kind: 'credits', amount: 150 + Math.floor(r * 250) } };
  if (id === 'engine') return { robot, loot: r < 0.3 ? { kind: 'relic' } : { kind: 'fuel' } };
  return { robot, loot: r < 0.25 ? { kind: 'pet' } : r < 0.5 ? { kind: 'relic' } : { kind: 'credits', amount: 80 + Math.floor(random() * 120) } };
}

// ---------------------------------------------------------------------------------------------
// Asteroid mining
// ---------------------------------------------------------------------------------------------

/** Planets with mines: rich or poor in minerals, or lifeless rock. Once a day each. */
export const canMine = (galaxy: Galaxy, planet: number): boolean => {
  const res = RESOURCES[galaxy.planets[planet]?.resource ?? 0];
  return res === 'rich in minerals' || res === 'poor in minerals' || res === 'lifeless';
};
/** The deepest drill: a Star diamond. */
export const MINE_DEPTH = 5;
/** Ore at depths 1-2, crystals (credits) at 3-4, a Star diamond at 5. */
export const ORE_PER_DRILL = 2;
export const CRYSTAL_CREDITS = 150;
