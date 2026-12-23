// Physics constants shared by the player and the level builder, so every gap
// the generator makes is guaranteed to be jumpable.
export const PHYSICS = {
  gravity: 32,
  fallGravityScale: 1.6, // falling is snappier than rising, so jumps don't overshoot
  jumpVelocity: 12.5, // max jump height ~2.4 units
  superJumpVelocity: 16,
  runSpeed: 6.2,
  boostSpeed: 9.5,
};

export const THEMES = {
  meadow: {
    skyTop: '#6ec6ff', skyBottom: '#fff4c4', fog: 0xcfeaff,
    top: 0x7ed957, side: 0xc98b5a, under: 0xa8704a, edge: 0x5fbf45,
    deco: 'meadow', obstacle: 0x9b6bff, light: 0xffffff, ambient: 0xbfe6ff,
  },
  clouds: {
    skyTop: '#8fd3ff', skyBottom: '#ffe0f0', fog: 0xe8f4ff,
    top: 0xffffff, side: 0xdbeaff, under: 0xc3d9ff, edge: 0xf3f8ff,
    deco: 'clouds', obstacle: 0xff7eb3, light: 0xffffff, ambient: 0xffe8f5,
  },
  crystal: {
    skyTop: '#7b6cf6', skyBottom: '#fdd5f4', fog: 0xd9c9ff,
    top: 0x6ee6d2, side: 0x7c5cc4, under: 0x5e43a3, edge: 0x4fd1bd,
    deco: 'crystal', obstacle: 0xffa94d, light: 0xfff1ff, ambient: 0xcbb8ff,
  },
  candy: {
    skyTop: '#ff9fd0', skyBottom: '#fff6b5', fog: 0xffe3f1,
    top: 0xffa6d5, side: 0x8b5a3c, under: 0x6f4630, edge: 0xffffff,
    deco: 'candy', obstacle: 0x4dd0e1, light: 0xffffff, ambient: 0xffe0ef,
  },
  castle: {
    skyTop: '#22306e', skyBottom: '#9b72cf', fog: 0x584a9e,
    top: 0xffd56b, side: 0x6c5aa8, under: 0x4f3f86, edge: 0xffe9a8,
    deco: 'castle', obstacle: 0x7bed9f, light: 0xfff4d6, ambient: 0x8a7fd6,
  },
  // Games Hub: five more worlds (6-10), using the same decorations in new colours.
  bush: {
    skyTop: '#8fd6c4', skyBottom: '#f4fbe0', fog: 0xd8f0e2,
    top: 0x4caf50, side: 0x7a5236, under: 0x5d3d27, edge: 0x2e8b3e,
    deco: 'meadow', obstacle: 0xff8a5c, light: 0xffffff, ambient: 0xc8f0d8,
  },
  snow: {
    skyTop: '#9fd8ff', skyBottom: '#ffffff', fog: 0xeef7ff,
    top: 0xf6fbff, side: 0x9cc7e8, under: 0x7aa9d1, edge: 0xffffff,
    deco: 'clouds', obstacle: 0x6c8cff, light: 0xffffff, ambient: 0xdff1ff,
  },
  reef: {
    skyTop: '#3ec6e0', skyBottom: '#e0fbff', fog: 0xbfeef6,
    top: 0xf7e3a1, side: 0xff8a80, under: 0xe0675e, edge: 0xfff1c2,
    deco: 'crystal', obstacle: 0xff6fb5, light: 0xf4ffff, ambient: 0xb8f2ff,
  },
  volcano: {
    skyTop: '#ff8a5c', skyBottom: '#ffe2a8', fog: 0xffd3b0,
    top: 0x6d6875, side: 0x3d3540, under: 0x2b2430, edge: 0xff9f43,
    deco: 'candy', obstacle: 0x7bed9f, light: 0xfff1e0, ambient: 0xffc9a8,
  },
  moon: {
    skyTop: '#0b1640', skyBottom: '#4b3a8c', fog: 0x2f2a66,
    top: 0xd8dcef, side: 0x8f94b8, under: 0x6b7096, edge: 0xffffff,
    deco: 'castle', obstacle: 0xffd93d, light: 0xf2f0ff, ambient: 0x8a8fd6,
  },
  // Games Hub: worlds 11-20. The same five decorations; `leaves`, `flowers`, `hill`, `starry` and `rainbow` recolour or
  // add to them (src/game/World.js).
  beach: {
    skyTop: '#29b6f6', skyBottom: '#fff1c9', fog: 0xcdeffc,
    top: 0xffe29a, side: 0xd9a066, under: 0xb47d4c, edge: 0xfff3c4,
    deco: 'meadow', obstacle: 0x26a69a, light: 0xffffff, ambient: 0xd6f4ff,
    leaves: [0xd32f2f, 0xff5252], flowers: [0xffffff, 0xff8a65, 0x4dd0e1], hill: 0x4fc3f7,
  },
  jellybean: {
    skyTop: '#a5e887', skyBottom: '#fdffd9', fog: 0xe6f9d5,
    top: 0xff7043, side: 0x7e57c2, under: 0x5e35b1, edge: 0xffd54f,
    deco: 'candy', obstacle: 0x29b6f6, light: 0xffffff, ambient: 0xe4ffd6, hill: 0xaed581,
  },
  glowworm: {
    skyTop: '#04141f', skyBottom: '#0f4a52', fog: 0x0f3a44,
    top: 0x4db6ac, side: 0x37474f, under: 0x263238, edge: 0xb2ff59,
    deco: 'crystal', obstacle: 0xff8a65, light: 0xe0fff8, ambient: 0x6fb8b0, hill: 0x1c4b4f, starry: true,
  },
  bubble: {
    skyTop: '#b39ddb', skyBottom: '#e0f7fa', fog: 0xe6e0f8,
    top: 0xb2f5ea, side: 0xce93d8, under: 0xab6fc0, edge: 0xffffff,
    deco: 'clouds', obstacle: 0x7e57c2, light: 0xffffff, ambient: 0xf0e6ff,
  },
  dragon: {
    skyTop: '#7f1d3a', skyBottom: '#ffb36b', fog: 0xb8606a,
    top: 0x81c784, side: 0x8d4a43, under: 0x6b332f, edge: 0xc5e1a5,
    deco: 'castle', obstacle: 0xffca28, light: 0xfff0dc, ambient: 0xe09a90,
  },
  pumpkin: {
    skyTop: '#ffb74d', skyBottom: '#fff3d6', fog: 0xffe6c2,
    top: 0x9ccc65, side: 0xa1662f, under: 0x7f4d22, edge: 0xff8f00,
    deco: 'meadow', obstacle: 0xff7f11, light: 0xfff6e6, ambient: 0xffe2b8,
    leaves: [0xef8e19, 0xffc233], flowers: [0xff7f11, 0xffd93d, 0x8e44ad], hill: 0xe6a756,
  },
  geyser: {
    skyTop: '#4db6ac', skyBottom: '#f1f8e9', fog: 0xd7eee6,
    top: 0xe6d3a3, side: 0x90a4ae, under: 0x6d838e, edge: 0x80deea,
    deco: 'clouds', obstacle: 0xef6c57, light: 0xffffff, ambient: 0xd5f5ee,
  },
  icecream: {
    skyTop: '#80deea', skyBottom: '#fce4ec', fog: 0xe9eefa,
    top: 0xfff0f6, side: 0xf4b183, under: 0xd99560, edge: 0xf48fb1,
    deco: 'candy', obstacle: 0x8d6e63, light: 0xffffff, ambient: 0xffeaf3, hill: 0xb2ebf2,
  },
  aurora: {
    skyTop: '#0a0f33', skyBottom: '#1f7a6b', fog: 0x1d3f5c,
    top: 0xe3f2fd, side: 0x5c6bc0, under: 0x3f4d9a, edge: 0x69f0ae,
    deco: 'crystal', obstacle: 0xff80ab, light: 0xeafffa, ambient: 0x7fb8c8, hill: 0x2a5d7c, starry: true,
  },
  kingdom: {
    skyTop: '#5c6bf0', skyBottom: '#ffd1ec', fog: 0xc9bdf5,
    top: 0xfff176, side: 0xec407a, under: 0xc2185b, edge: 0xffffff,
    deco: 'castle', obstacle: 0x00bcd4, light: 0xffffff, ambient: 0xe6d6ff, rainbow: true,
  },
};

