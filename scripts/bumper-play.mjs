/**
 * Pretend pupils play every battle of Bumper Car Battle with the game's own rules, and it says which are too hard or too easy.
 *   node scripts/bumper-play.mjs [tries=20] [new|steady] [from-to]
 * "new" drives slowly and aims badly; "steady" is an ordinary player. Both buy one garage step every second battle.
 * It fails if a battle can't be won within a few goes with the game's own help (weaker rivals after each loss).
 */
import { pathToFileURL } from 'node:url';
import { Battle } from '../public/bumper/js/engine.js';
import { botInput, newAI } from '../public/bumper/js/bots.js';
import { BATTLES, UPGRADES, upgradeMod } from '../public/bumper/js/data.js';
import { wrap } from '../public/bumper/js/sim.js';

export function dice(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const PUPILS = { new: 0.12, steady: 0.55 };

/** What a pretend pupil does now: the rivals' own thinking, plus getting out of a boss's way. */
function drive(B, me, skill) {
  const b = B.boss;
  if (!b || b.out) return botInput(me, B, 1 / 60);
  const dx = me.x - b.x, dy = me.y - b.y, d = Math.hypot(dx, dy), R = B.R;
  me.lag = b.st === me.saw ? 0 : (me.lag || 0) + 1 / 60;
  if (me.lag > 0.5 - skill * 0.4) { me.saw = b.st; me.lag = 0; }
  if (me.saw === 'dizzy') { me.ai.tgt = b; me.ai.tgtT = 1; return botInput(me, B, 1 / 60); }
  const toMid = Math.atan2(-me.y, -me.x), side = Math.atan2(dy, dx) + (wrap(toMid - Math.atan2(dy, dx)) > 0 ? 1.3 : -1.3);
  const rock = B.rocks.find((k) => Math.hypot(k.x - me.x, k.y - me.y) < k.r + 1);
  if (rock) return { aim: Math.hypot(me.x, me.y) > R - 3 ? toMid : Math.atan2(me.y - rock.y, me.x - rock.x), thr: 1, boost: false };
  if (Math.hypot(me.x, me.y) > R - 2.6) return { aim: toMid + (d < 4 ? 0.7 : 0), thr: 1, boost: false };
  return { aim: side, thr: d < 6 || b.st === 'ready' || b.st === 'dash' ? 1 : 0, boost: false };
}
export function play(n, skill, { help = 0, seed = 1, up = {}, most = 240 } = {}) {
  const rng = dice(seed), B = new Battle(n, { rng, help, mod: upgradeMod(up) }); B.me.ai = newAI(rng, skill); B.watch = true;
  while (!B.over && B.t < most) { B.step(drive(B, B.me, skill)); B.events.length = 0; if (B.cars.some((c) => !Number.isFinite(c.x + c.y + c.vx))) throw new Error(`a car got lost in battle ${n}`); }
  return { won: !!B.over?.won, secs: B.t, kos: B.me.kos, falls: B.me.falls, bits: B.bits(), stuck: !B.over };
}
/** Garage steps an ordinary pupil owns by battle n. */
export function garage(n) { const up = {}, keys = Object.keys(UPGRADES); for (let i = 0; i < Math.floor((n - 1) / 2); i++) { const k = keys[i % keys.length]; up[k] = Math.min(5, (up[k] || 0) + 1); } return up; }
/** Average goes needed when each loss brings more help, and how one go turns out. */
export function report(n, skill, tries = 20) {
  let goes = 0, worst = 0, won = 0, secs = 0, kos = 0, falls = 0, stuck = 0, three = 0;
  for (let s = 0; s < tries; s++) for (let g = 0; ; g++) {
    const r = play(n, skill, { help: Math.min(3, g), seed: n * 1000 + s * 17 + g, up: garage(n) }); goes++; stuck += r.stuck ? 1 : 0;
    if (g === 0) { won += r.won; secs += r.secs; kos += r.kos; falls += r.falls; three += r.bits === 7; }
    if (r.won || g >= 11) { worst = Math.max(worst, g + 1); break; }
  }
  return { goes: goes / tries, worst, first: won / tries, secs: secs / tries, kos: kos / tries, falls: falls / tries, stuck, three: three / tries };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const tries = Number(process.argv[2]) || 20, f = (v, d = 1) => v.toFixed(d).padStart(5), [from, to] = (process.argv[4] || '1-32').split('-').map(Number); let bad = 0;
  for (const [who, skill] of Object.entries(PUPILS)) {
    if (process.argv[3] && process.argv[3] !== who) continue;
    console.log(`\n${who}: goes worst first% secs splashes falls 3stars%`);
    for (const b of BATTLES.slice(from - 1, to)) { const r = report(b.n, skill, tries), hard = r.goes > (who === 'new' ? 4 : 2.6) || r.stuck; bad += hard ? 1 : 0; console.log(String(b.n).padStart(2), b.name.padEnd(20), b.kind.padEnd(6), f(r.goes), f(r.worst, 0), f(r.first * 100, 0), f(r.secs, 0), f(r.kos), f(r.falls), f(r.three * 100, 0), hard ? (r.stuck ? ' STUCK' : ' TOO HARD') : ''); }
    if (to === 32) { const e = Array.from({ length: tries }, (_, s) => play(0, skill, { seed: s + 5, up: garage(12), most: 900 })); console.log('Bash-a-thon: secs', f(e.reduce((a, r) => a + r.secs, 0) / tries, 0), 'splashes', f(e.reduce((a, r) => a + r.kos, 0) / tries), 'best', Math.max(...e.map((r) => r.kos))); }
  }
  process.exit(bad ? 1 : 0);
}
