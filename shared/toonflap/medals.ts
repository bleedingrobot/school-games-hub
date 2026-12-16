/**
 * Medal times for each level, in seconds. Written by the sim: npm run toonflap:sim -- --write-medals
 * (scripts/toonflap-sim.mjs). Don't edit by hand.
 */
import type { LevelMedals } from './levels';

export const MEDALS: Readonly<Record<string, LevelMedals>> = {
  garden: { gold: 28, silver: 40, goldPlain: 31, silverPlain: 40 },
  mesa: { gold: 35, silver: 47, goldPlain: 41, silverPlain: 50 },
  reef: { gold: 38, silver: 49, goldPlain: 46, silverPlain: 55 },
  kitchen: { gold: 41, silver: 52, goldPlain: 51, silverPlain: 60 },
  donut: { gold: 42, silver: 53, goldPlain: 55, silverPlain: 64 },
  manor: { gold: 48, silver: 59, goldPlain: 61, silverPlain: 70 },
  peaks: { gold: 45, silver: 56, goldPlain: 60, silverPlain: 69 },
  volcano: { gold: 50, silver: 61, goldPlain: 65, silverPlain: 74 },
  robot: { gold: 53, silver: 63, goldPlain: 71, silverPlain: 79 },
  cosmic: { gold: 61, silver: 71, goldPlain: 81, silverPlain: 89 },
  reel: { gold: 42, silver: 53, goldPlain: 55, silverPlain: 64 },
  pages: { gold: 46, silver: 57, goldPlain: 59, silverPlain: 68 },
  candy: { gold: 46, silver: 57, goldPlain: 59, silverPlain: 68 },
  woods: { gold: 46, silver: 57, goldPlain: 61, silverPlain: 70 },
  popart: { gold: 51, silver: 62, goldPlain: 66, silverPlain: 75 },
  rhyme: { gold: 50, silver: 61, goldPlain: 65, silverPlain: 74 },
  meadow: { gold: 53, silver: 64, goldPlain: 71, silverPlain: 80 },
  pixel: { gold: 53, silver: 64, goldPlain: 71, silverPlain: 80 },
  bricks: { gold: 51, silver: 62, goldPlain: 75, silverPlain: 83 },
  showdown: { gold: 60, silver: 70, goldPlain: 80, silverPlain: 88 },
  xmas: { gold: 38, silver: 49, goldPlain: 46, silverPlain: 55 },
  matariki: { gold: 41, silver: 52, goldPlain: 51, silverPlain: 60 },
  easter: { gold: 41, silver: 52, goldPlain: 51, silverPlain: 60 },
  'boss-grumble': { gold: 42, silver: 53, goldPlain: 55, silverPlain: 64 },
  'boss-crow': { gold: 48, silver: 59, goldPlain: 61, silverPlain: 70 },
  'boss-ink': { gold: 48, silver: 59, goldPlain: 61, silverPlain: 70 },
  'boss-baron': { gold: 52, silver: 63, goldPlain: 65, silverPlain: 74 },
};
