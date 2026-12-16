/**
 * All the maps in the game, loaded and checked. To add a map: make its JSON (in Tiled, or with
 * scripts/make-monster-maps.mjs), import it here, and add it to RAW. `npm test` then checks that
 * every door leads somewhere and you can walk to everything.
 */
import { parseMap, type TiledMap } from '../world/mapLoader';
import type { GameMap } from '../world/types';
import harbourTown from './harbour-town.json';
import healingCentre from './healing-centre.json';
import kauriBush from './kauri-bush.json';
import shellBeach from './shell-beach.json';
import fireMountain from './fire-mountain.json';
import snowyPeaks from './snowy-peaks.json';
import glowwormCaves from './glowworm-caves.json';
import harbourCity from './harbour-city.json';
import tower1Hall from './tower-1-hall.json';
import tower1Top from './tower-1-top.json';
import tower2Hall from './tower-2-hall.json';
import tower2Top from './tower-2-top.json';
import tower3Hall from './tower-3-hall.json';
import tower3Top from './tower-3-top.json';
import tower4Hall from './tower-4-hall.json';
import tower4Top from './tower-4-top.json';
import tower5Hall from './tower-5-hall.json';
import tower5Top from './tower-5-top.json';
import tower6Hall from './tower-6-hall.json';
import tower6Top from './tower-6-top.json';
import steamValley from './steam-valley.json';
import lagoonIsle from './lagoon-isle.json';
import auroraHollow from './aurora-hollow.json';
import craterLanding from './crater-landing.json';
import jellyCaves from './jelly-caves.json';
import mirrorMaze from './mirror-maze.json';
import moonCrater from './moon-crater.json';
import keeperHall from './keeper-hall.json';
import glowshroomForest from './glowshroom-forest.json';
import plasmaFalls from './plasma-falls.json';
import darkSide from './dark-side.json';
import dome4Hall from './dome-4-hall.json';
import dome4Top from './dome-4-top.json';
import dome5Hall from './dome-5-hall.json';
import dome5Top from './dome-5-top.json';
import dome6Hall from './dome-6-hall.json';
import dome6Top from './dome-6-top.json';
import wobbleSwamp from './wobble-swamp.json';
import crystalCanyons from './crystal-canyons.json';
import floatingRocks from './floating-rocks.json';
import dome1Hall from './dome-1-hall.json';
import dome1Top from './dome-1-top.json';
import dome2Hall from './dome-2-hall.json';
import dome2Top from './dome-2-top.json';
import dome3Hall from './dome-3-hall.json';
import dome3Top from './dome-3-top.json';

const RAW: Record<string, unknown> = {
  'harbour-town': harbourTown,
  'healing-centre': healingCentre,
  'kauri-bush': kauriBush,
  'shell-beach': shellBeach,
  'fire-mountain': fireMountain,
  'snowy-peaks': snowyPeaks,
  'glowworm-caves': glowwormCaves,
  'harbour-city': harbourCity,
  'tower-1-hall': tower1Hall,
  'tower-1-top': tower1Top,
  'tower-2-hall': tower2Hall,
  'tower-2-top': tower2Top,
  'tower-3-hall': tower3Hall,
  'tower-3-top': tower3Top,
  'tower-4-hall': tower4Hall,
  'tower-4-top': tower4Top,
  'tower-5-hall': tower5Hall,
  'tower-5-top': tower5Top,
  'tower-6-hall': tower6Hall,
  'tower-6-top': tower6Top,
  'steam-valley': steamValley,
  'lagoon-isle': lagoonIsle,
  'aurora-hollow': auroraHollow,
  'crater-landing': craterLanding,
  'jelly-caves': jellyCaves,
  'mirror-maze': mirrorMaze,
  'moon-crater': moonCrater,
  'keeper-hall': keeperHall,
  'glowshroom-forest': glowshroomForest,
  'plasma-falls': plasmaFalls,
  'dark-side': darkSide,
  'dome-4-hall': dome4Hall,
  'dome-4-top': dome4Top,
  'dome-5-hall': dome5Hall,
  'dome-5-top': dome5Top,
  'dome-6-hall': dome6Hall,
  'dome-6-top': dome6Top,
  'wobble-swamp': wobbleSwamp,
  'crystal-canyons': crystalCanyons,
  'floating-rocks': floatingRocks,
  'dome-1-hall': dome1Hall,
  'dome-1-top': dome1Top,
  'dome-2-hall': dome2Hall,
  'dome-2-top': dome2Top,
  'dome-3-hall': dome3Hall,
  'dome-3-top': dome3Top,
};

export const WORLD_MAPS: Readonly<Record<string, GameMap>> = Object.fromEntries(
  Object.entries(RAW).map(([id, raw]) => [id, parseMap(id, raw as TiledMap)]),
);

/** The raw Tiled files too: the screen reads their tile sets (and which tiles animate). */
export const RAW_MAPS = RAW as Record<string, TiledMap>;
