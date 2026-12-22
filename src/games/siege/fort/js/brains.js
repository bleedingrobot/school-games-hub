/** How the rivals, snowmen and bosses think. `skill` runs from 0 (a beginner) to 1. */
import { DT, REACH, chargeFor } from './core/arc.js';
import { clamp, distPointToAabb, wallCenter } from './core/geom.js';
import { RING, R } from './rules.js';

const toward = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const apart = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

// ---------------------------------------------------------------- a rival penguin

/** Picks what to throw at: mostly the nearest fort, now and then a penguin or another fort, so nobody is ganged up on for long. */
function choose(run, p) {
  const { mind } = p, others = run.live().filter((o) => o.team !== p.team);
  if (!others.length) return null;
  const cost = (o) => apart(p, o.flag ? { x: o.spawn[0], y: o.spawn[1] } : o) * run.rnd(0.6, 1.5) + (o === mind.last ? 160 : 0);
  const foe = others.map((o) => [cost(o), o]).sort((a, b) => a[0] - b[0])[0][1];
  mind.last = foe;
  const walls = run.standing(foe), chase = run.job.kind === 'fish' || run.job.kind === 'hill';
  if (chase || !walls.length || run.rng() < 0.22) return { who: foe };
  const w = walls.map((o) => [apart(p, wallCenter(o)) * run.rnd(0.8, 1.3) + o.hp, o]).sort((a, b) => a[0] - b[0])[0][1];
  return { who: foe, w };
}

export function rival(run, p) {
  const { mind, skill, input } = p;
  input.mx = input.my = 0;
  if (p.stun > 0) { mind.packing = false; input.pack = false; return; }
  mind.t = (mind.t ?? run.rnd(1, 2)) - DT;
  mind.rest = (mind.rest ?? run.rnd(1.2, 2.6)) - DT;
  if (mind.t <= 0 || (mind.goal && (mind.goal.who.out || (mind.goal.w && mind.goal.w.hp <= 0)))) {
    mind.t = run.rnd(3.5, 6);
    mind.goal = choose(run, p);
    mind.side = run.rng() < 0.5 ? -1 : 1;
    mind.far = run.rnd(190, 290);
    const hurt = run.standing(p).filter((w) => w.hp < w.max * 0.5);
    mind.mend = hurt.length && run.rng() < 0.25 + skill * 0.5 ? hurt[0] : null;
  }
  const { goal } = mind;
  // Better rivals step out of the way of a ball coming at them.
  if (skill > 0.35 && !mind.dodge && run.rng() < skill * 0.05) {
    const b = run.balls.find((o) => o.team !== p.team && apart(o, p) < 130 && Math.cos(toward(o, p) - Math.atan2(o.vy, o.vx)) > 0.94);
    if (b) mind.dodge = { a: Math.atan2(b.vy, b.vx) + mind.side * 1.57, t: 0.35 };
  }
  if (mind.dodge) {
    input.mx = Math.cos(mind.dodge.a); input.my = Math.sin(mind.dodge.a);
    if ((mind.dodge.t -= DT) <= 0) mind.dodge = null;
    return;
  }
  if (mind.mend && !mind.packing) {
    if (mind.mend.hp <= 0 || mind.mend.hp > mind.mend.max * 0.8) mind.mend = null;
    else if (distPointToAabb(p.x, p.y, mind.mend) > 20) { const c = wallCenter(mind.mend), a = toward(p, c); input.mx = Math.cos(a); input.my = Math.sin(a); return; }
    else return;
  }
  if (!goal) return;
  const at = goal.w ? wallCenter(goal.w) : goal.who, d = apart(p, at);
  // Snacks on the way.
  const treat = run.powers.find((u) => apart(u, p) < 60 + 120 * skill);
  let go = null;
  if (run.job.kind === 'hill' && p.team !== 0) go = apart(p, RING) > 130 + mind.far * 0.3 ? RING : null;
  if (!go && treat && !mind.packing) go = treat;
  if (!go && d > mind.far) go = at;
  if (go) { const a = toward(p, go); input.mx = Math.cos(a) * 0.85; input.my = Math.sin(a) * 0.85; }
  else { const a = toward(p, at) + mind.side * 1.57; input.mx = Math.cos(a) * 0.42; input.my = Math.sin(a) * 0.42; if (run.rng() < 0.01) mind.side *= -1; }

  if (!mind.packing) {
    input.pack = false;
    input.aim = null;
    if (mind.rest <= 0 && d < REACH + 10) {
      mind.packing = true;
      const miss = (1 - skill) * 0.2 + 0.03;
      mind.off = run.rnd(-miss, miss);
      mind.long = run.rnd(-1, 1) * (1 - skill) * 45;
      mind.hold = run.rnd(0.05, 0.55 - skill * 0.35);
    }
  } else {
    const dist = clamp(d + mind.long, 40, REACH + R);
    input.aim = { angle: toward(p, at) + mind.off, dist };
    input.pack = true;
    if (p.pack >= Math.min(0.98, chargeFor(dist - R - 10)) - 0.02 && (mind.hold -= DT) <= 0) {
      input.pack = false;
      mind.packing = false;
      mind.rest = run.rnd(0.8, 1.3) * (3.1 - skill * 2.3) * (1 + run.ease * 0.12);
    }
  }
}

