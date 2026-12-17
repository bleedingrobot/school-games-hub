/**
 * What a loaded Maths Monsters map looks like, and the one plain object that holds a game in
 * progress (`WorldState`). No browser, no screens: this is all plain data.
 */
import type { EggKind } from '../quests/types';
import type { Bag } from '../engine';
import type { Monster } from '../rules';
import type { QuestSave } from '../quests/types';

export type Dir = 'up' | 'down' | 'left' | 'right';
export const DIRS: readonly Dir[] = ['up', 'down', 'left', 'right'];
export const DELTA: Record<Dir, readonly [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
export const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };

/** Things you can talk to. They all block walking. */
export type ThingKind = 'sign' | 'person' | 'nurse' | 'box' | 'book' | 'closed' | 'trainer' | 'chest' | 'giant' | 'tinker' | 'board' | 'puzzle' | 'nest' | 'rocket' | 'star' | 'market' | 'comet';

export interface TrainerMonster {
  species: string;
  level: number;
}

export interface Thing {
  kind: ThingKind;
  /** Unique across the whole world (map id + object name), so a beaten trainer can be remembered. */
  id: string;
  name: string;
  x: number;
  y: number;
  facing: Dir;
  /** Which Tiny Dungeon picture draws a person (people only). */
  sprite?: number;
  /** What they say, one page per tap. */
  pages: string[];
  /** Trainers only. */
  team?: TrainerMonster[];
  /** How many tiles ahead a trainer can see you. */
  sight?: number;
  /** What a trainer says after you beat them. */
  winPages?: string[];
  /** A Tower trainer: the badge you earn the first time you win. */
  badge?: string;
  /** Trainers and chests: the name of the bundle of items they give once (see rewards.ts). */
  loot?: string;
  /** Chests: the Tiny Dungeon tiles drawn while closed and once opened. */
  gid?: number;
  openGid?: number;
  /** A sleeping giant: its id in quests/giants.ts. Once woken it no longer blocks the way. */
  giant?: string;
  /** A puzzle: its id in quests/puzzles.ts. */
  puzzle?: string;
  /** An area's welcome sign: after its text it says what can still be done there (questWorld.areaHints). */
  hints?: boolean;
  /** An egg nest in a bonus area: the kind of egg laid there, one a week. */
  egg?: EggKind;
  /**
   * A key (a badge, a quest flag, or "world-done") this thing needs before it does anything: until then it only says
   * `locked` (and draws `lockedGid`). The falling star and the rocket-part puzzles wait for the Earth world to be done.
   */
  needs?: string;
  locked?: string[];
  lockedGid?: number;
}

/** A way on that stays closed until you hold a badge (a rope fence). The map's wall layer does not draw it; the screen does, while it is closed. */
export interface Gate {
  id: string;
  x: number;
  y: number;
  /** The badge that opens it. */
  badge: string;
  /** What it says while closed. */
  pages: string[];
  /** The tile drawn while it is closed. */
  gid: number;
}

export interface Warp {
  id: string;
  x: number;
  y: number;
  /** The map you arrive in, the tile, and the way you face. */
  to: string;
  toX: number;
  toY: number;
  facing: Dir;
}

/** A named place on a map (the start, where you wake up, and spots the test page can teleport to). */
export interface Spot {
  name: string;
  x: number;
  y: number;
  facing: Dir;
}

export interface GameMap {
  id: string;
  name: string;
  width: number;
  height: number;
  /** 0 for Earth towns, 1 to 6 for an Earth area, 7 Crater Landing and 8 to 13 the planet regions (planet.ts). */
  area: number;
  /** Tile numbers (Tiled "gid"), width × height, row by row. 0 = nothing. */
  ground: number[];
  walls: number[];
  grass: number[];
  /** Per tile: can't walk here (a tile on the walls layer, or a person or sign stands there). */
  blocked: boolean[];
  isGrass: boolean[];
  /** The far half of the area: higher wild levels and harder questions. */
  far: boolean[];
  things: Thing[];
  gates: Gate[];
  warps: Warp[];
  spots: Spot[];
  /**
   * Wild monsters in this map's long grass: a family ("fractopus", its form comes from the level)
   * or a fixed species ("fractopus-1"). A name written twice turns up twice as often.
   */
  wild: string[];
}

export interface HealSpot {
  map: string;
  x: number;
  y: number;
  facing: Dir;
}

/**
 * A game in progress. Plain data: `JSON.stringify` it and `JSON.parse` it back and nothing
 * changes, so saving it later (stage N.6) needs no rewrite.
 */
export interface WorldState {
  version: 1;
  map: string;
  x: number;
  y: number;
  facing: Dir;
  team: Monster[];
  box: Monster[];
  bag: Bag;
  /** Trainers beaten on this visit to the map (cleared when you go to another map). */
  beaten: string[];
  /** Where you wake up after a lost battle: the last healing spot. */
  heal: HealSpot;
  /** The random number generator's position, so the same seed always gives the same walk. */
  seed: number;
  /** Long-grass steps left before the next wild battle. */
  grassSteps: number;
  /** Steps of long grass left under a Repel (no wild battles while this is above 0). */
  repel: number;
  /** Steps taken in all. */
  steps: number;
  /** Badges earned (the six topic names: leaf, water, fire, ice, spark, stone). Never twice. */
  badges: string[];
  /** The monster book: species ids met (in a battle) and owned (in the team or box now or before). Sorted, each once. */
  seen: string[];
  owned: string[];
  /** Chests already opened (one-time). */
  chests: string[];
  /** Trainers who have already given their prize (they can battle again, but pay once). */
  paid: string[];
  /** The trainer's look, one of LOOKS in start.ts. Games saved before there were looks have none (and get a default picture). */
  look?: string;
  /** Quests, bits, eggs and flags (docs/MONSTERS-QUESTS-PLAN.md). Games saved before quests have none, the same as an empty one. Not yet accepted by the server check (Q.5). */
  quest?: QuestSave;
}
