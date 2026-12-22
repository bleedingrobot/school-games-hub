/** The 30 levels of Kuma & Tora and the endless Lantern Trek (docs/KUMA-PLAN.md). Change a level here and run scripts/kuma-sim.mjs. */
import { build, KINDS, mulberry, type Spec } from './build';
import type { Level } from './types';

export const WORLDS = ['Home Hill', 'Firefly Forest', 'Windy Cliffs', 'Frosty Valley', 'Lotus River'] as const;
export const PER_WORLD = 6;
export const TREK = 0;
export const TREK_STAGES = 36;
/** In a trek there is a campfire every this many stages. */
export const TREK_FIRE = 4;

export interface LevelSpec { name: string; par: number; stages: Spec[]; lamps: [number, number, number] }
const L = (name: string, par: number, lamps: [number, number, number], ...stages: Spec[]): LevelSpec => ({ name, par, stages, lamps });

/** `par`: seconds for the fast star. `lamps`: the stages that have a lantern. */
export const LEVELS: readonly LevelSpec[] = [
  // Home Hill: one new thing at a time.
  L('Best Friends', 60, [0, 1, 2], ['walk', 2], ['perch', 210], ['ford', 480]),
  L('Up You Hop', 70, [0, 1, 2], ['perch', 290], ['walk', 2, 110], ['squeeze', 150]),
  L('Big Stomp', 70, [0, 1, 2], ['stomp'], ['ford', 560], ['stomp', 74]),
  L('Strong Bear', 80, [0, 1, 2], ['crate', 240], ['perch', 220], ['climb']),
  L('Quick Tiger', 80, [0, 1, 2], ['leap', 320], ['squeeze', 200], ['leap', 380]),
  L('Hold It for Me', 110, [0, 1, 3], ['bridge', 640], ['stomp'], ['walk', 2, 110], ['thorns', 340]),
  // Firefly Forest.
  L('Into the Trees', 95, [0, 2, 3], ['planks', 6], ['perch', 300], ['crate', 300], ['walk', 3, 110]),
  L('The Drum Path', 110, [0, 1, 2], ['drums', 3], ['ford', 600], ['planks', 8]),
  L('Under and Over', 120, [0, 2, 3], ['lanes'], ['squeeze', 220], ['climb'], ['leap', 360]),
  L('Raft to Mossy Bank', 130, [1, 2, 3], ['ferry', 480], ['stomp', 70], ['planks', 7], ['both', 200]),
  L('The Hollow Hill', 120, [0, 1, 3], ['cave', 220], ['drums', 3], ['perch', 300], ['thorns', 380, 1]),
  L('Firefly Festival', 175, [0, 2, 4], ['lanes'], ['bridge', 660, 0], ['drums', 4], ['cave', 200], ['both', 210]),
  // Windy Cliffs.
  L('Hold On to Your Hat', 110, [0, 1, 3], ['gale', 620], ['logs', 2], ['leap', 380], ['walk', 3, 115]),
  L('Look Out Above', 115, [0, 1, 2], ['rocks', 3], ['lift', 280], ['rocks', 4]),
  L('See-saw Summit', 120, [0, 1, 3], ['seesaw'], ['climb'], ['logs', 2], ['cave', 230]),
  L('The Bellows', 125, [0, 1, 3], ['bellows'], ['gale', 700], ['rocks', 3], ['bridge', 680]),
  L('Fair and Square', 135, [0, 2, 3], ['scales'], ['ferry', 560, 0], ['seesaw', 420], ['stomp', 74]),
  L('Top of the World', 190, [0, 2, 4], ['lift', 300, 0], ['bellows', 400], ['logs', 3], ['seesaw', 420], ['gale', 720]),
  // Frosty Valley.
  L('Slippy Paws', 110, [0, 1, 3], ['slip', 3], ['perch', 305], ['rocks', 3, 1], ['crate', 320]),
  L('Snowball Alley', 115, [0, 1, 2], ['snowball', 2], ['thorns', 380], ['snowball', 3]),
  L('Icicle Cave', 125, [0, 1, 3], ['cave', 240], ['rocks', 4, 1], ['slip', 2], ['scales', 340]),
  L('Two Cold Tracks', 135, [0, 1, 2], ['lanes'], ['slip', 3], ['ferry', 600], ['climb', 128]),
  L('Drums in the Snow', 135, [0, 1, 3], ['drums', 4], ['snowball', 2], ['bellows', 390], ['leap', 380]),
  L('The Frozen Peak', 200, [0, 2, 4], ['lift', 320], ['rocks', 4, 1], ['seesaw', 425], ['snowball', 3], ['both', 220]),
  // Lotus River.
  L('Hop, Hop, Hop', 105, [0, 1, 3], ['lilies', 4], ['ford', 640], ['planks', 8], ['squeeze', 230]),
  L('When the Tide Goes Out', 125, [0, 1, 2], ['tide', 2], ['lilies', 5], ['stomp', 74]),
  L('Lantern Ferry', 145, [0, 1, 3], ['ferry', 620], ['drums', 4], ['tide', 2], ['scales', 350]),
  L('Stepping Stones', 150, [0, 1, 3], ['logs', 3], ['tide', 3], ['bridge', 690, 0], ['lilies', 5]),
  L('Nearly Home', 185, [0, 1, 4], ['lanes'], ['seesaw', 425], ['ford', 700], ['lift', 320, 0], ['tide', 2]),
  L('Home by the Fire', 225, [0, 3, 5], ['lilies', 5], ['bellows', 400], ['drums', 4], ['both', 220], ['ferry', 620], ['gale', 740]),
];

/** What a trek is made of, the easier kinds first. */
const TREK_POOL: readonly Spec[] = [
  ['walk', 2, 100], ['perch', 210], ['ford', 480], ['stomp'], ['planks', 6], ['squeeze', 170], ['leap', 340], ['crate', 240], ['perch', 290],
  ['climb'], ['thorns', 340], ['gale', 560], ['rocks', 3], ['bridge', 640], ['lilies', 4], ['slip', 2], ['cave', 220], ['snowball', 2],
  ['logs', 2], ['ferry', 460], ['scales'], ['seesaw'], ['bellows'], ['tide', 1], ['drums', 3], ['lift', 260], ['lanes'], ['both', 200],
];

export function levelFor(lv: number, seed: number): Level {
  const s = LEVELS[lv - 1];
  if (s) return build(s.name, Math.floor((lv - 1) / PER_WORLD), s.stages, seed, { lamps: s.lamps, fires: [0, Math.ceil(s.stages.length / 2)] });
  const random = mulberry(seed ^ 0x5bd1e995);
  const specs: Spec[] = [];
  for (let i = 0; i < TREK_STAGES; i++) {
    const most = Math.min(TREK_POOL.length, 7 + i * 2);
    let pick: Spec;
    do pick = TREK_POOL[Math.floor(random() * most)];
    while (specs.slice(-3).some((x) => x[0] === pick[0]));
    specs.push(pick);
  }
  return build('Lantern Trek', Math.floor(random() * WORLDS.length), specs, seed, { lamps: [], fires: Array.from({ length: TREK_STAGES / TREK_FIRE }, (_, i) => i * TREK_FIRE), trek: true });
}

export const starsFor = (lv: number, lamps: number, ms: number): number => {
  const s = LEVELS[lv - 1];
  return s ? 1 + (lamps >= 3 ? 1 : 0) + (ms <= s.par * 1000 ? 1 : 0) : 0;
};
export { KINDS };
