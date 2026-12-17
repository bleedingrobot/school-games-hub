/**
 * Gems: what each one does, and combining two into one stronger gem.
 *
 * Four colours in v1, each with its own shape so they can be told apart without colour:
 * red triangle (area damage), blue circle (slow), green hexagon (poison), yellow star (critical hits).
 * Two gems of the same grade make one gem of the next grade. Two different colours make a
 * mixed gem with every effect of both, each a bit weaker.
 */
import { EFFECTS, GEM, TOWER } from './config';

export const COLOURS = ['red', 'blue', 'green', 'yellow', 'purple'] as const;
export type Colour = (typeof COLOURS)[number];
/** The four colours every level has. Purple comes with World 2 (and World 1 once level 11 is won). */
export const BASIC_COLOURS: readonly Colour[] = ['red', 'blue', 'green', 'yellow'];

/** A Rainbow Prism gem: it holds all four basic colours. */
export const isPrism = (gem: Pick<Gem, 'colours'>) => BASIC_COLOURS.every((c) => gem.colours.includes(c));

export interface Gem {
  id: number;
  grade: number;
  /** One colour, or more for a mixed gem. Always in COLOURS order, no repeats. */
  colours: Colour[];
}

/** What a gem in a tower of this level does with one shot. */
export interface ShotStats {
  damage: number;
  /** Shots a second. */
  rate: number;
  /** Tiles. */
  range: number;
  /** 0 when the gem doesn't have that colour. */
  splashRadius: number;
  splashShare: number;
  slow: number;
  slowSeconds: number;
  poisonShare: number;
  poisonSeconds: number;
  critChance: number;
  critMultiplier: number;
  /** Purple: how many more enemies the hit jumps to, how far each jump can reach, and its share of the hit. */
  chainJumps: number;
  chainRange: number;
  chainShare: number;
}

export function shotStats(gem: Gem, towerLevel: number): ShotStats {
  const g = gem.grade;
  const has = (c: Colour) => gem.colours.includes(c);
  const strength = isPrism(gem) ? GEM.prismStrength : gem.colours.length > 1 ? GEM.mixedStrength : 1;
  const { red, blue, green, yellow, purple } = EFFECTS;
  return {
    damage: GEM.damage * GEM.damagePerGrade ** (g - 1),
    rate: (GEM.rate + GEM.ratePerGrade * (g - 1)) * TOWER.rateBonus[towerLevel - 1],
    range: GEM.range + GEM.rangePerGrade * (g - 1) + TOWER.rangeBonus[towerLevel - 1],
    splashRadius: has('red') ? red.radius + red.radiusPerGrade * (g - 1) : 0,
    splashShare: has('red') ? red.share * strength : 0,
    slow: has('blue') ? Math.min(blue.maxSlow, blue.slow + blue.slowPerGrade * (g - 1)) * strength : 0,
    slowSeconds: blue.seconds,
    poisonShare: has('green') ? (green.share + green.sharePerGrade * (g - 1)) * strength : 0,
    poisonSeconds: green.seconds,
    critChance: has('yellow') ? (yellow.chance + yellow.chancePerGrade * (g - 1)) * strength : 0,
    critMultiplier: yellow.multiplier,
    chainJumps: has('purple') ? purple.jumps + Math.floor((g - 1) / 2) : 0,
    chainRange: purple.range,
    chainShare: has('purple') ? purple.share * strength : 0,
  };
}

/** Why two gems can't be combined, or null if they can. */
export function combineProblem(a: Gem, b: Gem, maxGrade: number = GEM.maxGrade): 'same-gem' | 'different-grades' | 'max-grade' | null {
  if (a.id === b.id) return 'same-gem';
  if (a.grade !== b.grade) return 'different-grades';
  if (a.grade >= maxGrade) return 'max-grade';
  return null;
}

export const combineCost = (grade: number) => GEM.combineCost[grade - 1];

/** The gem two gems make. Check `combineProblem` first. */
export function combined(a: Gem, b: Gem, id: number): Gem {
  return { id, grade: a.grade + 1, colours: COLOURS.filter((c) => a.colours.includes(c) || b.colours.includes(c)) };
}

/** Fun names for every mix of two or more colours (James's Yes, 17 Dec 2026), keyed by the colours in COLOURS order. */
const MIX_NAMES: Record<string, string> = {
  'red+blue': 'Frostfire',
  'red+green': 'Lava Moss',
  'red+yellow': 'Sunburst',
  'red+purple': 'Thunderflame',
  'blue+green': 'Swamp Frost',
  'blue+yellow': 'Ice Spark',
  'blue+purple': 'Storm Ice',
  'green+yellow': 'Lucky Sting',
  'green+purple': 'Toxic Zap',
  'yellow+purple': 'Star Bolt',
  'red+blue+green': 'Wild Ember',
  'red+blue+yellow': 'Firework',
  'red+green+yellow': 'Jungle Blaze',
  'blue+green+yellow': 'Moonpool',
  'red+blue+purple': 'Tempest',
  'red+green+purple': 'Volcano',
  'red+yellow+purple': 'Comet',
  'blue+green+purple': 'Deep Sea',
  'blue+yellow+purple': 'Aurora',
  'green+yellow+purple': 'Glow Bug',
};

/** A gem's own name: a mix name, Rainbow Prism, or just its colour (null). */
export function mixName(gem: Pick<Gem, 'colours'>): string | null {
  if (isPrism(gem)) return 'Rainbow Prism';
  return gem.colours.length > 1 ? (MIX_NAMES[gem.colours.join('+')] ?? null) : null;
}

/** The grade's word for the top grades. */
export const gradeWord = (grade: number) => (grade === 7 ? 'Legendary' : grade === 6 ? 'Epic' : null);

/** Every gem the Gem Book counts: each colour and colour mix, at every grade 1 to 7 (kept as "colours:grade"). */
export const bookKey = (gem: Pick<Gem, 'colours' | 'grade'>) => `${gem.colours.join('+')}:${gem.grade}`;
