/**
 * The Alien Invasion (Set B of docs/plans/trader-frontier/PLAN.md), late game and per pupil: nothing here is shared with
 * the school or the class (James said no to whole-school parts). B.1: the signal, the Decode quest, Arrival day.
 *
 * Unlock: rank 8 (Commodore), Rust-Beard beaten (Sable's quest, his first defeat), and a Hauler or Fighter worth
 * INVASION_SHIP_PRICE or more owned (flown or in the Hangar). Then the next landing picks up a crackly signal.
 */
import { SHIPS } from './config';
import { rankOf, type RankInput } from './crew';
import { covePlanet, nebulaPlanets } from './frontier';
import { krakenPlanets } from './bosses';
import { distance, startPlanet, type Galaxy } from './galaxy';
import type { MarketLine } from './market';
import type { AlienTechId } from './alientech';
import type { Ending } from './queen';
import { seededRandom } from '../maths/serverQuestions';
import { ownedShips, type Trader } from './state';

/** Rank index 7: Commodore, the 8th rank. */
export const INVASION_RANK = 7;
export const INVASION_SHIP_PRICE = 6000;
/** The quest whose end is Rust-Beard's first defeat. */
export const RUSTBEARD_QUEST = 'sable';

/** The pupil's own war, kept in the saved game. Missing: not unlocked yet. */
export interface Invasion {
  /** Signal fragments found, in order (0 to DECODE_STEPS.length). */
  step: number;
  /** The day the aliens arrived (after the last fragment). Missing: not yet. */
  arrived?: number;
  /** A Watcher probe following the ship (B.2): jumps left before it calls a mothership. */
  probe?: { jumps: number };
  /** B.3: planets freed from the Hive, shield panels broken on each occupied planet (by id), and defence grids built. */
  freed?: number[];
  panels?: Record<string, number>;
  grids?: number[];
  /** B.4, the Rift: the Rift planet the ship is at (missing: in the galaxy), Rift planets seen, the alien crate (units of
   *  each ALIEN_GOODS), the Universal translator, deliveries to the Glim Elder, a Glim on board, alien bounties claimed,
   *  and a refugee convoy being escorted to a galaxy planet. */
  rift?: number;
  riftSeen?: number[];
  alienCargo?: number[];
  translator?: true;
  glimHelp?: number;
  glim?: true;
  claimed?: string[];
  convoy?: { ships: number; to: number };
  /** B.5: alien parts held (units of each ALIEN_PARTS), alien tech built, the Sonic cannon, and codex entries seen. */
  parts?: number[];
  tech?: AlienTechId[];
  sonic?: true;
  codex?: string[];
  /** An alien raid on the pupil's Forge system today (B.5): drones its tech already zapped. Gone the next day. */
  raid?: { day: number; defended: number };
  /** B.6: the Hive Queen beaten (the invasion is over), and the ending picked (missing: not picked yet). */
  queen?: true;
  ending?: Ending;
  /** The invasion news so far, newest last (at most NEWS_KEPT). */
  news?: InvasionNews[];
}
export interface InvasionNews { day: number; text: string }
export const NEWS_KEPT = 12;

/** Dr Ione Quill, the signal scientist (a new character, voiced like the quest givers once recorded). */
export const SCIENTIST = { name: 'Dr Ione Quill', emoji: '👩‍🔬' };

/** The five fragments of the Decode quest: where each is, and what Dr Quill says when it's found. */
export const DECODE_STEPS = [
  { key: 'wreck', hint: 'Search a wreck: an old ship may have recorded part of the signal.', found: 'A wreck\'s black box held the first piece. It shows... a purple eye?' },
  { key: 'nebula', hint: 'Land on a planet hidden in a nebula: the fog hides an echo of the signal.', found: 'The nebula echo adds a second piece. Something with many arms.' },
  { key: 'cove', hint: 'Visit the Pirate cove: the pirates have been hearing strange noises.', found: 'The pirates sold you a recording. Piece three: a ship shaped like a seed.' },
  { key: 'observatory', hint: 'Land at the planet with the best telescopes (the highest tech) to listen to the sky.', found: 'The big telescopes pick up piece four: a countdown!' },
  { key: 'kraken', hint: "Fly to the Kraken's corner, the far edge of the galaxy, where the signal is strongest.", found: 'The last piece. The message says: "WE ARE COMING." Get ready, Captain.' },
] as const;
export type DecodeKey = (typeof DECODE_STEPS)[number]['key'];

/** Is the invasion open to this pupil? */
export function invasionReady(g: RankInput & { t: Trader; quests?: { finished: string[] } | null }): boolean {
  if (rankOf(g) < INVASION_RANK) return false;
  if (!(g.quests?.finished ?? []).includes(RUSTBEARD_QUEST)) return false;
  return ownedShips(g.t).some((s) => (SHIPS[s]?.type === 'hauler' || SHIPS[s]?.type === 'fighter') && SHIPS[s].price >= INVASION_SHIP_PRICE);
}

/** The planet with the best telescopes: the highest tech, nearest the middle on a tie. */
export function observatoryPlanet(galaxy: Galaxy): number {
  return [...galaxy.planets].sort((a, b) => b.tech - a.tech || Math.hypot(a.x - 10, a.y - 10) - Math.hypot(b.x - 10, b.y - 10) || a.id - b.id)[0].id;
}

