/**
 * The campaign: World 1 (levels 1-10) then World 2, the Underdeep (11-20), in order. Each is a JSON file in this folder that can be edited
 * by hand (docs/gem-keep/LEVELS.md explains the format; `npm test` checks every level).
 */
import type { LevelData } from '../level';
import level01 from './level-01.json';
import level02 from './level-02.json';
import level03 from './level-03.json';
import level04 from './level-04.json';
import level05 from './level-05.json';
import level06 from './level-06.json';
import level07 from './level-07.json';
import level08 from './level-08.json';
import level09 from './level-09.json';
import level10 from './level-10.json';
import level11 from './level-11.json';
import level12 from './level-12.json';
import level13 from './level-13.json';
import level14 from './level-14.json';
import level15 from './level-15.json';
import level16 from './level-16.json';
import level17 from './level-17.json';
import level18 from './level-18.json';
import level19 from './level-19.json';
import level20 from './level-20.json';

/** World 2, the Underdeep (levels 11 to 20, docs/plans/gem-keep-world2/PLAN.md). Opens with level 10's Level Key, like any next level. */
export const WORLD_2: LevelData[] = [level11, level12, level13, level14, level15, level16, level17, level18, level19, level20] as LevelData[];

export const WORLD_1: LevelData[] = [level01, level02, level03, level04, level05, level06, level07, level08, level09, level10] as LevelData[];

/** Both worlds, in order: 20 levels. */
export const CAMPAIGN: LevelData[] = [...WORLD_1, ...WORLD_2];

/** The level with this id, and its number (1–20). */
export function findLevel(id: string): { level: LevelData; number: number } | null {
  const i = CAMPAIGN.findIndex((l) => l.id === id);
  return i < 0 ? null : { level: CAMPAIGN[i], number: i + 1 };
}