// Small deterministic random generator so each level is the same every time.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const LEVEL_SPECS = [
  { id: 1, name: 'Rainbow Meadow', theme: 'meadow', seed: 11, count: 11, gap: [1.2, 2.2], dy: 0.7, width: [4, 7], moving: 0, obstacles: 2, powerups: ['superJump'] },
  { id: 2, name: 'Cloud Valley', theme: 'clouds', seed: 23, count: 13, gap: [1.4, 2.6], dy: 1.0, width: [3.6, 6.5], moving: 0.2, obstacles: 3, powerups: ['speed', 'superJump'] },
  { id: 3, name: 'Crystal Forest', theme: 'crystal', seed: 37, count: 15, gap: [1.6, 2.8], dy: 1.2, width: [3.4, 6], moving: 0.25, obstacles: 4, powerups: ['shield', 'magnet'] },
  { id: 4, name: 'Candy Island', theme: 'candy', seed: 51, count: 17, gap: [1.7, 3.0], dy: 1.3, width: [3.2, 5.8], moving: 0.3, obstacles: 6, powerups: ['magnet', 'speed', 'shield'] },
  { id: 5, name: 'Star Castle', theme: 'castle', seed: 77, count: 19, gap: [1.8, 3.1], dy: 1.4, width: [3, 5.6], moving: 0.35, obstacles: 7, powerups: ['shield', 'superJump', 'magnet'] },
  // Games Hub: worlds 6-10, a little longer each time (gaps and climbs stay inside MAX_GAP and MAX_RISE).
  { id: 6, name: 'Kiwi Bush', theme: 'bush', seed: 91, count: 20, gap: [1.6, 3.0], dy: 1.3, width: [3.2, 5.8], moving: 0.3, obstacles: 7, powerups: ['speed', 'magnet', 'superJump'] },
  { id: 7, name: 'Snowy Peaks', theme: 'snow', seed: 103, count: 21, gap: [1.8, 3.1], dy: 1.4, width: [3, 5.6], moving: 0.35, obstacles: 8, powerups: ['shield', 'speed', 'magnet'] },
  { id: 8, name: 'Coral Reef', theme: 'reef', seed: 117, count: 22, gap: [1.8, 3.1], dy: 1.4, width: [3, 5.4], moving: 0.38, obstacles: 8, powerups: ['magnet', 'superJump', 'shield'] },
  { id: 9, name: 'Toffee Canyon', theme: 'volcano', seed: 131, count: 23, gap: [1.9, 3.1], dy: 1.5, width: [3, 5.2], moving: 0.4, obstacles: 9, powerups: ['shield', 'speed', 'superJump', 'magnet'] },
  { id: 10, name: 'Moon Palace', theme: 'moon', seed: 149, count: 24, gap: [1.9, 3.1], dy: 1.5, width: [3, 5.2], moving: 0.42, obstacles: 9, powerups: ['superJump', 'shield', 'magnet', 'speed'], puff: true },
  // Games Hub: worlds 11-20, a little longer each time, each with its own mix. `lifts`: moving islands only go up and
  // down ('y') or only side to side ('x'); `flags`: checkpoints (two before world 11).
  // 11: a breather after the palace: wide sandy islands, hardly anything moves.
  { id: 11, name: 'Jandal Beach', theme: 'beach', seed: 163, count: 25, gap: [1.6, 2.8], dy: 0.8, width: [4, 6.5], moving: 0.15, obstacles: 7, powerups: ['speed', 'magnet', 'speed'], flags: 3 },
  // 12: lots of jelly blobs to bounce on.
  { id: 12, name: 'Jellybean Hills', theme: 'jellybean', seed: 179, count: 26, gap: [1.6, 2.8], dy: 1.2, width: [4.2, 6], moving: 0.15, obstacles: 14, powerups: ['superJump', 'shield', 'superJump'], flags: 3 },
  // 13: glowing lifts in the dark.
  { id: 13, name: 'Glow-worm Cave', theme: 'glowworm', seed: 191, count: 27, gap: [1.7, 3.0], dy: 1.3, width: [3.2, 5.6], moving: 0.55, lifts: 'y', obstacles: 8, powerups: ['magnet', 'shield', 'magnet'], flags: 3, puff: true },
  // 14: sliding islands.
  { id: 14, name: 'Bubble Sky', theme: 'bubble', seed: 211, count: 28, gap: [1.7, 2.9], dy: 1.0, width: [3.4, 5.6], moving: 0.55, lifts: 'x', obstacles: 7, powerups: ['shield', 'superJump', 'speed'], flags: 3, puff: true },
  // 15: the big climbs.
  { id: 15, name: 'Dragon Towers', theme: 'dragon', seed: 223, count: 29, gap: [1.7, 2.9], dy: 1.6, width: [3.2, 5.4], moving: 0.3, obstacles: 10, powerups: ['superJump', 'shield', 'superJump', 'magnet'], flags: 3 },
  // 16: blobs in the pumpkin patch, and boots to run through them.
  { id: 16, name: 'Pumpkin Patch', theme: 'pumpkin', seed: 239, count: 30, gap: [1.8, 3.0], dy: 1.2, width: [3.6, 6], moving: 0.25, obstacles: 14, powerups: ['speed', 'shield', 'speed', 'magnet'], flags: 3 },
  // 17: geysers push the islands up and down.
  { id: 17, name: 'Geyser Gardens', theme: 'geyser', seed: 251, count: 31, gap: [1.9, 3.0], dy: 1.5, width: [3, 5.2], moving: 0.6, lifts: 'y', obstacles: 9, powerups: ['superJump', 'magnet', 'shield', 'superJump'], flags: 3, puff: true },
  // 18: long slippery-looking jumps between small scoops.
  { id: 18, name: 'Ice Cream Mountain', theme: 'icecream', seed: 263, count: 32, gap: [2.1, 3.0], dy: 1.6, width: [3, 4.8], moving: 0.3, obstacles: 8, powerups: ['speed', 'superJump', 'shield', 'magnet'], flags: 3 },
  // 19: a night run with everything moving both ways.
  { id: 19, name: 'Aurora Night', theme: 'aurora', seed: 277, count: 33, gap: [2.0, 3.0], dy: 1.5, width: [3, 5], moving: 0.5, obstacles: 10, powerups: ['magnet', 'shield', 'speed', 'superJump'], flags: 3, puff: true },
  // 20: the longest of all, with a bit of everything.
  { id: 20, name: 'Rainbow Kingdom', theme: 'kingdom', seed: 293, count: 36, gap: [2.0, 3.0], dy: 1.6, width: [3.4, 5.8], moving: 0.45, obstacles: 14, powerups: ['superJump', 'speed', 'shield', 'magnet', 'shield', 'superJump'], flags: 3 },
];

