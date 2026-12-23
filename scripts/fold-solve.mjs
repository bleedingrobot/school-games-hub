#!/usr/bin/env node
/**
 * Finds a way through Fold's rooms with the game's own rules (src/games/fold/paper/js/world.js): walking, jumping
 * and pulling each corner to spots on a grid, trying the ways with the fewest folds first.
 *
 *   node scripts/fold-solve.mjs            every room, writes paper/js/answers.js (the hint's spots and the fewest moves)
 *   node scripts/fold-solve.mjs 7 12       just these rooms, prints only
 *   node scripts/fold-solve.mjs --check    replays the answers already written; fails if one no longer works
 *
 * Every answer is a list of steps a pupil could do, and gets the star as well as the door.
 */
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cpus } from 'node:os';
import { H, W, aim, ground, open, restore, seen as spot, snap, target, tick } from '../src/games/fold/paper/js/world.js';
import { ANSWERS } from '../src/games/fold/paper/js/answers.js';
import { ROOMS } from '../src/games/fold/paper/js/rooms.js';

const OUT = new URL('../src/games/fold/paper/js/answers.js', import.meta.url);
const settle = (w, most = 130) => { w.input.dir = 0; for (let i = 0; i < most && !w.won; i++) { tick(w); if (i > 1 && w.p.vy <= 0 && ground(w)) break; } };

const far = (f) => { const T = target(f); return Math.hypot(T[0] - f.at[0], T[1] - f.at[1]) > 0.1; };
/** One step: ['walk', dir, ticks], ['jump', dir], ['wait', ticks], ['move', handle, x, z]. */
export function step(w, a) {
  if (a[0] === 'walk') { w.input.dir = a[1]; for (let i = 0; i < a[2] && !w.won; i++) tick(w); settle(w); }
  else if (a[0] === 'jump') {
    w.input.jump = 0.14; w.input.dir = a[1];
    for (let i = 0; i < 100 && !w.won; i++) { tick(w); if (i > 4 && w.p.vy <= 0 && ground(w)) break; }
    w.input.dir = 0; settle(w);
  } else if (a[0] === 'wait') { for (let i = 0; i < a[1] && !w.won; i++) tick(w); }
  else {
    const h = w.folds[a[1]];
    aim(w, h, a[2], a[3]);
    for (let i = 0; i < 240 && !w.won && far(h) && !(i > 40 && w.stuck > 0.25); i++) tick(w);
    settle(w);
  }
}
function movesFor(w) {
  const out = [];
  w.folds.forEach((f, i) => {
    const [cx, cy] = f.C, sx = cx ? -1 : 1, sy = cy ? -1 : 1, to = (dx, dy) => { const x = cx + sx * dx, y = cy + sy * dy; if (x >= -10 && x <= W + 10 && y >= 2 && y <= H - 2 || dx + dy === 0 || (dy === 0 && x >= -10 && x <= W + 10) || (dx === 0 && y >= 2 && y <= H - 2)) out.push(['move', i, x, y]); };
    to(0, 0);
    for (let d = 40; d <= 400; d += 24) to(d, 0);
    for (let d = 40; d <= 500; d += 24) to(0, d);
    for (let d = 100; d <= 400; d += 24) to(d, d);
    for (let dx = 80; dx <= 360; dx += 70) for (let dy = 80; dy <= 480; dy += 80) to(dx, dy);
  });
  return out;
}

