/**
 * Plays all 20 missions of Iron Stride with pretend pupils, with no page, buying parts with their cogs as a pupil would. Run it after changing
 * js/sim.js, land.js, missions.js or shop.js:
 *
 *   node scripts/stride-play.mjs             all three pupils, 2 goes each
 *   node scripts/stride-play.mjs wobbly 6    one pupil, 6 goes
 *
 * TOO HARD (and an error at the end) is 5 or more tries at a mission, or a mission nobody can finish in 12 minutes.
 */
import { Battle, STEP } from '../src/games/stride/mech/js/sim.js';
import { clamp, far, turnTo } from '../src/games/stride/mech/js/land.js';
import { MISSIONS } from '../src/games/stride/mech/js/missions.js';
import { UPGRADES, bonusFor, statsFor } from '../src/games/stride/mech/js/shop.js';
import { buy, finishMission, fresh } from '../src/games/stride/mech/js/save.js';

/** react: seconds between looks. turn: how fast they turn the view. dodge: chance of moving sideways. tidy: fetches armour below this share. rockets: uses them. right: maths answers. */
export const PUPILS = {
  wobbly: { react: 0.6, turn: 1.1, dodge: 0.25, tidy: 0.25, rockets: 0.15, fire: 0.6, right: 0.5 },
  steady: { react: 0.35, turn: 1.7, dodge: 0.6, tidy: 0.4, rockets: 0.4, fire: 0.8, right: 0.7 },
  sharp: { react: 0.15, turn: 2.6, dodge: 0.95, tidy: 0.5, rockets: 0.8, fire: 1, right: 0.9 },
};

/** A pair of hands: returns the pad for this step. */
export function hands(p) {
  const pad = { x: 0, y: 0, turn: 0, fire: false, lock: false };
  let t = 0, side = 1, sideT = 0, round = 0, roundT = 0, lockT = 0, want = 0, slow = 0;
  return (b) => {
    const { you } = b;
    pad.turn = clamp(want * 2.2, -1, 1) * (p.turn / 1.9);
    want -= Math.sign(want) * Math.min(Math.abs(want), p.turn * STEP);
    if (lockT > 0 && (lockT -= STEP) <= 0) pad.lock = false;
    if ((t -= STEP) > 0) return pad;
    const dt = t = p.react * (0.7 + Math.random() * 0.6);
    const foe = b.near(b.foes.filter((e) => (!e.T.flees || p.fire === 1) && far(e, you) < 120 && b.land.sees({ x: you.x, y: you.y + 9.5, z: you.z }, { x: e.x, y: e.y + e.mid, z: e.z })));
    const heal = you.armor < you.max * p.tidy ? b.near(b.pickups.filter((k) => k.kind === 'armor' && k.wait <= 0)) : null;
    let to = heal && far(heal, you) < 170 ? heal : b.marker();
    const holding = b.goal.t === 'hold' && !heal;
    if (holding) to = b.at;
    const face = foe ?? to;
    if (face) want = -turnTo(you.look, Math.atan2(face.x - you.x, face.z - you.z)) + (Math.random() - 0.5) * 0.12;
    pad.fire = !!foe && Math.abs(want) < 0.45 && you.heat < 86 && Math.random() < p.fire && !(foe.bubble > 0);
    if (foe && !pad.lock && you.rockets > 0 && Math.abs(want) < 0.35 && (foe.bubble > 0 || foe.max > 100) && Math.random() < p.rockets * 0.5) { pad.lock = true; lockT = 1; }
    if ((sideT -= dt) < 0) { sideT = 1.5 + Math.random() * 2.5; side = Math.random() < p.dodge ? (Math.random() < 0.5 ? -1 : 1) : 0; }
    let gx = 0, gy = 0;
    if (to && (!foe || heal || far(foe, you) > 60 || (holding && far(to, you) > 18))) {
      // Walk towards it, whichever way the view is turned.
      const a = turnTo(you.look, Math.atan2(to.x - you.x, to.z - you.z)) + round;
      if (far(to, you) > (holding ? 12 : 3)) { gy = Math.cos(a); gx = -Math.sin(a); }
    } else if (foe) { gx = side; gy = far(foe, you) < 24 ? -0.8 : 0.1; }
    const warn = b.foes.find((e) => e.act?.k === 'stomp' && far(e, you) < 34) ;
    if (warn && Math.random() < p.dodge) { const a = turnTo(you.look, Math.atan2(you.x - warn.x, you.z - warn.z)); gy = Math.cos(a); gx = -Math.sin(a); }
    slow = Math.hypot(gx, gy) > 0.5 && you.speed < 4 ? slow + dt : 0;
    if ((roundT -= dt) < 0) round = 0;
    if (slow > 0.8) { slow = 0; round = (Math.random() < 0.5 ? -1 : 1) * (1 + Math.random()); roundT = 1.6; }
    pad.x = gx; pad.y = gy;
    return pad;
  };
}

