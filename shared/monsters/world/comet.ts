/**
 * The comet visitor of the day (docs/plans/monsters-alien-world/PLAN.md section 5, stage AW.7): each New Zealand day
 * one uncommon or rare alien rides a comet down to one region of Planet Numora. It waits at that region's comet crater,
 * and each pupil can battle it once that day for a bonus of Star bits. From the date only, like the weather, so the
 * whole class sees the same comet and the server can work it out too. No clock: pass the day in.
 */
import { PLANET_LEVELS } from '../bands';
import { ALIEN_RARE_FAMILIES, ALIEN_UNCOMMON, formAt } from '../monsterBook';
import { makeMonster, TUNING, type Monster } from '../rules';
import { STAR_AREAS } from './planet';
import { hash } from './weather';

/** EASY TO EDIT: the comet's prize and how much stronger it is than the region's wild monsters. */
export const COMET = {
  /** Star bits for beating it (instead of the usual wild bits). */
  bits: 10,
  /** Levels above the top of the region's wild levels (never above the cap). */
  levelsUp: 2,
  /** The comet crater thing on each region's map is called this. */
  thing: 'Comet crater',
};

/** Who can ride a comet: every uncommon and rare alien family, but not the sleeping space giants. */
export const COMET_FAMILIES: readonly string[] = [
  ...ALIEN_UNCOMMON,
  ...Object.entries(ALIEN_RARE_FAMILIES).filter(([, f]) => !f.giant).map(([id]) => id),
];

export interface Comet {
  day: string;
  area: number;
  map: string;
  place: string;
  family: string;
  level: number;
}

/** Today's comet: where it lands and who rides it. */
export function cometToday(day: string): Comet {
  const at = STAR_AREAS[hash(`${day}:comet:where`) % STAR_AREAS.length];
  const family = COMET_FAMILIES[hash(`${day}:comet:who`) % COMET_FAMILIES.length];
  const level = Math.min(TUNING.maxLevel, PLANET_LEVELS[at.area - 8][1] + COMET.levelsUp);
  return { day, area: at.area, map: at.map, place: at.name, family, level };
}

/** The comet visitor itself, exactly as the server expects it. */
export function cometFoe(day: string): Monster {
  const c = cometToday(day);
  return makeMonster(formAt(c.family, c.level), c.level);
}

/** The flag set once a pupil has beaten (or caught) a day's comet visitor. Kept for good: their count is the comet achievement. */
export const cometFlag = (day: string) => `comet:${day}`;
export const cometsBeaten = (flags: readonly string[]) => flags.filter((f) => f.startsWith('comet:')).length;