/** Where a Decode step's fragment is: a planet to land on, or null for "any wreck". */
export function decodeTarget(galaxy: Galaxy, step: number): number | null {
  switch (DECODE_STEPS[step]?.key) {
    case 'nebula': return nebulaPlanets(galaxy)[0] ?? null;
    case 'cove': return covePlanet(galaxy);
    case 'observatory': return observatoryPlanet(galaxy);
    case 'kraken': return krakenPlanets(galaxy)[0];
    default: return null;
  }
}

/** Every step's planet (for the chart), null where it's a wreck. */
export const decodeTargets = (galaxy: Galaxy): (number | null)[] => DECODE_STEPS.map((_, i) => decodeTarget(galaxy, i));

export const decoded = (inv: Invasion | undefined): boolean => !!inv && inv.step >= DECODE_STEPS.length;
export const arrived = (inv: Invasion | undefined): boolean => inv?.arrived !== undefined;

/** Adds a news line (newest last, at most NEWS_KEPT). */
export function addNews(inv: Invasion, day: number, text: string): Invasion {
  return { ...inv, news: [...(inv.news ?? []), { day, text }].slice(-NEWS_KEPT) };
}

// ---------------------------------------------------------------------------------------------
// B.3: occupied planets, Hive shield panels, war prices, defence grids
// ---------------------------------------------------------------------------------------------

/** Planets the Hive takes on Arrival day. */
export const OCCUPIED_COUNT = 6;
/** Shield panels round each occupied planet; each is broken by beating the swarm guarding it (one fight a visit). */
export const HIVE_PANELS = 4;
export const HIVE_DRONES = 6;
export const PANEL_BOUNTY = 300;
/** Freeing a planet: its people's thank-you. */
export const FREED_THANKS = 1000;
/** A defence grid on a freed planet keeps the Hive from taking it back. */
export const GRID_PRICE = 2000;
/** Planets this close to an occupied one pay WAR_PCT for war goods (Food, Medicine, Machines). */
export const WAR_RANGE = 5;
export const WAR_PCT = 200;
export const WAR_GOODS = [2, 6, 7] as const;

/** The six planets the Hive takes (the same for everyone in a school's galaxy; each pupil frees their own). */
export function occupiedPlanets(galaxy: Galaxy): number[] {
  const keep = new Set([startPlanet(galaxy), covePlanet(galaxy), ...decodeTargets(galaxy).filter((p): p is number => p !== null)]);
  const r = seededRandom(`trader-occupied:${galaxy.seed}`);
  return galaxy.planets
    .filter((p) => !keep.has(p.id))
    .map((p) => ({ id: p.id, k: r() }))
    .sort((a, b) => a.k - b.k)
    .slice(0, OCCUPIED_COUNT)
    .map((p) => p.id)
    .sort((a, b) => a - b);
}

/** Is this planet held by the Hive for this pupil right now? */
export const isOccupied = (galaxy: Galaxy, inv: Invasion | undefined, planet: number): boolean =>
  arrived(inv) && !inv!.queen && occupiedPlanets(galaxy).includes(planet) && !(inv!.freed ?? []).includes(planet);

/** The Hive Queen is beaten (B.6): no more alien attacks, occupied planets or war prices. */
export const invasionOver = (inv: Invasion | undefined): boolean => !!inv?.queen;

/** Is this planet near the front (close to a planet still occupied)? */
export function nearFront(galaxy: Galaxy, inv: Invasion | undefined, planet: number): boolean {
  if (!arrived(inv) || isOccupied(galaxy, inv, planet)) return false;
  const here = galaxy.planets[planet];
  return occupiedPlanets(galaxy).some((o) => isOccupied(galaxy, inv, o) && distance(here, galaxy.planets[o]) <= WAR_RANGE);
}

/** A market at war: closed (occupied) or paying double for war goods (near the front). The rest is unchanged. */
export function warMarket(galaxy: Galaxy, inv: Invasion | undefined, planet: number, market: readonly MarketLine[]): MarketLine[] {
  if (isOccupied(galaxy, inv, planet)) return market.map((l) => ({ ...l, sell: 0, buy: 0, stock: 0 }));
  if (!nearFront(galaxy, inv, planet)) return market.map((l) => ({ ...l }));
  return market.map((l) => ((WAR_GOODS as readonly number[]).includes(l.good) && l.sell > 0 ? { ...l, sell: Math.round((l.sell * WAR_PCT) / 100) } : { ...l }));
}

/** On a new week (B.3): the Hive retakes one freed planet that has no defence grid, if there is one. */
export function retake(galaxy: Galaxy, inv: Invasion, day: number): { inv: Invasion; planet: number } | null {
  const open = (inv.freed ?? []).filter((p) => !(inv.grids ?? []).includes(p));
  if (!open.length) return null;
  const planet = open[Math.floor(seededRandom(`trader-retake:${galaxy.seed}:${day}`)() * open.length)];
  const panels = { ...(inv.panels ?? {}) };
  delete panels[String(planet)];
  const next = addNews({ ...inv, freed: (inv.freed ?? []).filter((p) => p !== planet), panels }, day, `The Hive took ${galaxy.planets[planet].name} back! A defence grid would keep a freed planet safe.`);
  return { inv: next, planet };
}

/** The planet in the galaxy where the rift opens (B.4): the Kraken's corner, where the last fragment was found. */
export const riftGate = (galaxy: Galaxy): number => decodeTarget(galaxy, DECODE_STEPS.length - 1) ?? 0;
export const inRift = (inv: Invasion | undefined): boolean => inv?.rift !== undefined;
