/**
 * The 56 stages, in six worlds, and the endless Fish Rush track. The six hand-drawn stages and the smooth curve through a
 * list of points are Pelico Mania's own (Bukati, MIT); it made the other fifty from five patterns, one after the other. Here
 * each world has its own set of pieces (BLOCKS) and every stage is a different run of them, harder as you go, always the same
 * for the same number. scripts/pelico-play.mjs rides every one: run it after changing anything here.
 * y points DOWN: -5 is five metres up. The sea is at 6.2.
 */
export type Pt = [number, number];
export interface Theme { sky: [string, string]; soil: string; deep: string; turf: string; deck: string; far: string; mid: string; sea: string; seaTop: string }
export interface Stage {
  i: number; world: number; name: string;
  start: Pt; goal: Pt; minX: number; maxX: number;
  fish: Pt[]; ground: Pt[]; decks: Pt[][];
  /** Middle x, middle y, radius. */
  loops: [number, number, number][];
  urchins: Pt[]; jellies: Pt[];
  /** Middle x, bottom y, width, height. */
  winds: [number, number, number, number][];
  /** x, y and which way it throws you. */
  strips: [number, number, number][];
}

export interface WorldInfo { id: string; name: string; emoji: string; tip: string; theme: Theme }
export const WORLDS: WorldInfo[] = [
  { id: 'bay', name: 'Pelican Bay', emoji: '🏖️', tip: 'Hop up onto the wooden decks.', theme: { sky: ['#1f86d6', '#a5e2fb'], soil: '#7d5636', deep: '#3c2615', turf: '#52d669', deck: '#d5914a', far: '#5b9cc9', mid: '#3a7ba6', sea: '#1676b2', seaTop: '#d2f5ff' } },
  { id: 'canyon', name: 'Red Canyon', emoji: '🌵', tip: 'Watch out for sea urchins. Hop right over them!', theme: { sky: ['#5a2b78', '#ffa65c'], soil: '#a4502f', deep: '#4c2114', turf: '#f7b249', deck: '#c77738', far: '#8f4a63', mid: '#6b3049', sea: '#8a3f6b', seaTop: '#ffd9b8' } },
  { id: 'reef', name: 'Crystal Reef', emoji: '💎', tip: 'Go fast and ride right round the loops.', theme: { sky: ['#0f4a78', '#5cd0d8'], soil: '#33607c', deep: '#142836', turf: '#3ef0d8', deck: '#46b7cd', far: '#2c7698', mid: '#1c5877', sea: '#0f7f94', seaTop: '#c8fff6' } },
  { id: 'fjord', name: 'Windy Fjord', emoji: '🏔️', tip: 'The wind lifts you up to the high ledges.', theme: { sky: ['#2b78b8', '#bfe6f8'], soil: '#5c6b80', deep: '#28303c', turf: '#8be864', deck: '#d1853b', far: '#6f9dbd', mid: '#48789a', sea: '#1f5f8c', seaTop: '#e4f6ff' } },
  { id: 'atoll', name: 'Golden Atoll', emoji: '🌴', tip: 'Bounce on the jellyfish to fly over the sea.', theme: { sky: ['#1391cf', '#a9f2ec'], soil: '#b58550', deep: '#5e3f22', turf: '#ffda66', deck: '#d98f45', far: '#4aa5bd', mid: '#2b84a1', sea: '#12a3b8', seaTop: '#e6fffb' } },
  { id: 'volcano', name: 'Twilight Volcano', emoji: '🌋', tip: 'Everything at once. Good luck!', theme: { sky: ['#2b1b54', '#b45cc0'], soil: '#51397a', deep: '#1f1433', turf: '#ff6ea7', deck: '#a66bff', far: '#5d3b8d', mid: '#42286b', sea: '#e0532f', seaTop: '#ffd23f' } },
];

