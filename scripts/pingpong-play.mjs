#!/usr/bin/env node
/**
 * Plays every Hyper Ping Pong opponent with pretend pupils, to check each one can be beaten and none is a pushover for a good
 * player (docs/PINGPONG-PLAN.md "Beatable"). `node scripts/pingpong-play.mjs [games each]`.
 *
 * A pretend pupil moves the bat to where the ball will arrive, off by a wobble, after a short think, no faster than a hand,
 * and swipes as it arrives. Learner: slow and wobbly, hardly swipes. Regular: fine. Star: quick, near the ball, swipes hard. Flicker: big swipes.
 */
import { fileURLToPath } from 'node:url';
import { FOES, rallyFoe } from '../src/games/pingpong/table/js/foes.js';
import { Match } from '../src/games/pingpong/table/js/match.js';

export const PUPILS = {
  learner: { think: 0.26, speed: 1.7, wobble: 0.34, swipe: 1.2, aim: 0.2 },
  regular: { think: 0.19, speed: 2.4, wobble: 0.25, swipe: 2.4, aim: 0.5 },
  star: { think: 0.13, speed: 3.4, wobble: 0.18, swipe: 3.6, aim: 0.8 },
  // The same hands as a Regular, but big quick flicks at every ball (what the smash and banana goals ask for).
  flicker: { think: 0.19, speed: 2.8, wobble: 0.22, swipe: 6, aim: 0.5 },
};

export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function playOne(foe, pupil, seed, mode = 'match') {
  const r = rng(seed);
  const gauss = () => (r() + r() + r() + r() - 2) * 0.866;
  let seen = null, wait = 0, off = [0, 0], swipe = [0, 0];
  const m = new Match({ foe, mode, random: r, on: (t) => { if (t === 'lastChance') setLast = true; } });
  let setLast = false;
  const dt = 1 / 60;
  for (let time = 0; time < 1800 && !m.over(); time += dt) {
    if (setLast) { m.letItEnd(); break; }
    if (m.phase === 'SERVE_YOU') { m.tap(); }
    if (m.strike && m.vel.z > 0) {
      if (seen !== m.strike) {
        seen = m.strike;
        wait = pupil.think * (0.7 + 0.6 * r());
        const quick = 0.75 + 0.5 * Math.min(1.2, (m.vel.length() * m.pace) / 9); // a faster ball is harder to judge
        off = [gauss() * pupil.wobble * quick, gauss() * pupil.wobble * quick];
        const dir = r() < pupil.aim ? -Math.sign(m.foePos.x || 1) : r() < 0.5 ? -1 : 1;
        const how = r(); // some swipes go up, some sideways
        swipe = how < 0.5 ? [dir * 0.4 * pupil.swipe, pupil.swipe] : [dir * pupil.swipe, 0.4 * pupil.swipe];
      }
      wait -= dt;
      if (wait <= 0) {
        // Swing through the ball: wait a little behind it, then swipe so the middle of the swipe meets it.
        const eta = (m.strike.z - m.ball.z) / Math.max(1, m.vel.z) / m.pace;
        const [sx, sy] = swipe;
        const lead = Math.min(eta, 0.11);
        const tx = m.strike.x + off[0] - sx * lead, ty = m.strike.y + off[1] - sy * lead;
        const max = (eta < 0.13 ? Math.hypot(sx, sy) + pupil.speed * 0.4 : pupil.speed) * dt;
        const dx = tx - m.want.x, dy = ty - m.want.y, d = Math.hypot(dx, dy);
        if (d > 0) { m.want.x += dx * Math.min(1, max / d); m.want.y += dy * Math.min(1, max / d); }
      }
    } else { m.want.x += (0 - m.want.x) * dt * 3; m.want.y += (0.98 - m.want.y) * dt * 3; }
    m.advance(dt);
  }
  return m;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const n = Number(process.argv[2] ?? 40);
  for (const foe of FOES) {
    const row = Object.entries(PUPILS).map(([name, p]) => {
      let won = 0, goal = 0, sm = 0, ba = 0, to = 0, time = 0, rally = 0;
      for (let k = 0; k < n; k++) { const m = playOne(foe, p, 1000 * foe.i + k); if (m.you > m.them) won++; if (m.goalMet()) goal++; time += m.time; sm += m.stats.smash; ba += m.stats.banana; to += m.stats.topspin; rally += m.stats.rally; }
      return `${name} ${String(Math.round((won / n) * 100)).padStart(3)}% star2 ${String(Math.round((goal / n) * 100)).padStart(3)}% ${Math.round(time / n)}s r${Math.round(rally / n)} smash ${(sm / n).toFixed(1)} bend ${(ba / n).toFixed(1)} top ${(to / n).toFixed(1)}`;
    });
    console.log(`${String(foe.i + 1).padStart(2)} ${foe.name.padEnd(15)} ${row.join(' | ')}`);
  }
  console.log('Hyper Rally hits', Object.entries(PUPILS).map(([name, p]) => { let h = 0; for (let k = 0; k < n; k++) h += playOne(rallyFoe(), p, k, 'rally').hits; return `${name} ${Math.round(h / n)}`; }).join(' | '));
}