function play(o, pupil) {
  const b = new Battle(o), h = hands(pupil);
  let over = false;
  while (b.phase !== 'over' && b.t < (o.rush ? 1500 : 720)) {
    b.step(STEP, h(b));
    if (!over && b.t > 25 && b.foes.some((e) => e.mood === 'fight')) { over = true; if (Math.random() < pupil.right) b.overdrive(); }
    if (b.phase === 'down' && b.still > 1) { if (!b.repaired && Math.random() < pupil.right) b.repair(); else b.finish(false); }
  }
  return { ...b.result(b.phase === 'over' && b.mission && b.goal.text === 'Mission complete!'), stuck: b.phase !== 'over', where: b.phase !== 'over' ? `${b.goal.text} ${b.done}/${b.need}` : '' };
}
export const playMission = (m, s, pupil) => play({ place: m.place, mission: m, stats: statsFor(s.up), losses: s.losses[m.i] ?? 0 }, pupil);
export const playRush = (place, s, pupil) => play({ place, rush: true, stats: statsFor(s.up) }, pupil);

const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
if (process.argv[1]?.endsWith('stride-play.mjs')) {
  const only = process.argv[2], runs = Number(process.argv[3] ?? 2);
  let bad = 0;
  for (const [name, pupil] of Object.entries(PUPILS)) {
    if (only && only !== name) continue;
    const rows = MISSIONS.map(() => ({ tries: [], star: [], t: [], left: [], up: [], stuck: [] })), rush = [];
    for (let r = 0; r < runs; r++) {
      const s = fresh();
      rush.push(['new', playRush(0, s, pupil)]);
      for (const m of MISSIONS) for (let n = 1; ; n++) {
        const o = playMission(m, s, pupil), row = rows[m.i];
        finishMission(s, m.i, o.pass, o.star, 'x');
        s.cogs += (o.cogs + bonusFor('first', o.pass, m.i)) * (o.pass && Math.random() < pupil.right ? 2 : 1);
        for (const u of [...UPGRADES].sort(() => Math.random() - 0.5)) buy(s, u.k);
        if (o.stuck) row.stuck.push(o.where);
        row.t.push(o.t);
        if (o.pass || n >= 12) { row.tries.push(n); row.star.push(o.star ? 1 : 0); row.up.push(Object.values(s.up).reduce((a, x) => a + x, 0)); break; }
      }
      rush.push(['end', playRush(4, s, pupil)]);
    }
    console.log(`\n${name}: Robot Rush ${rush.map(([k, o]) => `${k} wave ${o.wave}, ${o.score}, ${o.t.toFixed(0)} s`).join('; ')}`);
    for (const m of MISSIONS) {
      const w = rows[m.i], tries = mean(w.tries), hard = tries >= 5 || w.stuck.length > runs / 2;
      if (hard) bad++;
      console.log(`${String(m.i + 1).padStart(3)} ${m.name.padEnd(18)} tries ${tries.toFixed(1)}  ${mean(w.t).toFixed(0).padStart(4)} s  second star ${(100 * mean(w.star)).toFixed(0).padStart(3)}%  parts ${mean(w.up).toFixed(0).padStart(2)}${w.stuck.length ? `  STUCK ${w.stuck.join(' | ')}` : ''}${hard ? '  TOO HARD' : ''}`);
    }
  }
  if (bad) process.exitCode = 1;
}
