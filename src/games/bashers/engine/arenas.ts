/**
 * The ten worlds' arenas: platforms, what's special about each place, and the colours the 3D arena is built from
 * (arenaModel.ts). x is left to right from the middle, y is up; a platform's y is its top. The painted skies are in
 * ../art/worlds/ (docs/BASHERS-ART-PLAN.md); `sky` colours show until one loads.
 */
export type WorldId = 'meadow' | 'beach' | 'candy' | 'ice' | 'jungle' | 'volcano' | 'toys' | 'storm' | 'crystal' | 'space';

export interface Platform {
  x: number;
  y: number;
  w: number;
  /** The big island: you can't drop through it, and its edges can be climbed. */
  main?: boolean;
  /** Slides: this far each way, over this many seconds. */
  move?: { ax: number; ay: number; period: number; phase?: number };
  /** Falls away a moment after someone lands, and comes back. */
  crumbles?: boolean;
  /** A moving belt: carries you this fast. */
  belt?: number;
}

export interface Arena {
  id: WorldId;
  name: string;
  /** One line about what is special, shown before a fight. */
  tip: string;
  platforms: Platform[];
  /** Slippery ground. */
  ice?: boolean;
  /** Gusts: push this hard for `on` seconds of every `period`. */
  wind?: { force: number; period: number; on: number };
  /** Springs on the main island, at these x. */
  springs?: number[];
  /** Geysers on the main island, at these x: a warning puff, then a whoosh up. */
  geysers?: { at: number[]; period: number };
  /** Lightning strikes somewhere every so often, with a warning light first. */
  lightning?: { period: number };
  /** Round bumpers in the air that bounce you off. */
  bumpers?: { x: number; y: number }[];
  gravity?: number;
  look: { top: string; side: string; trim: string; soft: string; sky: [string, string, string]; light: string; decor: 'grass' | 'palm' | 'candy' | 'ice' | 'ruin' | 'lava' | 'blocks' | 'castle' | 'crystal' | 'station' };
}

const main = (w: number, x = 0): Platform => ({ x, y: 0, w, main: true });