/** A smooth curve through the points (Catmull-Rom). */
export function curve(pts: readonly Pt[], bits = 8): Pt[] {
  if (pts.length < 3) return pts.map((p) => [...p] as Pt);
  const out: Pt[] = [], f = (a: number, b: number, c: number, d: number, t: number) =>
    0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < bits; s++) out.push([f(a[0], b[0], c[0], d[0], s / bits), f(a[1], b[1], c[1], d[1], s / bits)]);
  }
  out.push([...pts[pts.length - 1]] as Pt);
  return out;
}

const rng = (seed: number) => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ------------------------------------------------------------------------------------------------ the pieces

/** Lays a track from left to right. `fish` keeps [x, y, how much we want it]. */
class Layer {
  x = 10; y = 0;
  line: Pt[] = [];
  parts: Pick<Stage, 'decks' | 'loops' | 'urchins' | 'jellies' | 'winds' | 'strips'> = { decks: [], loops: [], urchins: [], jellies: [], winds: [], strips: [] };
  fish: [number, number, number][] = [];
  constructor(readonly r: () => number, public hard: number) { this.line = [[-3.5, 0], [0, 0], [10, 0]]; }
  /** Between a (easy) and b (hard), with a little luck. */
  size(a: number, b: number): number { return a + (b - a) * Math.min(1, Math.max(0, this.hard + (this.r() - 0.5) * 0.3)); }
  to(dx: number, y: number): this { this.x += dx; this.y = y; this.line.push([this.x, y]); return this; }
  /** Dead flat (three close points, so the curve doesn't sag). */
  flat(len: number): this { this.to(1.5, this.y); this.to(len - 3, this.y); return this.to(1.5, this.y); }
  want(dx: number, y: number, much = 1): void { this.fish.push([this.x + dx, y, much]); }
  deck(x1: number, x2: number, y: number): void { this.parts.decks.push(curve([[x1, y + 0.3], [(x1 + x2) / 2, y - 0.2], [x2, y + 0.3]], 6)); }
  /** Back to a comfortable height, so a stage never climbs away or sinks into the sea. */
  settle(): this { const y = Math.max(-9, Math.min(1.5, this.y)); if (Math.abs(y - this.y) > 0.4) this.to(12, y); return this; }
}

