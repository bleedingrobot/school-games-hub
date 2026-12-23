#!/usr/bin/env node
/**
 * Finds a way through Echo Cave's caves with the game's own rules (src/games/echo/cave/js/world.js): walking to squares,
 * squeaking and waiting, trying many ways and keeping the one with the fewest squeaks. Every answer wins the gem and the
 * lost pup as well as the way out, with no Grump hug, and works with the map upright, on its side and both ways round.
 *
 *   node scripts/echo-solve.mjs            every cave, writes cave/js/answers.js (the fewest squeaks, for the third star)
 *   node scripts/echo-solve.mjs 7 12       just these caves, prints only
 *   node scripts/echo-solve.mjs --check    replays the answers already written; fails if one no longer works
 */
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cpus } from 'node:os';
import { C, isOpen, mid, mirrored, open, route, squeak, tick, turned } from '../src/games/echo/cave/js/world.js';
import { ANSWERS } from '../src/games/echo/cave/js/answers.js';
import { CAVES } from '../src/games/echo/cave/js/caves.js';

const OUT = new URL('../src/games/echo/cave/js/answers.js', import.meta.url);

/** One step: ['go', col, row], ['squeak', power], ['wait', seconds]. False once a Grump hugs. */
export function step(w, a, place = (c, r) => [c, r]) {
  const run = (n, stop) => { for (let i = 0; i < n && !w.won && !w.hugs; i++) { if (stop?.()) break; tick(w); w.events.length = 0; } w.input.x = w.input.y = 0; return !w.hugs; };
  if (a[0] === 'wait') return run(a[1] * 60);
  if (a[0] === 'squeak') { squeak(w, a[1]); return run(1); }
  const [tx, ty] = mid(...place(a[1], a[2])), p = w.pip;
  return run(1500, () => {
    if (Math.hypot(tx - p.x, ty - p.y) < 4) return true;
    const q = route(w, p.x, p.y, tx, ty, false, avoid(w))[0] ?? route(w, p.x, p.y, tx, ty)[0] ?? [tx, ty], cx = Math.floor(p.x / C) * C + C / 2, cy = Math.floor(p.y / C) * C + C / 2;
    let dx = q[0] - p.x, dy = q[1] - p.y;
    // Into the middle of the square before turning a corner.
    if (Math.abs(q[0] - cx) < 1 && Math.abs(q[1] - cy) > 1 && Math.abs(dx) > 6) dy = 0;
    else if (Math.abs(q[1] - cy) < 1 && Math.abs(q[0] - cx) > 1 && Math.abs(dy) > 6) dx = 0;
    const m = Math.hypot(dx, dy) || 1;
    w.input.x = dx / m; w.input.y = dy / m;
    return false;
  });
}
const cellOf = (w, x, y) => Math.floor(y / C) * w.cols + Math.floor(x / C);
/** Puddles, and squares with a Grump in them. */
function avoid(w) {
  const out = new Set();
  for (const o of w.things) if (o.k === '~' || ('GHZ'.includes(o.k) && o.st !== 'doze')) out.add(cellOf(w, o.x, o.y));
  return out;
}
const hash = (n) => { let s = n >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

function attempt(R, seed, most) {
  const w = open(R), rand = hash(seed), steps = [], act = (...a) => { steps.push(a); return step(w, a); };
  const spots = [];
  for (let r = 0; r < w.rows; r++) for (let c = 0; c < w.cols; c++) if (isOpen(w, c, r)) spots.push([c, r]);
  const bold = 0.3 + rand() * 0.6;
  for (let n = 0; n < 40 && w.t < 110; n++) {
    if (w.squeaks > most) return null;
    const pup = w.things.find((o) => o.k === 'p'), left = [];
    if (!w.gem) left.push(w.things.find((o) => o.k === '*'));
    if (pup && pup.st === 'sleep') left.push(pup);
    const quiet = w.things.filter((o) => o.k === 'C' && !(o.t > 0) && !o.done);
    if (!left.length || rand() < 0.4) left.push(...quiet);
    const ways = left.length ? left : [w.things.find((o) => o.k === 'E')];
    const goal = ways[Math.floor(rand() * ways.length)], shut = avoid(w), way = route(w, w.pip.x, w.pip.y, goal.x, goal.y, false, shut);
    const near = Math.hypot(goal.x - w.pip.x, goal.y - w.pip.y);
    if ('pC'.includes(goal.k) && near < 60 + rand() * 260 && rand() < 0.7) { if (!act('squeak', near < 130 ? 0 : [0.3, 0.6, 1][Math.floor(rand() * 3)]) || !act('wait', 0.3 + Math.floor(rand() * 4) * 0.3)) return null; continue; }
    if (way.there && rand() < bold) {
      if (!act('go', Math.floor(goal.x / C), Math.floor(goal.y / C))) return null;
      if (w.won) return w.gem && (!pup || w.home) ? { steps, squeaks: w.squeaks, time: w.t } : null;
    } else if (rand() < 0.45) { if (!act('squeak', [0, 0.35, 0.7, 1][Math.floor(rand() * 4)])) return null; }
    else if (rand() < 0.35) { if (!act('wait', 0.5 + Math.floor(rand() * 8) * 0.5)) return null; }
    else {
      const s = way.length && rand() < 0.5 ? [Math.floor(way[Math.floor(rand() * way.length)][0] / C), 0, 1] : null, p = s ? way[Math.floor(rand() * way.length)] : null;
      const [c, r] = p ? [Math.floor(p[0] / C), Math.floor(p[1] / C)] : spots[Math.floor(rand() * spots.length)];
      if (route(w, w.pip.x, w.pip.y, ...mid(c, r), false, shut).there && !act('go', c, r)) return null;
    }
  }
  return null;
}
/** The best of many tries: fewest squeaks, then quickest. */
export function solve(R, seconds = 20) {
  let best = null, tries = 0, won = 0;
  const end = Date.now() + seconds * 1000;
  while (Date.now() < end && !(best && (best.squeaks <= best.least || won > 60))) {
    const got = attempt(R, ++tries * 7919, best ? best.squeaks : 14);
    if (!got || !works(R, got.steps)) continue;
    won++;
    const least = R.map.some((l) => /[Cp]/.test(l)) ? 1 : 0;
    if (!best || got.squeaks < best.squeaks || (got.squeaks === best.squeaks && got.time < best.time)) best = { ...got, least };
  }
  return best && { ...best, tries, won };
}
export function works(R, steps) {
  const rows = R.map.length - 1, cols = R.map[0].length - 1;
  // As drawn, on its side (wide screens), and both ways round (Moon Run).
  return [[R, (c, r) => [c, r]], [turned(R), (c, r) => [r, c]], [mirrored(R), (c, r) => [cols - c, r]], [mirrored(R, true), (c, r) => [c, rows - r]]].every(([map, place]) => {
    const w = open(map);
    for (const a of steps) if (!step(w, a, place)) return false;
    return w.won && w.gem && (w.home || !w.things.some((o) => o.k === 'p'));
  });
}
/** What is wrong with a map: a crooked line, a hole in the edge, or something Pip can't walk to. */
export function faults(R) {
  const out = [], cols = R.map[0].length, all = R.map.join('');
  if (R.map.some((l) => l.length !== cols)) return ['its lines are not the same length'];
  if (/[^#.SE*pGHB~WdCDPnm1-8]/.test(all)) out.push('a letter it does not know');
  for (const k of 'SE*') if (all.split(k).length !== 2) out.push(`not one ${k}`);
  if (/[^#]/.test(R.map[0] + R.map.at(-1) + R.map.map((l) => l[0] + l.at(-1)).join(''))) out.push('a hole in the edge');
  if (out.length) return out;
  const w = open(R);
  for (const o of w.things) if (o.k === 'D') w.grid[Math.floor(o.y / C)][Math.floor(o.x / C)] = 0;
  for (const o of w.things) if (!route(w, ...w.start, o.x, o.y).there) out.push(`Pip can't walk to ${o.k}`);
  return out;
}
/** The caves with a broken map, or whose written answer no longer works. */
export const check = () => CAVES.map((R, i) => (!faults(R).length && ANSWERS[i] && works(R, ANSWERS[i].steps) ? 0 : i + 1)).filter(Boolean);

if (!isMainThread && parentPort && workerData?.solve) {
  parentPort.on('message', (i) => { const bad = faults(CAVES[i]); parentPort.postMessage({ i, bad, got: bad.length ? null : solve(CAVES[i]) }); });
} else if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  if (args[0] === '--check') {
    const bad = check();
    console.log(bad.length ? `Caves that can no longer be won this way: ${bad.join(', ')}` : `All ${CAVES.length} caves can be won, with their gems and pups.`);
    process.exit(bad.length ? 1 : 0);
  }
  const todo = args.length ? args.map((a) => a - 1) : CAVES.map((_, i) => i), found = {}, list = [...todo];
  await Promise.all(Array.from({ length: Math.min(cpus().length, todo.length) }, () => new Promise((done) => {
    const k = new Worker(fileURLToPath(import.meta.url), { workerData: { solve: true } });
    const next = () => { const i = list.shift(); if (i === undefined) { k.terminate(); done(); } else k.postMessage(i); };
    k.on('message', (m) => {
      found[m.i] = m.got;
      const g = m.got;
      console.log(`${String(m.i + 1).padStart(2)} ${CAVES[m.i].name.padEnd(24)} ${m.bad.length ? m.bad.join('; ') : g ? `${g.squeaks} squeaks, ${g.time.toFixed(0)} s, ${g.steps.length} steps (${g.won} of ${g.tries} tries)` : 'NOT FOUND'}`);
      next();
    });
    k.on('error', (e) => { console.error(e); process.exit(1); });
    next();
  })));
  if (!args.length) {
    if (todo.some((i) => !found[i])) { console.log('Not written: some caves have no answer.'); process.exit(1); }
    const lines = todo.map((i) => `  { least: ${found[i].squeaks}, time: ${Math.round(found[i].time)}, steps: ${JSON.stringify(found[i].steps)} },`);
    writeFileSync(OUT, `// Written by scripts/echo-solve.mjs: a way through each cave, gem, pup and all. Don't edit by hand.\nexport const ANSWERS = [\n${lines.join('\n')}\n];\n`);
  }
}