export const ARENAS: Record<WorldId, Arena> = {
  meadow: {
    id: 'meadow', name: 'Meadow Isles', tip: 'A sunny island to learn on. Knock rivals off the edge!',
    platforms: [main(17), { x: -5, y: 2.7, w: 3.6 }, { x: 5, y: 2.7, w: 3.6 }, { x: 0, y: 5.1, w: 3.8 }],
    look: { top: '#6cc94a', side: '#a5703f', trim: '#ffe27a', soft: '#8bdc62', sky: ['#4fb4ff', '#a7dcff', '#fff3cf'], light: '#fff4d6', decor: 'grass' },
  },
  beach: {
    id: 'beach', name: 'Boing Beach', tip: 'Springs! Jump on one to fly up high.',
    platforms: [main(18), { x: -6, y: 3.4, w: 3.2 }, { x: 6, y: 3.4, w: 3.2 }],
    springs: [-2.2, 2.2],
    look: { top: '#ffe09a', side: '#d9a05a', trim: '#ffffff', soft: '#ffcf6b', sky: ['#24a7e8', '#8fe3f2', '#fff0c2'], light: '#fff6dd', decor: 'palm' },
  },
  candy: {
    id: 'candy', name: 'Candy Clouds', tip: 'The biscuits crumble. Don’t stand still!',
    platforms: [main(13), { x: -7.6, y: 2.3, w: 3, crumbles: true }, { x: 7.6, y: 2.3, w: 3, crumbles: true }, { x: -2.6, y: 4.3, w: 2.8, crumbles: true }, { x: 2.6, y: 4.3, w: 2.8, crumbles: true }],
    look: { top: '#ff9ecb', side: '#c97a4a', trim: '#ffffff', soft: '#e0a262', sky: ['#c79cff', '#ffc4e4', '#ffe7d1'], light: '#fff0f4', decor: 'candy' },
  },
  ice: {
    id: 'ice', name: 'Ice Peaks', tip: 'Slippery ice! Stop early near the edge.',
    platforms: [main(18), { x: 0, y: 3, w: 5 }, { x: -7, y: 4.6, w: 2.6 }, { x: 7, y: 4.6, w: 2.6 }],
    ice: true,
    look: { top: '#d9f6ff', side: '#6fa9dc', trim: '#ffffff', soft: '#b8ebff', sky: ['#12204f', '#3673b8', '#bfeaff'], light: '#e4f4ff', decor: 'ice' },
  },
  jungle: {
    id: 'jungle', name: 'Jungle Ruins', tip: 'The stone lifts glide from side to side.',
    platforms: [main(12), { x: -5.4, y: 2.8, w: 3.2, move: { ax: 2.6, ay: 0, period: 7 } }, { x: 5.4, y: 2.8, w: 3.2, move: { ax: 2.6, ay: 0, period: 7, phase: 0.5 } }, { x: 0, y: 5.2, w: 3.2, move: { ax: 0, ay: 0.8, period: 5 } }],
    look: { top: '#5a9a48', side: '#7d7a63', trim: '#d8c27a', soft: '#a39c7c', sky: ['#1d5b4c', '#6fae7d', '#f3e6a2'], light: '#fff3c8', decor: 'ruin' },
  },
  volcano: {
    id: 'volcano', name: 'Volcano Forge', tip: 'Puffs of smoke mean a geyser is coming. Move!',
    platforms: [main(18), { x: -5.6, y: 3, w: 3.4 }, { x: 5.6, y: 3, w: 3.4 }, { x: 0, y: 4.4, w: 3 }],
    geysers: { at: [-6, 0, 6], period: 5 },
    look: { top: '#6b4a63', side: '#3a2338', trim: '#ff8a2b', soft: '#8b5a6a', sky: ['#3a1650', '#c8465a', '#ffb45a'], light: '#ffd9b0', decor: 'lava' },
  },
  toys: {
    id: 'toys', name: 'Toy Town', tip: 'The belts are moving. Run against them!',
    platforms: [{ x: -4.6, y: 0, w: 9, main: true, belt: 2.4 }, { x: 4.6, y: 0, w: 9, main: true, belt: -2.4 }, { x: -6.5, y: 3, w: 3 }, { x: 6.5, y: 3, w: 3 }, { x: 0, y: 4, w: 4, move: { ax: 0, ay: 1, period: 6 } }],
    look: { top: '#ff6b5e', side: '#3f8cff', trim: '#ffd23f', soft: '#46c98a', sky: ['#7cc6f2', '#cfeaff', '#ffe9c4'], light: '#fff3dc', decor: 'blocks' },
  },
  storm: {
    id: 'storm', name: 'Storm Castle', tip: 'A glowing ring shows where lightning will land.',
    platforms: [main(17), { x: -6, y: 2.8, w: 3.4 }, { x: 6, y: 2.8, w: 3.4 }, { x: 0, y: 5, w: 3.6 }],
    lightning: { period: 4.6 }, wind: { force: 7, period: 13, on: 3 },
    look: { top: '#6f7ba8', side: '#39406b', trim: '#ffe27a', soft: '#8b95c4', sky: ['#161a3f', '#4d4a94', '#a89be0'], light: '#dfe2ff', decor: 'castle' },
  },
  crystal: {
    id: 'crystal', name: 'Crystal Cave', tip: 'Glowing bumpers bounce you like a pinball.',
    platforms: [main(16), { x: -6.6, y: 2.6, w: 2.8 }, { x: 6.6, y: 2.6, w: 2.8 }, { x: 0, y: 6, w: 3 }],
    bumpers: [{ x: -3.2, y: 4 }, { x: 3.2, y: 4 }],
    look: { top: '#4fd0c6', side: '#4a3a86', trim: '#ff8af0', soft: '#9d7bff', sky: ['#140f38', '#3a2f86', '#5fc9d8'], light: '#e6dcff', decor: 'crystal' },
  },
  space: {
    id: 'space', name: 'Star Station', tip: 'Jumps are floaty up here, and rivals fly far!',
    platforms: [main(15), { x: -8.6, y: 1.8, w: 2.8, move: { ax: 0, ay: 1.4, period: 6 } }, { x: 8.6, y: 1.8, w: 2.8, move: { ax: 0, ay: 1.4, period: 6, phase: 0.5 } }, { x: -3.4, y: 4, w: 3 }, { x: 3.4, y: 4, w: 3 }],
    gravity: 0.66,
    look: { top: '#c9d4ea', side: '#55618c', trim: '#59e6ff', soft: '#aebbe0', sky: ['#070a24', '#2c1f63', '#7b4fb0'], light: '#e8efff', decor: 'station' },
  },
};
export const WORLD_ORDER: readonly WorldId[] = ['meadow', 'beach', 'candy', 'ice', 'jungle', 'volcano', 'toys', 'storm', 'crystal', 'space'];
