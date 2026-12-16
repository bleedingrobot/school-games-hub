/**
 * The map's late-game places (docs/plans/trader-frontier/PLAN.md, A.5): wormholes, nebula fog and the Pirate cove. Pure
 * rules from the galaxy's seed (and the week, for wormholes), so the server and every screen agree.
 */
import { seededRandom } from '../maths/serverQuestions';
import { GOODS, GOOD_RULES, GOVERNMENTS, PRICE_DIVISOR, SPREAD_PCT } from './config';
import { weekOf } from './bounty';
import { distance, type Galaxy } from './galaxy';
import { standardPrice, type MarketLine } from './market';

// ---------------------------------------------------------------------------------------------
// Wormholes
// ---------------------------------------------------------------------------------------------

/** Wormhole ends are at least this far apart. */
export const WORMHOLE_MIN = 8;

/** This week's two wormholes, each joining two planets. A new pair each week. */
export function wormholes(galaxy: Galaxy, day: number): [number, number][] {
  const random = seededRandom(`trader-worm:${galaxy.seed}:${weekOf(day)}`);
  const used = new Set<number>();
  const out: [number, number][] = [];
  for (let tries = 0; out.length < 2 && tries < 200; tries++) {
    const a = galaxy.planets[Math.floor(random() * galaxy.planets.length)];
    const b = galaxy.planets[Math.floor(random() * galaxy.planets.length)];
    if (a.id === b.id || used.has(a.id) || used.has(b.id) || distance(a, b) < WORMHOLE_MIN) continue;
    used.add(a.id);
    used.add(b.id);
    out.push([a.id, b.id]);
  }
  return out;
}

/** Where this planet's wormhole goes today, or null. */
export function wormholeTwin(galaxy: Galaxy, day: number, planet: number): number | null {
  for (const [a, b] of wormholes(galaxy, day)) {
    if (a === planet) return b;
    if (b === planet) return a;
  }
  return null;
}

// ---------------------------------------------------------------------------------------------
// Nebula fog
// ---------------------------------------------------------------------------------------------

export interface Nebula {
  x: number;
  y: number;
  r: number;
  colour: string;
  name: string;
}

const NEBULA_LOOKS = [
  { colour: '#c084fc', name: 'Violet Veil' },
  { colour: '#f472b6', name: 'Rose Cloud' },
  { colour: '#34d399', name: 'Jade Mist' },
];

/** The galaxy's three nebulas (the same all year). Each has at least one planet in it. */
export function nebulas(galaxy: Galaxy): Nebula[] {
  const random = seededRandom(`trader-nebula:${galaxy.seed}`);
  const out: Nebula[] = [];
  const centres = [...galaxy.planets];
  for (let i = 0; i < NEBULA_LOOKS.length && centres.length; i++) {
    const at = centres.splice(Math.floor(random() * centres.length), 1)[0];
    const r = 2.2 + random() * 1.2;
    out.push({ x: at.x + (random() - 0.5), y: at.y + (random() - 0.5), r, ...NEBULA_LOOKS[i] });
    // Keep nebulas apart: drop centres too close to this one.
    for (let j = centres.length - 1; j >= 0; j--) if (Math.hypot(centres[j].x - at.x, centres[j].y - at.y) < 6) centres.splice(j, 1);
  }
  return out;
}

export const nebulaOf = (galaxy: Galaxy, planet: number): Nebula | null => {
  const p = galaxy.planets[planet];
  return p ? nebulas(galaxy).find((n) => Math.hypot(p.x - n.x, p.y - n.y) <= n.r) ?? null : null;
};

/** Every planet inside a nebula. */
export const nebulaPlanets = (galaxy: Galaxy): number[] => galaxy.planets.filter((p) => nebulaOf(galaxy, p.id)).map((p) => p.id);

/** A planet shows as "?" on the chart: in a nebula and never landed on. */
export const fogged = (galaxy: Galaxy, planet: number, visited: readonly number[], here: number): boolean => planet !== here && !visited.includes(planet) && nebulaOf(galaxy, planet) !== null;

/** Landing in a nebula: 1 time in NEBULA_FIND_IN something is found drifting there (a pet; later stages add more). */
export const NEBULA_FIND_IN = 10;
export const nebulaFind = (seed: string, day: number, jumpNo: number): boolean => Math.floor(seededRandom(`trader-nebula-find:${seed}:${day}:${jumpNo}`)() * NEBULA_FIND_IN) === 0;

// ---------------------------------------------------------------------------------------------
// The Pirate cove
// ---------------------------------------------------------------------------------------------

/** How far the cove's prices swing each day (percent either way). */
export const COVE_SWING = 40;
export const COVE_STOCK = 20;

/** Where the cove hides: the Pirate haven nearest the middle of the chart (else the planet nearest the middle). */
export function covePlanet(galaxy: Galaxy): number {
  const havens = galaxy.planets.filter((p) => GOVERNMENTS[p.government].name === 'Pirate haven');
  const pool = havens.length ? havens : galaxy.planets;
  const mid = { x: 10, y: 10 };
  return [...pool].sort((a, b) => Math.hypot(a.x - mid.x, a.y - mid.y) - Math.hypot(b.x - mid.x, b.y - mid.y) || a.id - b.id)[0].id;
}

/** The cove's market today: every good, banned or not, at the galaxy's usual price swung up to COVE_SWING% either way. */
export function coveMarket(galaxy: Galaxy, day: number, bought: readonly number[] = []): MarketLine[] {
  const random = seededRandom(`trader-cove:${galaxy.seed}:${day}`);
  return GOODS.map((_, good): MarketLine => {
    const prices = galaxy.planets.map((p) => standardPrice(p, good)).filter((n) => n > 0);
    const usual = prices.length ? prices.reduce((a, b) => a + b, 0) / prices.length : GOOD_RULES[good].lowTech + 4 * GOOD_RULES[good].step;
    const swing = 100 + Math.floor(random() * (2 * COVE_SWING + 1)) - COVE_SWING;
    const sell = Math.max(1, Math.round((usual * swing) / 100 / PRICE_DIVISOR));
    const buy = Math.max(sell + 1, Math.floor((sell * (100 + SPREAD_PCT)) / 100));
    return { good, sell, buy, stock: Math.max(0, COVE_STOCK - (bought[good] ?? 0)) };
  });
}
