/**
 * Gem Keep's extras (docs/plans/gem-keep-world2/PLAN.md, W.6-W.7): the Gem Book, Keep looks, Endless Depths and Heroic
 * levels. Shared, so the website and the server agree on what can be saved.
 */
import { BASIC_COLOURS, COLOURS, type Colour } from './gems';
import { GEM } from './config';
import type { EnemyKind } from './config';
import type { LevelData, WaveGroup } from './level';
import level12 from './levels/level-12.json';

// ---------------------------------------------------------------------------------------------------------------------
// The Gem Book: every colour and colour mix at every grade it can be made at.

/** The lowest grade a mix of this many colours can be (two gems of a grade make the next grade up). */
export const lowestGrade = (colours: number) => (colours <= 1 ? 1 : colours === 2 ? 2 : colours <= 4 ? 3 : 4);

/** Every page of the Gem Book, in order: single colours, then mixes, then grades. "red+blue:3". */
export const BOOK_KEYS: string[] = (() => {
  const keys: string[] = [];
  for (let mask = 1; mask < 1 << COLOURS.length; mask++) {
    const colours = COLOURS.filter((_, i) => mask & (1 << i));
    for (let grade = lowestGrade(colours.length); grade <= GEM.maxGradeExtras; grade++) keys.push(`${colours.join('+')}:${grade}`);
  }
  return keys.sort((a, b) => a.split('+').length - b.split('+').length || a.localeCompare(b));
})();
const BOOK_SET = new Set(BOOK_KEYS);

export const isBookKey = (key: unknown): key is string => typeof key === 'string' && BOOK_SET.has(key);

/** A book key as a gem: its colours and grade. */
export function bookGem(key: string): { colours: Colour[]; grade: number } {
  const [mix, grade] = key.split(':');
  return { colours: mix.split('+') as Colour[], grade: Number(grade) };
}

/** Only World 2 makes these: purple, grades 6 and 7. */
export const needsWorld2 = (key: string) => {
  const gem = bookGem(key);
  return gem.grade > GEM.maxGrade || gem.colours.includes('purple');
};

/** A Rainbow Prism page (red, blue, green and yellow together). */
export const isPrismKey = (key: string) => BASIC_COLOURS.every((c) => bookGem(key).colours.includes(c));

/** The Prism Collection trophy: a Rainbow Prism (just the four colours) at every grade it comes in. */
export const PRISM_KEYS = BOOK_KEYS.filter((k) => bookGem(k).colours.length === 4 && isPrismKey(k));

// ---------------------------------------------------------------------------------------------------------------------
// Keep looks: earned with stars over both worlds.

export const KEEP_LOOKS = [
  { id: 'castle', name: 'Castle', emoji: '🏰', stars: 0 },
  { id: 'treehouse', name: 'Treehouse', emoji: '🌳', stars: 20 },
  { id: 'lighthouse', name: 'Lighthouse', emoji: '🗼', stars: 40 },
  { id: 'crystal', name: 'Crystal Tower', emoji: '💎', stars: 60 },
  { id: 'mushroom', name: 'Mushroom House', emoji: '🍄', stars: 80 },
] as const;
export type KeepLook = (typeof KEEP_LOOKS)[number]['id'];
export const isKeepLook = (x: unknown): x is KeepLook => KEEP_LOOKS.some((l) => l.id === x);
export const lookStars = (look: KeepLook) => KEEP_LOOKS.find((l) => l.id === look)!.stars;

// ---------------------------------------------------------------------------------------------------------------------
// Heroic levels: after 3 stars, the same level tougher with less mana. Winning it gives a 4th (purple) star.

export const HEROIC = { toughness: 1.35, mana: 0.8 };

export function heroicLevel(level: LevelData): LevelData {
  return {
    ...level,
    name: `${level.name} (Heroic)`,
    toughness: (level.toughness ?? 1) * HEROIC.toughness,
    startMana: Math.round((level.startMana ?? 150) * HEROIC.mana),
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// Endless Depths: one cave that never runs out of waves. Opens once level 12 is won; the best wave is kept.

export const ENDLESS = {
  id: 'endless',
  opensAfter: 'level-12',
  waves: 80,
  /** Fewest game seconds a wave can take, for the server's check. */
  secondsPerWave: 8,
  /** Endless Keeper trophy: reach these waves. */
  trophy: { bronze: 10, silver: 20, gold: 30 },
};

const ROTATION: EnemyKind[][] = [
  ['walker'],
  ['runner', 'bat'],
  ['brute', 'walker'],
  ['slime', 'swarm'],
  ['beetle', 'runner'],
  ['bat', 'swarm', 'walker'],
  ['mole', 'slime'],
  ['brute', 'beetle', 'bat'],
  ['swarm', 'runner', 'slime'],
  ['boss', 'thief'],
];

function endlessWave(n: number): { groups: WaveGroup[] } {
  const kinds = ROTATION[(n - 1) % ROTATION.length];
  const more = Math.floor((n - 1) / 7);
  return {
    groups: kinds.map((kind, i) => {
      const big = kind === 'boss' || kind === 'thief' || kind === 'mole';
      const count = big ? 1 + Math.floor(more / 2) : 6 + 2 * more + (kind === 'swarm' ? 6 : 0);
      return { kind, count, gap: big ? 5 : kind === 'swarm' ? 0.35 : 0.8, delay: i * 2 };
    }),
  };
}

/** The Endless Depths board: Mushroom Hollow's cave with waves that keep coming. */
export const ENDLESS_LEVEL: LevelData = {
  ...(level12 as LevelData),
  id: ENDLESS.id,
  name: 'Endless Depths',
  intro: 'The waves never stop. How deep can you go?',
  toughness: 1.2,
  startMana: 200,
  world: 2,
  waves: Array.from({ length: ENDLESS.waves }, (_, i) => endlessWave(i + 1)),
};

// ---------------------------------------------------------------------------------------------------------------------
// What a pupil has of all this (my_gem_keep_extras()).

export interface GemKeepExtras {
  book: string[];
  look: KeepLook;
  endlessBest: number;
  /** Level ids won on Heroic. */
  heroic: string[];
}
export const NO_EXTRAS: GemKeepExtras = { book: [], look: 'castle', endlessBest: 0, heroic: [] };

/** Reads my_gem_keep_extras() (or a kept copy), keeping only what makes sense. */
export function parseExtras(raw: unknown): GemKeepExtras {
  const x = (raw ?? {}) as Record<string, unknown>;
  return {
    book: Array.isArray(x.book) ? x.book.filter(isBookKey) : [],
    look: isKeepLook(x.look) ? x.look : 'castle',
    endlessBest: typeof x.endlessBest === 'number' && x.endlessBest >= 0 ? Math.floor(x.endlessBest) : 0,
    heroic: Array.isArray(x.heroic) ? x.heroic.filter((h): h is string => typeof h === 'string') : [],
  };
}