// ---------------------------------------------------------------- a snowman

export function stepSnowman(run, s) {
  s.t += DT;
  s.hurt = Math.max(0, s.hurt - DT * 4);
  const walls = run.standing(run.me);
  if (!walls.length) return;
  if (!s.goal || s.goal.hp <= 0) s.goal = walls.map((w) => [distPointToAabb(s.x, s.y, w), w]).sort((a, b) => a[0] - b[0])[0][1];
  const c = wallCenter(s.goal), d = distPointToAabb(s.x, s.y, s.goal);
  s.next -= DT;
  if (s.kind === 'thrower' && d < 200) {
    if (s.next <= 0) { s.next = 3.2; run.hurl({ x: s.x, y: s.y, z: 40 }, c, { time: 1, r: 8, damage: 9, splash: 22 }); run.cue('throw', s, null, { seat: -1, charge: 0.5 }); }
    return;
  }
  if (d > s.r + 1) {
    const a = toward(s, c);
    s.x += Math.cos(a) * s.speed * DT;
    s.y += Math.sin(a) * s.speed * DT;
    for (const o of run.snowmen) if (o !== s) { const g = apart(o, s), m = o.r + s.r - 4; if (g < m && g > 0) { s.x += ((s.x - o.x) / g) * (m - g) * 0.3; s.y += ((s.y - o.y) / g) * (m - g) * 0.3; } }
  } else if (s.next <= 0) {
    s.next = 1.1;
    s.push = 1;
    s.goal.hp = Math.max(0, s.goal.hp - (s.kind === 'big' ? 13 : 6.5) * run.soft);
    s.goal.shake = 1;
    run.cue('wall', c);
    if (s.goal.hp <= 0) run.cue('broke', c, 'Wall down!', { seat: 0, bad: true });
  }
  s.push = Math.max(0, (s.push ?? 0) - DT * 4);
}

// ---------------------------------------------------------------- the bosses

/** A place on the pupil's side: near the penguin, or on a wall. */
function spot(run, wallToo = 0.45) {
  const walls = run.standing(run.me);
  if (walls.length && run.rng() < wallToo) { const c = wallCenter(walls[Math.floor(run.rng() * walls.length)]); return { x: c.x + run.rnd(-24, 24), y: c.y + run.rnd(-8, 14) }; }
  return { x: clamp(run.me.x + run.rnd(-46, 46), 40, 920), y: clamp(run.me.y + run.rnd(-34, 34), 250, 510) };
}

const MOVES = {
  walrus: ['three', 'big', 'three', 'big'],
  yeti: ['jump', 'three', 'friends', 'jump', 'big'],
  blower: ['spray', 'big', 'spray', 'friends', 'three'],
  dragon: ['breath', 'three', 'jump', 'big', 'friends', 'breath'],
};
const PACE = { walrus: 3.3, yeti: 3, blower: 3, dragon: 2.6 };