const BLOCKS: Record<string, (l: Layer) => void> = {
  /** A valley and a hill. */
  roll(l) { const base = l.y; l.to(13, Math.min(3.6, base + l.size(1.4, 3))); l.want(0, l.y - 1.8, 0.5); l.to(13, base - l.size(1.8, 4.4)); l.want(0, l.y - 2.6); l.to(11, base); },
  /** Little bumps in a row. */
  bumps(l) { const base = l.y, h = l.size(0.9, 1.9); for (let i = 0; i < 3; i++) { l.to(4.5, base - h); if (i === 1) l.want(0, base - h - 2.4); l.to(4.5, base); } l.to(4, base); },
  /** A deep dip, a steep lip and a big drop to fly over. */
  bigair(l) { const base = l.y; l.to(12, Math.min(4.4, base + l.size(2, 3.6))); l.to(10, base - l.size(2.6, 4.8)); const lip = l.y; l.want(8, lip - l.size(2.4, 4)); l.to(6, base + 0.6); l.to(13, base + 1); l.to(8, base); },
  /** A wooden deck to hop up to, with a fish on it. */
  deck(l) { const base = l.y; l.flat(6); const x = l.x; l.to(12, base + 0.3); l.to(12, base); l.deck(x + 1, x + 23, base - 4); l.want(-12, base - 5.8, 2); l.flat(6); },
  /** Two decks, one above the other. */
  tower(l) { const base = l.y; l.flat(6); const x = l.x; l.to(14, base); l.to(14, base); l.deck(x, x + 16, base - 4); l.deck(x + 11, x + 28, base - 8); l.want(-8, base - 9.8, 2); l.want(-20, base - 5.8, 1.5); l.flat(5); },
  /** A stretch of sea to jump. */
  sea(l) {
    const base = Math.min(0.5, l.y), w = l.size(6, 11);
    l.to(12, base + 0.8); l.to(7, base - 1.8); l.to(1.2, base - 2.1);
    const lip = l.x;
    l.to(1.4, 9.5); l.to(w, 9.5); l.to(1.4, base + 0.2);
    l.fish.push([lip + w * 0.5 + 1, base - 5, 2]);
    l.to(2, base); l.flat(8);
  },
  /** Sea urchins to hop over. */
  urchins(l) { const n = 1 + (l.hard > 0.42 ? 1 : 0); l.flat(12); for (let i = 0; i < n; i++) { l.parts.urchins.push([l.x + 4, l.y - 0.3]); l.want(4, l.y - 4.6, i ? 0.6 : 1.2); l.flat(i < n - 1 ? 24 : 15); } },
  /** Ride right round it. */
  loop(l) { const r = l.size(4.6, 5.8); l.flat(27); const g = l.y; l.parts.loops.push([l.x, g - r + 0.04, r]); l.want(0, g - r * 2 + 1.9, 2); l.flat(25); },
  /** A speed strip, a ramp and a long flight. */
  strip(l) { const base = Math.min(0.8, l.y); l.to(8, base); l.flat(6); l.parts.strips.push([l.x, base, 1]); l.flat(7); l.to(7, base - 2.6); l.to(1.4, base - 3.1); const x = l.x; l.to(5, base + 0.2); l.fish.push([x + 13, base - l.size(6.4, 7.4), 2]); l.to(22, base + 0.8); l.to(9, base); },
  /** A jellyfish to bounce on, with a fish far above. */
  jelly(l) { l.flat(12); l.parts.jellies.push([l.x, l.y - 0.5]); l.want(3.5, l.y - l.size(8, 10.5), 2); l.flat(14); },
  /** The sea with a jellyfish floating in the middle. */
  jellysea(l) {
    const base = Math.min(0, l.y), w = l.size(20, 26);
    l.to(11, base); l.flat(7);
    const x = l.x; l.to(1.5, 9.5); l.to(w, 9.5); l.to(1.5, base);
    l.parts.jellies.push([x + 1.5 + w * 0.42, 5.1]);
    l.fish.push([x + 1.5 + w * 0.42 + 4, base - 5.4, 2]);
    l.to(2, base); l.flat(9);
  },
  /** A column of wind up to a high deck. */
  wind(l) { const h = l.size(9, 13), base = l.y; l.flat(10); const x = l.x; l.parts.winds.push([x, base, 6, h + 3]); l.flat(18); l.deck(x + 2.6, x + 17, base - h); l.want(-7, base - h - 1.8, 2); l.flat(5); },
  /** Steps up the side of a mountain. */
  climb(l) { for (let i = 0; i < 3; i++) { l.to(7, l.y - l.size(1.6, 2.9)); l.flat(7); if (i === 1) l.want(-3, l.y - 3.4); } },
  /** A long ride down. */
  slide(l) { const drop = Math.min(l.size(5, 8), 2.6 - l.y); if (drop < 2) { BLOCKS.roll(l); return; } const y = l.y; l.to(16, y + drop * 0.55); l.want(0, l.y - 2.2, 0.7); l.to(14, y + drop); l.to(8, y + drop); },
  /** Small islands in shallow water. */
  isles(l) { const base = Math.min(0, l.y); l.to(8, base); for (let i = 0; i < 2; i++) { l.to(9, 4.6); l.to(4, 4.6); l.to(10, -l.size(2.6, 6)); l.want(0, l.y - 2.8, 1.2); } l.to(12, base); },
};