const MAX_RISE = 1.6; // comfortably below the 2.4 jump height
const MAX_GAP = 3.0; // comfortably below the ~4.3 jump distance

function buildLevel(spec) {
  const r = rng(spec.seed);
  const rand = (a, b) => a + (b - a) * r();
  const platforms = [{ x: 0, y: 0, w: 9, kind: 'start' }];
  const flags = spec.flags || 2;
  const cpIndexes = new Set(Array.from({ length: flags }, (_, k) => Math.round(((k + 1) * spec.count) / (flags + 1))));

  for (let i = 1; i <= spec.count; i++) {
    const prev = platforms[i - 1];
    const isLast = i === spec.count;
    const isCheckpoint = cpIndexes.has(i);
    let w = isLast ? 10 : isCheckpoint ? 6.5 : rand(spec.width[0], spec.width[1]);
    let gap = Math.min(MAX_GAP, rand(spec.gap[0], spec.gap[1]));
    let y = prev.y + rand(-spec.dy, spec.dy);
    y = Math.max(-1.2, Math.min(3.2, y));
    if (y - prev.y > MAX_RISE) y = prev.y + MAX_RISE;
    if (y - prev.y > 0.8) gap = Math.min(gap, 2.4); // steeper climbs get shorter gaps
    // After a moving platform, assume the player jumps from its worst position.
    if (prev.move?.axis === 'x') gap = Math.min(gap, 1.8);
    if (prev.move?.axis === 'y' && y - (prev.y - prev.move.range) > MAX_RISE) y = prev.y - prev.move.range + MAX_RISE;
    if (prev.move && y > prev.y + 0.8) gap = Math.min(gap, 1.6);
    const p = { x: prev.x + prev.w / 2 + gap + w / 2, y, w, kind: isLast ? 'goal' : isCheckpoint ? 'checkpoint' : 'normal' };
    if (!isLast && !isCheckpoint && i > 1 && !prev.move && r() < spec.moving) {
      // Vertical lifts keep every position reachable; side-to-side ones get a smaller gap.
      if (spec.lifts ? spec.lifts === 'y' : spec.id < 3 || r() < 0.5) {
        p.move = { axis: 'y', range: 0.6, speed: rand(0.8, 1.3) };
        p.y = Math.min(p.y, prev.y + MAX_RISE - 0.6);
      } else {
        p.move = { axis: 'x', range: 1.0, speed: rand(0.7, 1.1) };
        p.w = w = Math.max(w, 4);
        p.x = prev.x + prev.w / 2 + Math.min(gap, 1.2) + 1.0 + w / 2;
        p.y = Math.min(p.y, prev.y + 0.5);
      }
    }
    platforms.push(p);
  }

  const stars = [];
  const coins = [];
  const gems = [];
  const obstacles = [];
  const powerups = [];
  const checkpoints = [];

  platforms.forEach((p, i) => {
    if (p.kind === 'checkpoint') checkpoints.push({ x: p.x - p.w / 2 + 1.2, y: p.y });
    if (i === 0) {
      coins.push([p.x + 1.5, p.y + 1], [p.x + 2.6, p.y + 1], [p.x + 3.7, p.y + 1]);
      return;
    }
    const prev = platforms[i - 1];
    // A small arc of stars over each gap shows children where to jump.
    const x0 = prev.x + prev.w / 2;
    const x1 = p.x - p.w / 2;
    const mid = (x0 + x1) / 2;
    const top = Math.max(prev.y, p.y) + 1.6;
    if (!p.move) stars.push([mid, top]);
    if (p.kind === 'goal') return;
    // A star on the platform itself, and coins on wider ones.
    stars.push([p.x + (r() - 0.5) * (p.w - 2), p.y + 1.0]);
    if (p.w > 4.5 && !p.move) {
      for (let c = -1; c <= 1; c++) coins.push([p.x + c * 1.0, p.y + 1.0 + (c === 0 ? 0.35 : 0)]);
    }
    if (i % 4 === 2) gems.push([p.x, p.y + 2.1]);
  });

  // Obstacles patrol wide, still platforms (never the start, a checkpoint or the goal).
  const candidates = platforms
    .map((p, i) => ({ p, i }))
    .filter(({ p, i }) => i > 1 && p.kind === 'normal' && !p.move && p.w >= 4.2);
  const step = Math.max(1, Math.floor(candidates.length / Math.max(1, spec.obstacles)));
  for (let k = 0, n = 0; k < candidates.length && n < spec.obstacles; k += step, n++) {
    const { p } = candidates[k];
    obstacles.push({ x: p.x, y: p.y, range: p.w / 2 - 0.9, speed: Math.min(2.8, 1 + spec.id * 0.18), type: spec.id === 5 || spec.puff ? 'puff' : 'blob' });
  }

  // Power-ups float above evenly spaced platforms.
  spec.powerups.forEach((type, k) => {
    const idx = Math.max(2, Math.round(((k + 1) * spec.count) / (spec.powerups.length + 1)) - 1);
    const p = platforms[idx];
    powerups.push({ type, x: p.x + (p.move ? 0 : -0.8), y: p.y + 1.3 });
  });

  const goal = platforms[platforms.length - 1];
  return {
    ...spec,
    platforms,
    stars,
    coins,
    gems,
    obstacles,
    powerups,
    checkpoints,
    goal: { x: goal.x + 1.5, y: goal.y },
    end: goal.x + goal.w / 2,
  };
}

export const LEVELS = LEVEL_SPECS.map(buildLevel);
