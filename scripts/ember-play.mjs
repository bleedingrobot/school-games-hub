#!/usr/bin/env node
/**
 * Plays every Ember Rescue mission with three pretend pupils who never use the maths help: `steady` (looks ahead, reacts in
 * a quarter of a second), `new` (slower, wobbly, often doesn't see what is in the way, no upgrades) and `wild` (always on
 * turbo). Fails if steady or new needs more than 6 goes at any mission. Run it after changing missions.js numbers or rules:
 *   node scripts/ember-play.mjs [mission] [storm|shift]
 */
import { MISSIONS, goalMet } from '../src/games/ember/flight/js/config.js';
import { Flight, isTarget } from '../src/games/ember/flight/js/flight.js';
import { riverX, seeded } from '../src/games/ember/flight/js/world.js';

const PUPILS = {
  steady: { think: 0.25, wobble: 0.05, sees: 0.93, turbo: false },
  new: { think: 0.5, wobble: 0.13, sees: 0.6, turbo: false },
  wild: { think: 0.25, wobble: 0.08, sees: 0.85, turbo: true },
};

/** One flight by one pupil: looks every `think` seconds, then holds the stick that way. */
export function fly(f, p, seed, limit = 400) {
  const r = seeded(seed * 31 + 5);
  const input = { bx: 0, by: 0, act: false, fast: false };
  const seen = new Map();
  let look = 0, off = 0, offY = 0;
  const dt = 1 / 30;
  while (!f.over && f.time < limit) {
    look -= dt;
    input.act = false;
    if (look <= 0) {
      look = p.think * (0.7 + r() * 0.6);
      off = off * 0.6 + (r() * 2 - 1) * p.wobble;
      offY = (r() * 2 - 1) * p.wobble * 300;
      const t = f.target();
      let wx = 0, wy = 380;
      const dz = t ? t.z - f.z : 999;
      const j = f.job;
      if (f.needsWater && f.water < 1) { wx = f.land === 3 ? f.x : riverX(f.z + 40); wy = 130; }
      else if (t && t.kind === 'ring') { wx = t.x; wy = t.alt; }
      else if (t && t.kind === 'winch') { wx = t.x; wy = dz < 200 ? 235 : 380; }
      else if (t && t.kind === 'land') { wx = t.x; wy = f.hover && Math.abs(t.x - f.x) < 0.13 ? 20 : dz < 200 ? 260 : 380; }
      else if (t) { wx = t.x; wy = 340; }
      const drum = f.fuel < 45 && f.things.find((o) => o.kind === 'drum' && o.z > f.z + 10 && o.z < f.z + 220);
      if (drum && !f.hover && !(dz < drum.z - f.z)) { wx = drum.x; wy = drum.alt; }
      // What is in the way?
      if (!f.hover) for (const o of f.things) {
        const d = o.z - f.z;
        if (d < 5 || d > 150 || isTarget(o)) continue;
        if (!seen.has(o.id)) seen.set(o.id, r() < p.sees);
        if (!seen.get(o.id)) continue;
        const gap = o.x - f.x;
        const near = o.r ? Math.abs(gap) < o.r + 0.12 : false;
        if (!near) continue;
        if (o.kind === 'arch') { if (f.alt > 330) wy = 470; else { wy = 200; wx = o.x; } }
        else if (o.kind === 'wire') wy = f.alt > o.alt ? o.alt + 90 : o.alt - 90;
        else if (['spire', 'smoke', 'bolt', 'bomb', 'birds'].includes(o.kind)) wx = f.x + (gap > 0 ? -1 : 1) * 0.4;
      }
      input.bx = Math.max(-1, Math.min(1, (wx + off - f.x) * 5));
      input.by = Math.max(-1, Math.min(1, (wy + offY - f.alt) / 55));
      input.fast = p.turbo && f.fuel > 25;
      const go = f.tip().go;
      if (go && r() < 0.8) input.act = true;
    }
    f.step(dt, input);
  }
  return f;
}

export function playMission(id, name, storm = false, tries = 12) {
  const p = PUPILS[name];
  const up = name === 'new' ? {} : { tank: Math.min(3, Math.floor(id / 5)), winch: Math.min(3, Math.floor(id / 5)), bucket: Math.min(2, Math.floor(id / 6)) };
  for (let go = 1; go <= tries; go++) {
    const f = fly(new Flight({ mission: id, up, ease: go - 1, storm, seed: go * 17 + name.length }), p, go * 101 + id);
    if (f.over === 'won') return { go, f };
    if (go === tries) return { go: tries + 1, f };
  }
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const only = Number(process.argv[2]) || 0;
  const storm = process.argv.includes('storm');
  let bad = 0;
  if (process.argv.includes('shift')) {
    for (const name of Object.keys(PUPILS)) {
      const runs = [1, 2, 3, 4, 5, 6].map((s) => fly(new Flight({ mission: 0, seed: s }), PUPILS[name], s, 1800));
      console.log(name.padEnd(7), runs.map((f) => `${f.done} jobs in ${Math.round(f.time)} s (${f.why || 'time'})`).join(', '));
    }
    process.exit(0);
  }
  for (let id = 1; id <= MISSIONS.length; id++) {
    if (only && id !== only) continue;
    const m = MISSIONS[id - 1];
    const line = Object.keys(PUPILS).map((name) => {
      // Four different runs, the worst and the usual.
      const runs = [0, 1, 2, 3].map((k) => { const p = PUPILS[name]; for (let go = 1; go <= 12; go++) { const up = {}; const f = fly(new Flight({ mission: id, up, ease: go - 1, storm, seed: go * 17 + k * 7 }), p, go * 101 + id + k * 13); if (f.over === 'won') return { go, f }; if (go === 12) return { go: 13, f }; } return null; });
      const worst = Math.max(...runs.map((x) => x.go));
      if (worst > 6 && name !== 'wild') bad++;
      const avg = (g) => Math.round(runs.reduce((n, x) => n + g(x.f), 0) / runs.length);
      return `${name} goes ${runs.map((x) => x.go).join('')}  ${avg((f) => f.time)}s c${avg((f) => f.coins)} b${avg((f) => f.bulls)} x${avg((f) => f.topCombo)} hit${avg((f) => f.bumps)} goal${runs.filter((x) => goalMet(m.goal, x.f)).length}`;
    });
    console.log(String(id).padStart(2), m.name.padEnd(20), line.join(' | '));
  }
  
  if (bad) { console.log(`${bad} too hard`); process.exit(1); }
}