/** What each world is made of: the first two pieces are its speciality. */
const POOLS: string[][] = [
  ['deck', 'roll', 'bumps', 'deck', 'roll', 'bigair', 'sea', 'tower'],
  ['bigair', 'urchins', 'roll', 'strip', 'bumps', 'deck', 'sea', 'slide'],
  ['loop', 'tower', 'roll', 'strip', 'sea', 'jelly', 'bumps', 'loop'],
  ['wind', 'climb', 'slide', 'bigair', 'wind', 'urchins', 'deck', 'sea'],
  ['jellysea', 'isles', 'jelly', 'sea', 'strip', 'tower', 'urchins', 'roll'],
  ['loop', 'jellysea', 'wind', 'strip', 'urchins', 'tower', 'bigair', 'sea'],
];

/** Picks n fish, the most wanted first, never two close together, then left to right. */
function pickFish(found: Layer['fish'], n: number): Pt[] {
  const kept: Pt[] = [];
  for (const [x, y] of [...found].sort((a, b) => b[2] - a[2] || a[0] - b[0])) if (kept.length < n && kept.every((k) => Math.hypot(k[0] - x, k[1] - y) > 5)) kept.push([x, y]);
  return kept.sort((a, b) => a[0] - b[0]);
}
export function groundAt(ground: readonly Pt[], x: number): number {
  for (let i = 1; i < ground.length; i++) if (ground[i][0] >= x) { const [ax, ay] = ground[i - 1], [bx, by] = ground[i]; return ay + ((by - ay) * (x - ax)) / Math.max(1e-6, bx - ax); }
  return ground[ground.length - 1][1];
}

const LEFT: Pt[] = [[-18, -52], [-14, -32], [-10, -14], [-6.5, -3.2]];
const FISH = 7;

function build(i: number, world: number, name: string, blocks: string[], hard: number, seed: number): Stage {
  const l = new Layer(rng(seed), hard);
  for (const b of blocks) { BLOCKS[b](l); l.settle(); }
  l.to(9, Math.max(-9, l.y - 1.2));
  l.flat(16);
  const gx = l.x - 5, gy = l.y - 1.6;
  const wall: Pt[] = [[l.x + 3.5, l.y - 4.5], [l.x + 7.5, l.y - 20], [l.x + 12, l.y - 48]];
  const ground = curve([...LEFT, ...l.line, ...wall], 9);
  // Fill up with easy fish along the ground, away from the ones already there.
  for (let k = 1; k < 24; k++) {
    const x = 6 + ((gx - 16) * k) / 24, y = groundAt(ground, x);
    if (y < 4 && l.parts.urchins.every(([u]) => Math.abs(u - x) > 5) && l.parts.loops.every(([c]) => Math.abs(c - x) > 9)) l.fish.push([x, y - 2.2 - (k % 2) * 1.2, 0.1 + (k % 3) * 0.01]);
  }
  return { i, world, name, start: [0, -1.5], goal: [gx, gy], minX: -18, maxX: l.x + 12, fish: pickFish(l.fish, FISH), ground, ...l.parts };
}

function pipe(i: number, world: number, name: string, half: number, bowl: number, spine: number, top: number): Stage {
  const ground = curve([[-half, -56], [-half + 8, -38], [-half + 18, -22], [-half + 28, -9.5], [-26, -1.2], [-14, bowl], [0, spine], [14, bowl], [26, -1.2], [half - 28, -9.5], [half - 18, -22], [half - 8, -38], [half, -56]], 12);
  const flat = (a: number, b: number, y: number): Pt[] => curve([[a, y], [(a + b) / 2, y - 0.4], [b, y]], 5);
  const s: Stage = {
    i, world, name, start: [0, spine - 1.6], goal: [0, top - 1.6], minX: -half, maxX: half, ground,
    decks: [flat(-37, -12, -6.4), flat(12, 37, -6.4), flat(-19, -5, -11), flat(5, 19, -11), flat(-9, 9, top)],
    fish: [[-26, -8.2], [26, -8.2], [-half + 25, groundAt(ground, -half + 25) - 2.2], [half - 25, groundAt(ground, half - 25) - 2.2], [-12, -12.8], [12, -12.8], [0, -5.5]],
    loops: [], urchins: [], jellies: [], winds: [], strips: [],
  };
  // Each world's halfpipe has its own extra: urchins, jellyfish, wind, or all of them.
  if (world === 5) s.urchins.push([0, spine - 0.4]), s.start = [-14, bowl - 1.6];
  if (world === 2 || world === 4 || world === 5) s.jellies.push([-20, groundAt(ground, -20) - 0.5], [20, groundAt(ground, 20) - 0.5]);
  if (world === 3 || world === 5) s.winds.push([-half + 27, groundAt(ground, -half + 27), 6, 16], [half - 27, groundAt(ground, half - 27), 6, 16]);
  return s;
}

