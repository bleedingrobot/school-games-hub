/**
 * The bounty board (docs/plans/trader-flight/PLAN.md, F.6): each week three named pirates are wanted, one of each tier,
 * each last seen at a planet. Jumping to that planet, or near it, can meet them; beating one pays WANTED_BOUNTY_MULT times
 * their tier's bounty. The board is the same for the whole school (from the galaxy's seed and the week).
 */
import { seededRandom } from '../maths/serverQuestions';
import { GOVERNMENTS, PIRATE_TIERS, WANTED_AT_PCT, WANTED_BOUNTY_MULT, WANTED_NEAR, WANTED_NEAR_PCT } from './config';
import { distance, type Galaxy } from './galaxy';

/**
 * How a pirate fights in a dogfight: zigzag (moves a lot), sniper (big shots), swarm (triple shots), and from A.3 mines
 * (Minefield Mo: slow mines drift down the lanes), phantom (only hit while it shows) and armada (three ships in a row).
 */
export type WantedStyle = 'zigzag' | 'sniper' | 'swarm' | 'mines' | 'phantom' | 'armada';

export interface WantedPirate {
  id: string;
  name: string;
  tier: number;
  style: WantedStyle;
  /** What the poster says they did. */
  crime: string;
}

export const WANTED: readonly WantedPirate[] = [
  { id: 'bea', name: 'Barnacle Bea', tier: 0, style: 'zigzag', crime: 'Swaps the labels on water barrels.' },
  { id: 'sid', name: 'Soggy Sid', tier: 0, style: 'swarm', crime: 'Fills space stations with wet socks.' },
  { id: 'crumbs', name: 'Crumbs McGee', tier: 0, style: 'sniper', crime: 'Eats the lollies before they are sold.' },
  { id: 'nell', name: 'Rusty Nell', tier: 1, style: 'sniper', crime: 'Pinches spare parts from shipyards.' },
  { id: 'gus', name: 'Gearjaw Gus', tier: 1, style: 'zigzag', crime: 'Chews through cargo pod doors.' },
  { id: 'tilly', name: 'Two-Spoons Tilly', tier: 1, style: 'swarm', crime: 'Stole every spoon on Saturn.' },
  { id: 'moonrat', name: 'Captain Moonrat', tier: 2, style: 'swarm', crime: 'Tried to steal a whole moon.' },
  { id: 'grumble', name: 'Admiral Grumble', tier: 2, style: 'sniper', crime: 'Grumbles at traders, then robs them.' },
  { id: 'kai', name: 'Black-Comet Kai', tier: 2, style: 'zigzag', crime: 'Fastest pirate in the galaxy. Never caught.' },
  // A.3
  { id: 'mo', name: 'Minefield Mo', tier: 1, style: 'mines', crime: 'Leaves space mines on the busiest trade lanes.' },
  { id: 'phantom', name: 'The Phantom', tier: 2, style: 'phantom', crime: 'A ghost ship that fades away when you aim at it.' },
];

export const wantedById = (id: string | undefined): WantedPirate | undefined => WANTED.find((w) => w.id === id);

export interface Poster extends WantedPirate {
  /** Where they were last seen (planet id). */
  planet: number;
  bounty: number;
}

/** Bounty boards are weekly. */
export const weekOf = (day: number): number => Math.floor(day / 7);

/** This week's three wanted pirates (one of each tier), each last seen at a planet where pirates fly. */
export function bountyBoard(galaxy: Galaxy, seed: string, day: number): Poster[] {
  const random = seededRandom(`trader-wanted:${seed}:${weekOf(day)}`);
  const piratey = galaxy.planets.filter((p) => GOVERNMENTS[p.government].pirates > 0).map((p) => p.id);
  const places = piratey.length ? piratey : galaxy.planets.map((p) => p.id);
  const used = new Set<number>();
  return [0, 1, 2].map((tier) => {
    const choices = WANTED.filter((w) => w.tier === tier);
    const who = choices[Math.floor(random() * choices.length)];
    let planet = places[Math.floor(random() * places.length)];
    for (let i = 0; i < places.length && used.has(planet); i++) planet = places[(places.indexOf(planet) + 1) % places.length];
    used.add(planet);
    return { ...who, planet, bounty: PIRATE_TIERS[tier].bounty * WANTED_BOUNTY_MULT };
  });
}

/** Wanted pirates caught this week (a new week starts a new list). */
export interface Bounties {
  week: number;
  caught: string[];
}

export const caughtThisWeek = (b: Bounties | undefined, day: number): string[] => (b && b.week === weekOf(day) ? b.caught : []);

/**
 * A wanted pirate met on the jump just made to `planet` (jump number `jumpNo`), or null. At the planet they were last seen:
 * WANTED_AT_PCT; within WANTED_NEAR squares: WANTED_NEAR_PCT. One already caught this week is not met again.
 */
export function wantedMeet(galaxy: Galaxy, seed: string, day: number, planet: number, jumpNo: number, bounties: Bounties | undefined): Poster | null {
  const caught = caughtThisWeek(bounties, day);
  const random = seededRandom(`trader-wanted-meet:${seed}:${day}:${jumpNo}`);
  const here = galaxy.planets[planet];
  for (const poster of bountyBoard(galaxy, seed, day)) {
    if (caught.includes(poster.id)) continue;
    const roll = Math.floor(random() * 100);
    const at = poster.planet === planet;
    const near = !at && distance(galaxy.planets[poster.planet], here) <= WANTED_NEAR;
    if ((at && roll < WANTED_AT_PCT) || (near && roll < WANTED_NEAR_PCT)) return poster;
  }
  return null;
}
