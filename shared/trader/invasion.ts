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
import type { Galaxy } from './galaxy';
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
