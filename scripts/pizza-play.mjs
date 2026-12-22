#!/usr/bin/env node
/**
 * Drives every Block City Pizza Dash shift with pretend pupils, to check each one can be won, isn't a pushover, and its goal can
 * be met (docs/PIZZA-PLAN.md "Beatable"). `node scripts/pizza-play.mjs [goes each] [losses first]`.
 */
import { fileURLToPath } from 'node:url';
import { Dash } from '../src/games/pizza/city/js/dash.js';
import { SHIFTS, eased, rushShift } from '../src/games/pizza/city/js/shifts.js';
import { PUPILS, driver } from './pizza-driver.mjs';

export function playOne(shift, pupil, seed, mode = 'shift', kart = 'red') {
  let last = false;
  const m = new Dash({ shift: { ...shift, seed: shift.seed + seed * 31 }, mode, kart, on: (t) => { if (t === 'lastChance') last = true; } });
  const dt = 1 / 60, drive = driver(shift, pupil, seed);
  for (let time = 0; time < 900 && !m.over(); time += dt) {
    if (last) { m.letItEnd(); break; }
    m.step(drive(m, dt), dt);
  }
  return m;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const n = Number(process.argv[2] ?? 12), losses = Number(process.argv[3] ?? 0);
  const pad = (v, w = 3) => String(v).padStart(w);
  for (const shift of SHIFTS) {
    const row = Object.entries(PUPILS).map(([name, p]) => {
      const runs = Array.from({ length: n }, (_, i) => playOne(eased(shift, losses), p, i + 1));
      const avg = (f) => runs.reduce((a, m) => a + f(m), 0) / n;
      return `${name} ${pad(Math.round(avg((m) => (m.done ? 100 : 0))))}% goal ${pad(Math.round(avg((m) => (m.goalMet() ? 100 : 0))))}% ${shift.rival ? `${avg((m) => m.delivered).toFixed(1)}-${avg((m) => m.rival.delivered).toFixed(1)}` : `left ${pad(Math.round(avg((m) => m.left)))}`} t${pad(Math.round(avg((m) => m.time)))} c${pad(Math.round(avg((m) => m.coinsGot)))} b${avg((m) => m.bumps).toFixed(1)} d${avg((m) => m.drifts).toFixed(1)} j${pad(Math.round(avg((m) => m.longest)))}`;
    });
    console.log(`${pad(shift.i + 1, 2)} ${shift.name.padEnd(17)} ${row.join(' | ')}`);
  }
  for (let a = 0; a < 5; a++) console.log(`Rush area ${a + 1}`, Object.entries(PUPILS).map(([name, p]) => `${name} ${(Array.from({ length: n }, (_, i) => playOne(rushShift(a), p, i + 1, 'rush').delivered).reduce((x, y) => x + y, 0) / n).toFixed(1)}`).join(' | '));
}
