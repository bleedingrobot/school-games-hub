/**
 * Planet Numora, the alien world (docs/plans/monsters-alien-world/PLAN.md): when the Earth world counts as finished,
 * how the rocket opens the way, which planet areas are open, and the level cap. Pure: no clock, no screens.
 */
import { TUNING } from '../rules';
import { BADGE_ORDER } from './areas';
import type { AlienTypeId } from '../types';

/** The Star badges, in the order the Star Domes give them (region 1 to 6: Wobble Swamp ... the Dark Side). */
export const STAR_BADGES = ['goo', 'crystal', 'gravity', 'spore', 'plasma', 'void'] as const;
/** Every badge there is: the six Earth badges, then the six Star badges. */
export const ALL_BADGES: readonly string[] = [...BADGE_ORDER, ...STAR_BADGES];

/** The space suit player look (alien world AW.10): earned with all six Star badges. */
export const SPACE_SUIT_LOOK = 'space-suit';
export const hasSpaceSuit = (badges: readonly string[]) => STAR_BADGES.every((b) => badges.includes(b));

/** The quest flags the Earth world needs besides its six badges: every sleeping giant woken and the Teacher's big question. */
export const WORLD_DONE_FLAGS = ['woke:snorumble', 'woke:drowsea', 'woke:yawnberg', 'quest-done:finale'] as const;
/** A made-up key (never saved): held once the Earth world is finished, so falling-star things show and open. */
export const WORLD_DONE_KEY = 'world-done';
/** Set by the Build the rocket quest. Opens the rocket pad and the first planet areas. */
export const ROCKET_FLAG = 'rocket-built';
/** Key items (quest flags) for the planet: Moon boots open Floating Rocks, the Star lantern lights the Dark Side. */
export const MOON_BOOTS = 'moon-boots';
export const STAR_LANTERN = 'star-lantern';

/** The six regions, like the Earth AREAS: each with its Star Dome (a hall, then the top where the Dome Leader waits). */
export interface StarArea { area: number; map: string; name: string; type: AlienTypeId; badge: string; domeHall: string; domeTop: string }
export const STAR_AREAS: readonly StarArea[] = [
  { area: 8, map: 'wobble-swamp', name: 'Wobble Swamp', type: 'goo', badge: 'goo', domeHall: 'dome-1-hall', domeTop: 'dome-1-top' },
  { area: 9, map: 'crystal-canyons', name: 'Crystal Canyons', type: 'crystal', badge: 'crystal', domeHall: 'dome-2-hall', domeTop: 'dome-2-top' },
  { area: 10, map: 'floating-rocks', name: 'Floating Rocks', type: 'gravity', badge: 'gravity', domeHall: 'dome-3-hall', domeTop: 'dome-3-top' },
  { area: 11, map: 'glowshroom-forest', name: 'Glowshroom Forest', type: 'spore', badge: 'spore', domeHall: 'dome-4-hall', domeTop: 'dome-4-top' },
  { area: 12, map: 'plasma-falls', name: 'Plasma Falls', type: 'plasma', badge: 'plasma', domeHall: 'dome-5-hall', domeTop: 'dome-5-top' },
  { area: 13, map: 'dark-side', name: 'The Dark Side', type: 'void', badge: 'void', domeHall: 'dome-6-hall', domeTop: 'dome-6-top' },
];

/** Set the first time a pupil lands on the planet: from then on the level cap is 70. */
export const LANDED_FLAG = 'landed';

/** The first planet area number (Crater Landing); the six regions are 8 to 13. */
export const PLANET_AREA = 7;
export const isPlanetArea = (area: number) => area >= PLANET_AREA;

type Held = { badges: readonly string[]; quest?: { flags: readonly string[] } };
const flagsOf = (s: Held) => s.quest?.flags ?? [];

/** Is the Earth world finished? All six badges, three giants woken, the finale done. */
export const isWorldDone = (s: Held) => BADGE_ORDER.every((b) => s.badges.includes(b)) && WORLD_DONE_FLAGS.every((f) => flagsOf(s).includes(f));

/** The "World complete" ticket: each thing to do, done or not (the rocket pad and the map menu show it). */
export function worldChecklist(s: Held): { label: string; done: boolean }[] {
  const has = (f: string) => flagsOf(s).includes(f);
  const earth = BADGE_ORDER.filter((b) => s.badges.includes(b)).length;
  return [
    { label: `All 6 Tower badges (${earth} of 6)`, done: earth === BADGE_ORDER.length },
    { label: 'Wake Snorumble on Fire Mountain', done: has('woke:snorumble') },
    { label: 'Wake Drowsea on Shell Beach', done: has('woke:drowsea') },
    { label: 'Wake Yawnberg on Snowy Peaks', done: has('woke:yawnberg') },
    { label: 'Answer the Teacher’s big question', done: has('quest-done:finale') },
  ];
}

/** How many Star badges in a row you hold, from the first. */
export const starCount = (badges: readonly string[]) => {
  let n = 0;
  while (n < STAR_BADGES.length && badges.includes(STAR_BADGES[n])) n += 1;
  return n;
};

/**
 * Is a planet area open to you? Earth areas are left to the Earth rules (always true here). Crater Landing (7) and
 * Wobble Swamp (8) need the rocket; each region after that needs the Star badge of the one before (plus Moon boots
 * from Floating Rocks on, and the Star lantern for the Dark Side).
 */
export function planetAreaOpen(area: number, s: Held): boolean {
  if (!isPlanetArea(area)) return true;
  const flags = flagsOf(s);
  if (!flags.includes(ROCKET_FLAG)) return false;
  // Floating Rocks and past need Moon boots; the Dark Side needs the Star lantern too.
  if (area >= 10 && !flags.includes(MOON_BOOTS)) return false;
  if (area >= 13 && !flags.includes(STAR_LANTERN)) return false;
  return area <= PLANET_AREA + 1 || starCount(s.badges) >= area - (PLANET_AREA + 1);
}

/** The level cap: 50 on Earth, 70 once you have landed on the planet (it stays 70 back on Earth too). */
export const capFor = (s: Held) => (flagsOf(s).includes(LANDED_FLAG) ? TUNING.maxLevel : TUNING.earthCap);

/** Where the rocket takes you: the pad's spot on each world. */
export const LAUNCH = {
  numora: { map: 'crater-landing', spot: 'rocket' },
  earth: { map: 'harbour-town', spot: 'rocket' },
} as const;
export type LaunchTo = keyof typeof LAUNCH;
