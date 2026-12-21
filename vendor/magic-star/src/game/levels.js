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
  { id: 9, name: 'Volcano Valley', theme: 'volcano', seed: 131, count: 23, gap: [1.9, 3.1], dy: 1.5, width: [3, 5.2], moving: 0.4, obstacles: 9, powerups: ['shield', 'speed', 'superJump', 'magnet'] },
  { id: 10, name: 'Moon Palace', theme: 'moon', seed: 149, count: 24, gap: [1.9, 3.1], dy: 1.5, width: [3, 5.2], moving: 0.42, obstacles: 9, powerups: ['superJump', 'shield', 'magnet', 'speed'], puff: true },
];

const MAX_RISE = 1.6; // comfortably below the 2.4 jump height
const MAX_GAP = 3.0; // comfortably below the ~4.3 jump distance

function buildLevel(spec) {
  const r = rng(spec.seed);
  const rand = (a, b) => a + (b - a) * r();
  const platforms = [{ x: 0, y: 0, w: 9, kind: 'start' }];
  const cpIndexes = new Set([Math.round(spec.count / 3), Math.round((2 * spec.count) / 3)]);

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
      if (spec.id < 3 || r() < 0.5) {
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
    obstacles.push({ x: p.x, y: p.y, range: p.w / 2 - 0.9, speed: 1 + spec.id * 0.18, type: spec.id === 5 || spec.puff ? 'puff' : 'blob' });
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
