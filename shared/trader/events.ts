/**
 * Galaxy events (docs/plans/trader-frontier/PLAN.md, A.7): one weekly galaxy event, a star going nova once a fortnight,
 * and a planet under siege for two days each week. All from the galaxy's seed and the day, so everyone sees the same.
 * (The siege is broken by each captain for themselves: James said no to whole-school parts, 17 Dec 2026.)
 */
import { seededRandom } from '../maths/serverQuestions';
import { FOOD, LOLLIES, MEDICINE, ORE, WATER, FIREWORKS } from './config';
import { startPlanet, type Galaxy } from './galaxy';

export const GALAXY_EVENTS = [
  { id: 'goldrush', name: 'Gold rush', icon: '⛏️', what: 'Everyone wants Ore: it costs and pays half as much again.' },
  { id: 'flare', name: 'Solar flare', icon: '☀️', what: 'Lasers are 20% weaker and shields 20% stronger in every fight.' },
  { id: 'festival', name: 'Space festival', icon: '🎉', what: 'Fireworks and Lollies cost and pay 40% more.' },
  { id: 'drought', name: 'Great drought', icon: '🏜️', what: 'Water costs and pays twice as much everywhere.' },
  { id: 'holiday', name: 'Pirate holiday', icon: '🏖️', what: 'Ordinary pirates are on holiday: none attack this week. (Wanted ones still work!)' },
  { id: 'fair', name: 'Trade fair', icon: '🎪', what: 'Every planet pays 5% more for everything you sell.' },
] as const;
export type GalaxyEventId = (typeof GALAXY_EVENTS)[number]['id'];

/** This week's galaxy event (weeks start on day 0, 7, 14 ...). */
export function galaxyEvent(galaxy: Galaxy, day: number): (typeof GALAXY_EVENTS)[number] {
  const week = Math.floor(day / 7);
  return GALAXY_EVENTS[Math.floor(seededRandom(`trader-gevent:${galaxy.seed}:${week}`)() * GALAXY_EVENTS.length)];
}

/** Price changes (percent) for a good under this week's event: what it costs and what it pays. */
export function eventPricePct(galaxy: Galaxy, day: number, good: number): { buy: number; sell: number } {
  const e = galaxyEvent(galaxy, day).id;
  if (e === 'goldrush' && good === ORE) return { buy: 150, sell: 150 };
  if (e === 'festival' && (good === FIREWORKS || good === LOLLIES)) return { buy: 140, sell: 140 };
  if (e === 'drought' && good === WATER) return { buy: 200, sell: 200 };
  if (e === 'fair') return { buy: 100, sell: 105 };
  return { buy: 100, sell: 100 };
}

/** The solar flare's numbers. */
export const FLARE_LASER_PCT = 80;
export const FLARE_SHIELD_PCT = 120;

// ---------------------------------------------------------------------------------------------
// A star going nova
// ---------------------------------------------------------------------------------------------

/** Once a fortnight: days 0-3 the countdown, day 4 the evacuation (an empty market for that one day), then calm. */
export const NOVA_DAYS = 14;
export const NOVA_COUNT = 4;
export const NOVA_GOODS = [MEDICINE, FOOD, WATER] as const;
/** The nova planet pays this percent for NOVA_GOODS in the countdown (rising each day). */
export const novaPayPct = (dayOf: number): number => 200 + dayOf * 25;

export interface Nova {
  planet: number;
  /** The countdown is on (days 0-3). */
  counting: boolean;
  /** 0 to 3: the countdown (days left: 5 - dayOf); 4 or more: evacuated (its market is empty; ships can still land). */
  dayOf: number;
  closed: boolean;
}

/** The star going nova this fortnight: never the start planet. Null in the first fortnight's first day (none yet). */
export function novaOf(galaxy: Galaxy, day: number): Nova {
  const fortnight = Math.floor(day / NOVA_DAYS);
  const start = startPlanet(galaxy);
  const pool = galaxy.planets.filter((p) => p.id !== start);
  const planet = pool[Math.floor(seededRandom(`trader-nova:${galaxy.seed}:${fortnight}`)() * pool.length)].id;
  const dayOf = day - fortnight * NOVA_DAYS;
  return { planet, dayOf, counting: dayOf < NOVA_COUNT, closed: dayOf === NOVA_COUNT };
}


// ---------------------------------------------------------------------------------------------
// A planet under siege
// ---------------------------------------------------------------------------------------------

/** Each week, days 3 and 4 (counting from 0), pirates blockade a planet. Win SIEGE_WINS fights there to break it. */
export const SIEGE_FROM = 3;
export const SIEGE_LENGTH = 2;
export const SIEGE_WINS = 3;
export const SIEGE_CRATE_CREDITS = 1500;

export function siegeOf(galaxy: Galaxy, day: number): { planet: number; on: boolean; week: number } {
  const week = Math.floor(day / 7);
  const start = startPlanet(galaxy);
  const pool = galaxy.planets.filter((p) => p.id !== start);
  const planet = pool[Math.floor(seededRandom(`trader-siege:${galaxy.seed}:${week}`)() * pool.length)].id;
  const d = day - week * 7;
  return { planet, on: d >= SIEGE_FROM && d < SIEGE_FROM + SIEGE_LENGTH, week };
}
