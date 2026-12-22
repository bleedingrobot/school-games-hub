/**
 * What a computer driver does each step. Based on the bots in Bumper Car Battle by OnceWorlds (MIT): it thinks every so often, keeps off the edge,
 * lines up behind a car so a hit pushes it outward, and boosts when close and pointing at it. Weaker ones aim worse and
 * think slower. Ours also go for stars, the crown and gift boxes, and keep clear of falling rocks and gaps.
 */
import { clamp, wrap, TAU } from './sim.js';

export function newAI(rng, skill) {
  return {
    skill, react: 0.2 + (1 - skill) * 0.32, calm: 3.4 - skill * 2, aimErr: (1 - skill) * 0.55, boostAngle: 0.3 + (1 - skill) * 0.35, fireDelay: 0.05 + (1 - skill) * 0.3,
    reckless: (1 - skill) * 0.3, edge: 1.2 + skill * 1.4, focus: 0.45 + skill * 0.45, thinkT: rng() * 0.3, tgt: null, tgtT: 0, px: 0, py: 0, attack: false, rash: false, fireT: 0,
    inp: { aim: null, thr: 0, boost: false },
  };
}
const foe = (c, o) => o !== c && !o.out && !(c.team && o.team === c.team);

function pick(c, B) {
  const ai = c.ai, r = Math.hypot(c.x, c.y);
  let best = null, bd = 1e9, rnd = null, n = 0;
  for (const o of B.cars) {
    if (!foe(c, o) || o.safe > 0) continue;
    if (o.crown && B.kind === 'crown') return o;
    if (B.rng() * ++n < 1) rnd = o;
    if (Math.hypot(o.x, o.y) > r - 0.3) { const d = Math.hypot(o.x - c.x, o.y - c.y); if (d < bd) { bd = d; best = o; } }
  }
  return best && B.rng() < ai.focus ? best : rnd || best;
}

function goal(c, B) {
  // Something to fetch: the crown, a star, or a box that is nearer than the fight.
  let best = null, bd = 1e9;
  const see = (p, far) => { const d = Math.hypot(p.x - c.x, p.y - c.y); if (d < far && d < bd) { bd = d; best = p; } };
  if (B.kind === 'crown' && !B.crownBy) return B.crown;
  if (B.kind === 'stars') for (const s of B.stars) see(s, 30);
  for (const b of B.boxes) see(b, 3 + c.ai.skill * 3);
  return best;
}

function think(c, B, R) {
  const ai = c.ai, rng = B.rng;
  ai.rash = rng() < ai.reckless;
  const g = goal(c, B);
  if (g && (B.kind !== 'stars' || rng() < (c.me ? 0.9 : 0.25 + ai.skill * 0.4))) { ai.attack = false; ai.px = g.x; ai.py = g.y; return; }
  if (c.crown && B.kind === 'crown') {
    // Wearing it: keep away from everyone, near the middle.
    let ax = -c.x * 0.5, ay = -c.y * 0.5;
    for (const o of B.cars) if (foe(c, o)) { const dx = c.x - o.x, dy = c.y - o.y, d = Math.hypot(dx, dy) || 1; if (d < 6) { ax += (dx / d) * (6 - d); ay += (dy / d) * (6 - d); } }
    ai.attack = false; ai.px = c.x + ax; ai.py = c.y + ay; return;
  }
  if (!ai.tgt || !foe(c, ai.tgt) || ai.tgtT <= 0) { ai.tgt = pick(c, B); ai.tgtT = 1.5 + rng() * 1.5; }
  const t = ai.tgt;
  if (!t) { ai.attack = false; ai.px = 0; ai.py = 0; return; }
  const dx = t.x - c.x, dy = t.y - c.y, d = Math.hypot(dx, dy) || 1e-6, tr = Math.hypot(t.x, t.y);
  let ux = tr > 0.6 ? t.x / tr : dx / d, uy = tr > 0.6 ? t.y / tr : dy / d;
  if (B.rink.gaps) { const g2 = B.gapNear(Math.atan2(t.y, t.x)), gx = Math.cos(g2) * R - t.x, gy = Math.sin(g2) * R - t.y, gd = Math.hypot(gx, gy) || 1; ux = gx / gd; uy = gy / gd; }
  let px, py;
  if ((dx / d) * ux + (dy / d) * uy > 0.55 || d < 2.4) { px = t.x + t.vx * 0.25; py = t.y + t.vy * 0.25; } else { px = t.x - ux * 2.8; py = t.y - uy * 2.8; }
  const pr = Math.hypot(px, py), lim = Math.max(1, R - 2.5);
  if (pr > lim) { px *= lim / pr; py *= lim / pr; }
  const e = (rng() - 0.5) * 2 * ai.aimErr, ox = px - c.x, oy = py - c.y;
  ai.px = c.x + ox * Math.cos(e) - oy * Math.sin(e); ai.py = c.y + ox * Math.sin(e) + oy * Math.cos(e); ai.attack = true;
}

/** This step's driving for a bot (the object is reused: read it at once). */
export function botInput(c, B, dt) {
  const ai = c.ai, inp = ai.inp, R = B.warnTo < B.R ? B.warnTo : B.R;
  ai.thinkT -= dt; ai.tgtT -= dt;
  if (ai.thinkT <= 0) { ai.thinkT = ai.react * (0.85 + B.rng() * 0.3); think(c, B, R); }
  const r = Math.hypot(c.x, c.y), nx = r > 1e-6 ? c.x / r : 1, ny = r > 1e-6 ? c.y / r : 0, vout = c.vx * nx + c.vy * ny;
  inp.boost = false; inp.thr = 1;
  for (const k of B.rocks) if (k.warn > 0 && B.rng() < ai.skill + 0.4) {
    const dx = c.x - k.x, dy = c.y - k.y;
    if (Math.hypot(dx, dy) < k.r + 0.8) { const inward = r > R - 3; inp.aim = inward ? Math.atan2(-c.y, -c.x) : Math.atan2(dy, dx); return inp; }
  }
  const danger = !B.rink.gaps || Math.abs(wrap(B.gapNear(Math.atan2(c.y, c.x)) - Math.atan2(c.y, c.x))) < B.gapHalf + 0.25;
  if (danger && R - r < (ai.edge + 0.3 * Math.max(0, vout)) * clamp((R - 3) / 8, 0.3, 1)) {
    inp.aim = Math.atan2(-c.y, -c.x);
    inp.thr = vout > 2.5 && Math.cos(c.a) * nx + Math.sin(c.a) * ny > 0.5 ? -1 : 1;
    ai.fireT = 0;
    return inp;
  }
  const dx = ai.px - c.x, dy = ai.py - c.y;
  inp.aim = dx * dx + dy * dy > 0.04 ? Math.atan2(dy, dx) : null;
  const t = ai.attack ? ai.tgt : null;
  let fire = false;
  if (t && !t.out && !(t.safe > 0) && c.cd <= 0 && B.t >= ai.calm) {
    const tx = t.x - c.x, ty = t.y - c.y, d = Math.hypot(tx, ty);
    if (d < 3.5 + t.r - 0.75 && Math.abs(wrap(Math.atan2(ty, tx) - c.a)) < ai.boostAngle) {
      const sx = c.x + Math.cos(c.a) * (d + 0.6), sy = c.y + Math.sin(c.a) * (d + 0.6);
      fire = ai.rash || Math.hypot(sx, sy) < R - 0.3;
    }
  }
  ai.fireT = fire ? ai.fireT + dt : 0;
  if (ai.fireT >= ai.fireDelay) { inp.boost = true; ai.fireT = 0; }
  return inp;
}
export { TAU };