const plain = { loops: [], urchins: [], jellies: [], winds: [], strips: [] } satisfies Partial<Stage>;
/** The original's first and fourth stages, as it drew them. */
const pier = (i: number, name: string): Stage => ({
  i, world: 0, name, start: [0, -1.5], goal: [208, -8.8], minX: -18, maxX: 226, ...plain,
  fish: [[18, -1.2], [44, -5.8], [68, -7.8], [98, -1], [124, -7.9], [162, -9.2], [190, -8.7]],
  ground: curve([[-18, -52], [-14, -32], [-10, -14], [-6.5, -3.2], [-3.5, 0], [0, 0], [10, 0], [20, 1.5], [32, 2.2], [40, -1.5], [47, -4.6], [55, -2.2], [68, -2.8], [80, -2.5], [90, 1.5], [100, 1.8], [112, -1.8], [124, -5.8], [133, -0.5], [143, -5.4], [154, -4], [162, -4.5], [174, -4], [186, -6.8], [198, -7.2], [211, -7.2], [215, -10.5], [219, -22], [223, -38], [227, -56]], 10),
  decks: [curve([[50, -5.8], [68, -6.4], [84, -5.6]], 6), curve([[145, -7.2], [162, -7.8], [178, -7]], 6)],
});
const lighthouse = (i: number, name: string): Stage => ({
  i, world: 3, name, start: [0, -1.5], goal: [2, -24.8], minX: -18, maxX: 136, ...plain,
  fish: [[20, -1.8], [45, -7.4], [78, -12], [108, -15.8], [78, -18.8], [46, -22.4], [22, -25.2]],
  ground: curve([[-18, -54], [-14, -34], [-10, -16], [-6.5, -3], [-3.5, 0], [0, 0], [18, 0], [32, -1.8], [44, -5.2], [60, -5.8], [74, -9.8], [90, -10.2], [104, -13.8], [120, -14.2], [124, -18.5], [129, -32], [134, -54]], 8),
  decks: [curve([[64, -16.8], [80, -16.8], [94, -15.2]], 6), curve([[32, -20.5], [48, -20.5], [60, -18.8]], 6), curve([[-8, -24.4], [-2, -23.2], [26, -23.2]], 6)],
});