export function stepBoss(run, b) {
  b.t += DT;
  b.hurt = Math.max(0, b.hurt - DT * 3);
  if (b.hp <= 0) return;
  const mouth = { x: b.x, y: b.y + 20, z: 70 + b.z };
  if (!b.act) {
    // Sways from side to side, further when it's cross.
    const cross = 1 - b.hp / b.max, wide = 150 + cross * 130;
    b.x += (480 + Math.sin(b.t * (0.55 + cross * 0.4)) * wide - b.x) * Math.min(1, DT * 1.6);
    b.y += (118 - b.y) * Math.min(1, DT * 3);
    if ((b.next -= DT) > 0) return;
    const move = MOVES[b.kind][b.step++ % MOVES[b.kind].length];
    b.act = { move, t: 0, n: 0 };
    if (move === 'jump') { b.act.from = { x: b.x, y: b.y }; b.act.to = { x: clamp(run.me.x + run.rnd(-60, 60), 120, 840), y: 300 }; run.cue('grab', b); }
    return;
  }
  const { act } = b, pace = 1 + run.ease * 0.12;
  act.t += DT;
  const done = () => { b.act = null; b.next = PACE[b.kind] * pace * (0.72 + 0.4 * (b.hp / b.max)); };
  b.lean = Math.sin(Math.min(1, act.t * 2) * Math.PI);
  if (act.move === 'three') {
    if (act.t > 0.4 + act.n * 0.38) { run.hurl(mouth, spot(run), { time: 1.35, r: 11, damage: 13, splash: 32 }); run.cue('throw', b, null, { seat: -1, charge: 0.7 }); if (++act.n >= (b.hp < b.max * 0.4 ? 4 : 3)) done(); }
  } else if (act.move === 'big') {
    if (act.t > 0.9) { run.hurl(mouth, spot(run, 0.6), { time: 1.7, r: 25, damage: 26, splash: 58 }); run.cue('throw', b, null, { seat: -1, charge: 1 }); done(); }
  } else if (act.move === 'spray') {
    // A fan of small snow that sweeps along the front.
    const n = 9;
    if (act.t > 0.5 + act.n * 0.16) { act.flip ??= run.rng() < 0.5; const f = act.flip ? n - 1 - act.n : act.n; run.hurl(mouth, { x: 200 + f * 70, y: 430 + Math.sin(f) * 36 }, { time: 1.25, r: 9, damage: 8, splash: 26 }); if (act.n % 3 === 0) run.cue('throw', b, null, { seat: -1, charge: 0.4 }); if (++act.n >= n) done(); }
  } else if (act.move === 'breath') {
    // A straight line of ice down the field, where the pupil was standing.
    act.x ??= run.me.x;
    if (act.t > 0.7 + act.n * 0.13) { run.hurl(mouth, { x: act.x + (act.n % 2 ? 14 : -14), y: 260 + act.n * 34 }, { time: 1.2, r: 12, damage: 9, splash: 30 }); if (act.n === 0) run.cue('grab', b); if (++act.n >= 8) done(); }
  } else if (act.move === 'friends') {
    if (act.t > 0.5 + act.n * 0.35) {
      if (run.snowmen.length < 5) { run.addSnowman(b.kind === 'dragon' && act.n === 0 ? 'big' : 'plain'); const s = run.snowmen.at(-1); s.x = b.x + (act.n % 2 ? 80 : -80); s.y = b.y + 50; run.cue('puff', s); }
      if (++act.n >= 2) done();
    }
  } else {
    // Up, a ring where it will land, down with a thump, then back.
    const up = 1.25;
    if (act.t < up) {
      const f = act.t / up;
      b.z = Math.sin(f * Math.PI) * 170;
      b.x = act.from.x + (act.to.x - act.from.x) * f;
      b.y = act.from.y + (act.to.y - act.from.y) * f;
      b.ring = { ...act.to, r: 82 };
    } else if (!act.down) {
      act.down = true;
      b.z = 0;
      b.ring = null;
      run.cue('thump', b);
      for (const p of run.live()) if (p.team === 0 && apart(p, b) < 98) run.stun(p, { vx: p.x - b.x, vy: p.y - b.y, seat: -1 });
      for (const w of run.standing(run.me)) if (distPointToAabb(b.x, b.y, w) < 90) run.hitWall(w, run.me, { damage: 11 * run.soft, seat: -1, x: wallCenter(w).x, y: wallCenter(w).y });
    } else if (act.t > up + 1.5) done();
  }
}
