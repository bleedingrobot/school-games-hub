/**
 * Plays the whole Wave Cup of Wave Riders with pretend pupils, with no page: every race, in order, buying upgrades with the shells as a
 * pupil would, on a pretend sea as high as the real one. Run it after changing sea/js/race.js, courses.js, league.js, dock.js or setup.js:
 *
 *   node scripts/waveriders-play.mjs            all four pupils, 3 cups each
 *   node scripts/waveriders-play.mjs wobbly 8   one pupil, 8 cups
 *
 * It exits with an error when a pupil needs too many tries at a race.
 */
import * as THREE from 'three';
import { BOATS, UPGRADES, prizeFor, statsFor } from '../src/games/waveriders/sea/js/dock.js';
import { createIslandField, collisionHeight, fieldsHeight, pierHeight } from '../src/games/waveriders/sea/js/game/Islands.js';
import { seabedAt } from '../src/games/waveriders/sea/js/game/SubmarineWorld.js';
import { CUPS, RACES, courseOf, courseTitle } from '../src/games/waveriders/sea/js/league.js';
import { gridOf, playerDrive, Race, STEP, wrapA } from '../src/games/waveriders/sea/js/race.js';
import { allStars, buy, earn, finishRace, fresh } from '../src/games/waveriders/sea/js/save.js';
import { rivalFor, toughFor } from '../src/games/waveriders/sea/js/setup.js';

/** react: seconds between looks at the course. shaky: how far off the steering is. zips: chance of using the boost. right: maths answers. */
export const PUPILS = {
  hands_off: { react: 9, shaky: 0, steers: false, zips: 0.2, right: 0.5 },
  wobbly: { react: 0.4, shaky: 0.4, steers: true, zips: 0.3, right: 0.5 },
  steady: { react: 0.25, shaky: 0.22, steers: true, zips: 0.6, right: 0.7 },
  sharp: { react: 0.1, shaky: 0.08, steers: true, zips: 1, right: 0.9 },
};

/** A sea made of a few long waves, as high and as slow as the course's weather asks (the real one is worked out on the graphics card). */
export class PretendSea {
  constructor({ swellHs, swellPeriod, windSpeed }) {
    this.t = 0; this.lastDhdt = 0;
    const waves = [[swellHs * 0.27, swellPeriod, 0.4], [swellHs * 0.2, swellPeriod * 0.83, 1.1], [0.0045 * windSpeed ** 1.75, 3.4, -0.3], [0.003 * windSpeed ** 1.75, 2.4, 1.7]];
    this.w = waves.map(([a, T, dir], k) => { const o = 2 * Math.PI / T, q = o * o / 9.81; return { a, o, kx: q * Math.cos(dir), kz: q * Math.sin(dir), ph: k * 2.1 }; });
  }

  sample(x, z, out) {
    let h = 0, dx = 0, dz = 0, dt = 0;
    for (const { a, o, kx, kz, ph } of this.w) { const p = kx * x + kz * z - o * this.t + ph, c = Math.cos(p) * a; h += Math.sin(p) * a; dx += c * kx; dz += c * kz; dt -= c * o; }
    this.lastDhdt = dt;
    return out.set(h, dx, dz);
  }

  heightAt(x, z) { return this.sample(x, z, this.v ??= new THREE.Vector3()).x; }
  meanHeight() { return 0; }
}
const grounds = new Map();
export function groundOf(course) {
  if (course.sub) return seabedAt;
  if (!grounds.has(course.k)) {
    const fields = course.islands.map(createIslandField), { piers } = course;
    grounds.set(course.k, (x, z) => collisionHeight(Math.max(fieldsHeight(fields, x, z), ...piers.map((p) => pierHeight(p, x, z)))));
  }
  return grounds.get(course.k);
}

export function hands(pupil) {
  const inp = { left: 0, right: 0, up: 0, down: 0, boost: false };
  let t = 0, lane = 0;
  return (c, dt, race) => {
    if ((t -= dt) <= 0) {
      t = pupil.react * (0.6 + Math.random() * 0.8);
      const b = c.body;
      if (Math.random() < 0.08) lane = (Math.random() * 2 - 1) * 12;
      const p = race.course.at(c.s + 16 + b.speed * 0.8);
      const d = wrapA(Math.atan2(p.x + Math.cos(p.heading) * lane - b.position.x, p.z - Math.sin(p.heading) * lane - b.position.z) - b.heading) + (Math.random() - 0.5) * pupil.shaky;
      inp.right = pupil.steers && d < -0.09 ? 1 : 0; inp.left = pupil.steers && d > 0.09 ? 1 : 0;
      inp.boost = Math.abs(d) < 0.3 && Math.random() < pupil.zips;
      if (c.airT > 0.4 && Math.random() < pupil.zips) race.trick();
    }
    playerDrive(c, dt, inp, race);
  };
}