export function solve(R, wantStar, { most = 90_000, seconds = 50, folds = true } = {}) {
  const w = open(R);
  settle(w, 30);
  const t0 = Date.now(), moves = folds ? movesFor(w) : [], walks = [['walk', -1, 12], ['walk', 1, 12], ['walk', -1, 40], ['walk', 1, 40], ['jump', -1], ['jump', 1], ['jump', 0]];
  if (w.alive) walks.push(['wait', 30], ['wait', 90]);
  const seen = new Map();
  const id = () => [Math.round(w.p.x / 14), Math.round(w.p.y / 12), w.star, w.key, ...w.folds.map((h) => `${Math.round(h.at[0] / 12)},${Math.round(h.at[1] / 12)}`), w.alive ? Math.floor(w.t / 0.75) % 12 : 0].join('|');
    const guess = () => {
    const o = !w.key ? R.key : wantStar && !w.star ? R.star : R.door, g = spot(w, o);
    return (g ? (Math.abs(g.at[0] - w.p.x) + 1.6 * Math.abs(g.at[1] - w.p.y)) / 120 : 2.4) + (w.key ? 0 : 5) + (wantStar && !w.star ? 5 : 0);
  };
  // Buckets by cost: a fold counts for much more than a step.
  const heap = [];
  const push = (n) => { heap.push(n); let i = heap.length - 1; while (i) { const j = (i - 1) >> 1; if (heap[j].f <= heap[i].f) break; [heap[i], heap[j]] = [heap[j], heap[i]]; i = j; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let k = 2 * i + 1; if (k >= heap.length) break; if (k + 1 < heap.length && heap[k + 1].f < heap[k].f) k++; if (heap[i].f <= heap[k].f) break; [heap[i], heap[k]] = [heap[k], heap[i]]; i = k; } } return top; };
  push({ f: guess(), g: 0, s: snap(w), way: null, a: null });
  let tried = 0;
  while (heap.length && tried < most && Date.now() - t0 < seconds * 1000) {
    const n = pop();
    // A step is only tried when its turn comes.
    if (n.a) {
      restore(w, n.s);
      step(w, n.a);
      tried++;
      if (w.falls > n.s.falls) continue;
      const way = { up: n.way, a: n.a };
      if (w.won) { if (wantStar && !w.star) continue; const steps = []; for (let q = way; q; q = q.up) if (q.a) steps.unshift(q.a); return { steps, tried, time: w.t }; }
      const k = id(), old = seen.get(k);
      if (old !== undefined && old <= n.g) continue;
      seen.set(k, n.g);
      const g = guess(), s = snap(w);
      for (const a of walks) push({ f: n.g + 0.35 + g, g: n.g + 0.35, s, way, a });
      // Two folds one after the other are only worth trying when the first one carried the fox, or for the other corner.
      const last = n.a[0] === 'move' ? n.a[1] : -1, rode = last >= 0 && Math.hypot(w.p.x - n.s.p.x, w.p.y - n.s.p.y) > 6;
      for (const a of moves) if (last < 0 || (rode ? a[1] !== last : R.two && a[1] !== last)) push({ f: n.g + 2.2 + g + 0.3, g: n.g + 2.2, s, way, a });
    } else {
      const g = guess();
      for (const a of walks) push({ f: g + 0.35, g: 0.35, s: n.s, way: null, a });
      for (const a of moves) push({ f: g + 2.5, g: 2.2, s: n.s, way: null, a });
    }
  }
  return null;
}

/** Moves of the same handle one after another are one drag. */
export const countMoves = (steps) => steps.filter((a) => a[0] === 'move').length;
export function works(R, steps) {
  const w = open(R);
  settle(w, 30);
  for (const a of steps) step(w, a);
  return w.won && w.star && w.falls === 0;
}

/** The rooms whose written answer no longer works. */
export const check = () => ROOMS.map((R, i) => (ANSWERS[i] && works(R, ANSWERS[i].steps) ? 0 : i + 1)).filter(Boolean);

if (!isMainThread && parentPort && workerData?.solve) {
  parentPort.on('message', (i) => {
    const R = ROOMS[i];
    parentPort.postMessage({ i, lazy: solve(R, false, { folds: false, seconds: 3 }), star: solve(R, true) });
  });
} else if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  if (args[0] === '--check') {
    const bad = check();
    console.log(bad.length ? `Rooms that can no longer be won this way: ${bad.join(', ')}` : `All ${ROOMS.length} rooms can be won, with their stars.`);
    process.exit(bad.length ? 1 : 0);
  }
  const todo = args.length ? args.map((a) => a - 1) : ROOMS.map((_, i) => i), found = {};
  const list = [...todo];
  await Promise.all(Array.from({ length: Math.min(cpus().length, todo.length) }, () => new Promise((done) => {
    const k = new Worker(fileURLToPath(import.meta.url), { workerData: { solve: true } });
    const next = () => { const i = list.shift(); if (i === undefined) { k.terminate(); done(); } else k.postMessage(i); };
    k.on('message', (m) => {
      found[m.i] = m;
      const show = (r) => (r ? `${countMoves(r.steps)} moves, ${r.steps.length} steps, ${r.time.toFixed(0)} s (${r.tried} tries)` : 'NOT FOUND');
      console.log(`${String(m.i + 1).padStart(2)} ${ROOMS[m.i].name.padEnd(18)} ${show(m.star)}${m.lazy ? '  CAN BE WON WITH NO FOLDS' : ''}`);
      next();
    });
    k.on('error', (e) => { console.error(e); process.exit(1); });
    next();
  })));
  if (!args.length) {
    if (todo.some((i) => !found[i].star || found[i].lazy)) { console.log('Not written: some rooms have no answer, or need no fold.'); process.exit(1); }
    const lines = todo.map((i) => `  { par: ${countMoves(found[i].star.steps)}, steps: ${JSON.stringify(found[i].star.steps)} },`);
    writeFileSync(OUT, `// Written by scripts/fold-solve.mjs: a way through each room, star and all. Don't edit by hand.\nexport const ANSWERS = [\n${lines.join('\n')}\n];\n`);
  }
}
