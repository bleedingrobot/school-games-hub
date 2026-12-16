/**
 * The Rift (B.4, docs/plans/trader-frontier/PLAN.md): eight alien planets past a purple rift at the Kraken's corner,
 * open after a pupil's Arrival day. Kept apart from the galaxy's own planets (no planet numbers or goods change): the
 * ship hops between Rift planets while its galaxy position stays at the rift gate. Per pupil.
 *
 * Alien goods (Star jelly, Glowstones, Plasma cells) ride in a small alien crate, are bought from Glim markets (with a
 * Universal translator) and sell for a lot at human planets. The Resistance base sells the translator, pays alien
 * bounties and gives refugee convoy jobs.
 */
import { seededRandom } from '../maths/serverQuestions';

export interface RiftPlanet {
  name: string;
  emoji: string;
  /** What is odd about it (shown on its card). */
  rule: string;
  /** A Glim market: which alien good it sells cheaply (index into ALIEN_GOODS). */
  sells?: number;
  /** Extra fuel a hop here costs (gravity). */
  gravity?: number;
  base?: true;
  glimHome?: true;
  /** A Hive outpost: a drone swarm meets every landing. */
  hive?: true;
  /** The edge of the Rift, where the alien homeworld waits (B.6). */
  far?: true;
}

export const RIFT_PLANETS: readonly RiftPlanet[] = [
  { name: 'Glimmerholm', emoji: '🫧', rule: 'Home of the Glim, friendly aliens who talk in colours. Their Elder wants help against the Hive.', glimHome: true },
  { name: 'Haven-7', emoji: '🛰️', rule: 'The Resistance base, hidden in a hollow asteroid: a shop, alien bounties and convoy jobs.', base: true },
  { name: 'Gloop', emoji: '🟣', rule: 'Its gravity is so strong that every hop here burns 2 extra fuel.', gravity: 2 },
  { name: 'Shimmerreef', emoji: '🪼', rule: 'A Glim market floating in a sea of light. Star jelly is cheap here.', sells: 0 },
  { name: 'Ember Spire', emoji: '🔥', rule: 'A Glim market on a glowing crystal tower. Glowstones are cheap here.', sells: 1 },
  { name: 'Voltara', emoji: '⚡', rule: 'A Glim market where lightning never stops. Plasma cells are cheap here.', sells: 2 },
  { name: 'Hollowmoon', emoji: '🌑', rule: 'A Hive outpost. Drones swarm every ship that lands.', hive: true },
  { name: 'The Far Gate', emoji: '🌀', rule: 'The far edge of the Rift. Beyond it, a huge shielded world glows purple.', far: true },
];

export const ALIEN_GOODS = [
  { id: 'jelly', name: 'Star jelly', emoji: '🍮', buy: 120, sell: 300 },
  { id: 'glow', name: 'Glowstones', emoji: '💠', buy: 200, sell: 450 },
  { id: 'plasma', name: 'Plasma cells', emoji: '🔋', buy: 300, sell: 650 },
] as const;

/** The alien crate holds this many units of alien goods in all (they don't fit the ordinary hold). */
export const ALIEN_HOLD = 10;
/** Fuel for each hop in the Rift (and through the rift itself). */
export const RIFT_FUEL = 2;
/** The Universal translator: needed to trade with the Glim. Sold at the Resistance base. */
export const TRANSLATOR_PRICE = 3000;
/** Deliveries of alien goods to the Glim Elder before a Glim joins the crew. */
export const GLIM_DELIVERIES = 3;
/** A Glim on board: alien goods sell for this much more (percent). */
export const GLIM_SELL_PCT = 10;
/** Refugee convoys: how many ships, and what each one brought home safe pays. */
export const CONVOY_MIN = 3;
export const CONVOY_MAX = 5;
export const CONVOY_PAY = 300;
/** Drones attacking a convoy: two per refugee ship. */
export const CONVOY_DRONES_EACH = 2;
/** The alien bounty board: drones zapped in all, and its reward. Each is claimed once. */
export const ALIEN_BOUNTIES = [
  { id: 'b25', drones: 25, reward: 500 },
  { id: 'b100', drones: 100, reward: 1500 },
  { id: 'b250', drones: 250, reward: 4000 },
] as const;

/** A Glim market's prices on this hop: its own good cheap, the others dearer, wobbling up to 15% each hop. */
export function riftPrices(planet: number, jumpNo: number): number[] {
  const p = RIFT_PLANETS[planet];
  const r = seededRandom(`trader-rift:${planet}:${jumpNo}`);
  return ALIEN_GOODS.map((g, i) => {
    const base = p?.sells === i ? g.buy : Math.round(g.buy * 1.6);
    return Math.round(base * (0.85 + r() * 0.3));
  });
}

/** What a human planet pays for an alien good (higher tech pays more), with a Glim on board 10% more. */
export function alienSellPrice(good: number, tech: number, glim: boolean): number {
  const base = ALIEN_GOODS[good].sell * (0.8 + Math.min(Math.max(tech, 0), 8) * 0.05);
  return Math.round((base * (100 + (glim ? GLIM_SELL_PCT : 0))) / 100);
}

/** How many refugee ships a convoy job has (the same all day at the base). */
export const convoySize = (seed: string, day: number): number => CONVOY_MIN + Math.floor(seededRandom(`trader-convoy:${seed}:${day}`)() * (CONVOY_MAX - CONVOY_MIN + 1));

/** Fuel for a Rift hop to `to` (-1: back to the gate): heavy gravity costs more; the Warp jump (B.5) saves one. */
export const riftHopFuel = (to: number, warp: boolean): number => Math.max(1, RIFT_FUEL + (to >= 0 ? RIFT_PLANETS[to].gravity ?? 0 : 0) - (warp ? 1 : 0));