export function playRace(e, s, pupil) {
  const course = courseOf(e), losses = s.losses[e.i] ?? 0, sea = new PretendSea(course.weather), seen = { knocks: 0, backs: 0, air: 0, wide: 0, tow: 0 };
  const rivals = e.rivals.map((k, n) => rivalFor(k, e, losses, n, s.heat, course.sub));
  let powered = false, towed = false;
  const race = new Race({
    course, laps: e.laps, sea, ground: groundOf(course), roster: gridOf(rivals, { key: 'you', name: 'YOU', boat: s.boat, stats: statsFor(s.boat, s.up, course.sub), skill: 1, isPlayer: true }), tough: toughFor(e.i, losses),
    on: (what, d) => { if (what === 'knock') seen.knocks++; if (what === 'back') seen.backs++; if (what === 'land') seen.air++; if (what === 'gate' && !d.clean) seen.wide++; },
  });
  const drive = hands(pupil);
  while (race.phase !== 'over' && race.t < 400) {
    sea.t += STEP;
    race.step(STEP, (c, dt) => drive(c, dt, race));
    if (!towed && race.wantsTow) { towed = true; if (Math.random() < pupil.right) { race.giveTow(); seen.tow++; } }
    if (!powered && race.rt > 25) { powered = true; if (Math.random() < pupil.right) race.giveSuper(); }
  }
  const { order, place } = race.result(), p = race.player;
  return { place, boss: e.boss ? order.findIndex((c) => c.key === e.boss) + 1 : 0, time: p.finishT || race.rt, best: p.best, shells: p.shells, jump: p.jump, stuck: race.t >= 400, race, ...seen };
}

const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
if (process.argv[1]?.endsWith('waveriders-play.mjs')) {
  const only = process.argv[2], runs = Number(process.argv[3] ?? 3);
  let bad = 0;
  for (const [name, pupil] of Object.entries(PUPILS)) {
    if (only && only !== 'all' && only !== name) continue;
    const seen = RACES.map(() => []), tries = RACES.map(() => []);
    let levels = 0, stars = 0;
    for (let r = 0; r < runs; r++) {
      const s = fresh();
      for (const e of RACES) {
        for (let n = 1; ; n++) {
          const o = playRace(e, s, pupil), done = finishRace(s, e.i, o.place, o.boss, 'x'), got = o.shells + prizeFor(o.place, e.cup, 'first');
          earn(s, got * (done.pass && Math.random() < pupil.right ? 2 : 1));
          if (done.pass && Math.random() < pupil.right) s.stars[e.i][2] = 1;
          for (const u of [...UPGRADES].sort(() => Math.random() - 0.5)) buy(s, u.k);
          if (Math.random() < pupil.right) s.boat = BOATS.filter((b) => b.stars <= allStars(s)).at(-1).id;
          seen[e.i].push(o);
          if (o.stuck) bad++;
          if (done.pass || n >= 15) { tries[e.i].push(n); break; }
        }
      }
      levels += Object.values(s.up).reduce((a, b) => a + b, 0); stars += allStars(s);
    }
    console.log(`\n${name}: ${(levels / runs).toFixed(0)} of 25 upgrades and ${(stars / runs).toFixed(0)} of 60 stars at the end`);
    for (const e of RACES) {
      const m = mean(tries[e.i]), of = (k) => mean(seen[e.i].map((o) => o[k]));
      // Nobody steering is only there to see how much the steering help does; bosses may take a wobbly pupil a few goes.
      const hard = name !== 'hands_off' && m > (e.boss ? 7 : 4);
      if (hard) bad++;
      console.log(`${String(e.i + 1).padStart(3)} ${CUPS[e.cup].name.padEnd(12)} ${courseTitle(e).padEnd(28)} tries ${m.toFixed(1)}  won ${(100 * mean(seen[e.i].map((o) => (o.place === 1 ? 1 : 0)))).toFixed(0).padStart(3)}%  ${of('time').toFixed(0)} s  shells ${of('shells').toFixed(0).padStart(2)}  jumps ${of('air').toFixed(0).padStart(2)} (${of('jump').toFixed(0)} m)  knocks ${of('knocks').toFixed(1)}  put back ${of('backs').toFixed(1)}  wide ${of('wide').toFixed(1)}  tows ${of('tow').toFixed(1)}${hard ? '  TOO HARD' : ''}`);
    }
  }
  if (bad) process.exitCode = 1;
}