/** Each world's stages in order. '=' is one of the original's own, '*' the halfpipe that ends the world, else the pieces it is made of come from the pool. */
const NAMES: string[][] = [
  ['=Pelican Pier', 'Boardwalk Bounce', 'Seagull Slalom', 'Sandbar Sprint', 'Tidal Wave Rollers', 'Lighthouse Leap', 'Barnacle Bowl', 'Driftwood Double', '*Bay Halfpipe'],
  ['Cactus Canyon', 'Dune Buggy Dip', 'Anchor Drop Valley', 'Red Rock Rhythm', 'Scorpion Spine', 'Mirage Mega Ramp', 'Coyote Cliffs', 'Sandstorm Switchback', '*Canyon Halfpipe'],
  ['Coral Kicker', 'Starlight Spire', 'Kraken Loop', 'Glowing Bay', 'Manta Ray Mounds', 'Sapphire Surf', 'Nautilus Twist', 'Sunken Schooner', '*Reef Halfpipe'],
  ['=Lighthouse Climb', 'Fjord Flyer', 'Snowcap Steps', 'Puffin Promenade', 'Gale Force Gulch', 'Glacier Gap', 'Eagle Eyrie', 'Avalanche Alley', '*Fjord Halfpipe'],
  ['Lagoon Hop', 'Albatross Alley', 'Jellyfish Jive', 'Oasis Overdrive', 'Emerald Isles', 'Rip Current Ridge', 'Monsoon Mega Jump', 'Kelp Forest Climb', 'Typhoon Terrace', '*Atoll Halfpipe'],
  ['Geyser Gorge', 'Ember Alley', 'Caldera Corkscrew', 'Cloud Nine Canyon', 'Lava Leap', 'Northern Lights Loop', 'Obsidian Peak', 'Crater Rim Rush', 'Pelican Peak', '*Grand Pelican Finale'],
];

export const STAGES: Stage[] = NAMES.flatMap((names, world) => {
  const from = NAMES.slice(0, world).reduce((n, w) => n + w.length, 0);
  return names.map((raw, n) => {
    const i = from + n, name = raw.replace(/^[=*]/, '');
    if (raw[0] === '=') return world === 0 ? pier(i, name) : lighthouse(i, name);
    if (raw[0] === '*') return pipe(i, world, name, 66 + world * 2, 1.6 + world * 0.3, -2.2 - world * 0.3, -15.6);
    const r = rng(1000 + i), pool = POOLS[world], count = 4 + Math.round((n / names.length) * 2 + (world > 1 ? 0.6 : 0));
    // Always the world's own piece, then others from its pool, later ones opening up as the world goes on.
    const open = pool.slice(0, Math.min(pool.length, 4 + n)), picked = [pool[n % 2]];
    while (picked.length < count) { const b = open[Math.floor(r() * open.length)]; if (b !== picked[picked.length - 1] && !(b === 'urchins' && picked.includes(b))) picked.push(b); }
    if (world === 0 && n === 1) picked.splice(0, picked.length, 'bumps', 'deck', 'roll', 'deck');
    return build(i, world, name, picked, Math.min(1, 0.06 + world * 0.13 + (n / names.length) * 0.3), 500 + i);
  });
});

/** The Fish Rush: about four kilometres of every piece there is, easy ones first. A new one each time. */
export function rushStage(seed: number, world: number): Stage {
  const l = new Layer(rng(seed), 0), names = Object.keys(BLOCKS);
  const r = rng(seed + 7);
  let last = '';
  for (let k = 0; l.x < 4000; k++) {
    const open = k < 3 ? ['roll', 'bumps'] : k < 8 ? ['roll', 'bumps', 'deck', 'bigair', 'urchins', 'slide', 'jelly'] : names;
    let b = open[Math.floor(r() * open.length)];
    if (b === last) b = 'roll';
    last = b;
    l.hard = Math.min(0.9, k / 40);
    BLOCKS[b](l);
    l.settle();
  }
  const ground = curve([...LEFT, ...l.line, [l.x + 60, l.y], [l.x + 66, l.y - 20], [l.x + 70, l.y - 48]], 8);
  for (let x = 16; x < l.x; x += 13) { const y = groundAt(ground, x); if (y < 4 && l.parts.urchins.every(([u]) => Math.abs(u - x) > 5) && l.parts.loops.every(([c]) => Math.abs(c - x) > 9) && l.fish.every(([f]) => Math.abs(f - x) > 7)) l.fish.push([x, y - 2, 0.1]); }
  return { i: -1, world, name: 'Fish Rush', start: [0, -1.5], goal: [1e6, 0], minX: -18, maxX: l.x + 60, fish: l.fish.map(([x, y]) => [x, y]), ground, ...l.parts };
}
