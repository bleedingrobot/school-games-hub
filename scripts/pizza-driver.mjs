/**
 * A pretend pupil at the wheel of a Block City Pizza Dash go (scripts/pizza-play.mjs): follows the arrows on the road, late
 * (`think`), with a wobbly hand, easing off for corners. Learner: slow and wobbly. Regular: fine. Star: quick, drifts, grabs
 * coins and jumps when that is the goal. Nothing from Node here, so it can drive the real page too.
 */
import { DIRS, LANE, rng } from '../src/games/pizza/city/js/world.js';

export const PUPILS = {
  learner: { think: 0.3, wobble: 0.4, pace: 0.62, drift: false },
  regular: { think: 0.2, wobble: 0.22, pace: 0.82, drift: false },
  star: { think: 0.12, wobble: 0.1, pace: 1, drift: true, goals: true },
};
const wrap = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

/** What this pupil does each frame: (go, seconds) => { throttle, steer, drift }. */
export function driver(shift, pupil, seed) {
  const r = rng(seed);
  let input = { throttle: 0, steer: 0, drift: false }, wait = 0, off = 0, stuck = 0, back = 0, lx = 0, lz = 0, checked = 0, jumpAt = null, dodge = 0, way = 1;
  const wantsJump = pupil.goals && shift.goal?.[0] === 'jump', wantsCoins = pupil.goals && shift.goal?.[0] === 'coins';
  return (m, dt) => {
    const k = m.kart;
    if ((wait -= dt) <= 0) {
      wait = pupil.think * (0.7 + 0.6 * r());
      off += (r() - 0.5) * pupil.wobble;
      off *= 0.7;
      let pts = m.guide.map((p) => ({ ...p }));
      if (wantsJump && m.longest < shift.goal[1] && m.active.length === 0 && m.time > 1) { // off to the ring road for the nearest zoom strip and ramp
        if (!jumpAt) jumpAt = m.world.pads.slice().sort((a, b) => Math.hypot(a.x - k.x, a.z - k.z) - Math.hypot(b.x - k.x, b.z - k.z))[0];
      } else jumpAt = null;
      if (jumpAt) {
        const [dx, dz] = DIRS[jumpAt.dir], s = (k.x - jumpAt.x) * dx + (k.z - jumpAt.z) * dz, a = Math.abs((k.x - jumpAt.x) * dz - (k.z - jumpAt.z) * dx);
        if (a < 3 && s > -14 && s < 45) pts = [{ x: k.x, z: k.z }, { x: jumpAt.x + dx * (s + 9), z: jumpAt.z + dz * (s + 9), exact: true }];
        else { const p = { x: jumpAt.x - dx * 12, z: jumpAt.z - dz * 12 }; pts = [{ x: k.x, z: k.z }, Math.abs(p.x - k.x) + Math.abs(p.z - k.z) < 30 ? p : { x: Math.sign(p.x) * 58, z: k.z }, p]; }
      }
      // The next point on the way at least a few metres off, kept to the left of the road.
      let n = 1;
      while (n < pts.length - 1 && Math.hypot(pts[n].x - k.x, pts[n].z - k.z) < 6.5) n++;
      const t = pts[n] ?? { x: k.x, z: k.z }, p = pts[n - 1] ?? t, dx = Math.sign(Math.round(t.x - p.x)), dz = Math.sign(Math.round(t.z - p.z));
      let gx = t.x, gz = t.z;
      if (n === pts.length - 1 && m.goal && !jumpAt) { gx = (t.x + m.goal.ring.x) / 2; gz = (t.z + m.goal.ring.z) / 2; }
      const far = Math.hypot(gx - k.x, gz - k.z);
      if (far > 12 && !t.exact) { const lane = LANE * 0.7; if (dx) { gz += -dx * lane; gx = k.x + Math.sign(gx - k.x) * 10; } else { gx += dz * lane; gz = k.z + Math.sign(gz - k.z) * 10; } }
      if (wantsCoins && m.coinsGot < shift.goal[1] && far > 12) { const c = m.coins.filter((q) => !q.gone && q.y < 2).map((q) => ({ q, d: Math.hypot(q.x - k.x, q.z - k.z), a: Math.abs(wrap(Math.atan2(q.x - k.x, q.z - k.z) - k.heading)) })).filter((q) => q.d < 14 && q.a < 0.7).sort((a, b) => a.d - b.d)[0]; if (c) { gx = c.q.x; gz = c.q.z; } }
      // Round a slower car
      for (const c of m.cars) { const cx = c.x - k.x, cz = c.z - k.z, ahead = cx * Math.sin(k.heading) + cz * Math.cos(k.heading), side = cx * Math.cos(k.heading) - cz * Math.sin(k.heading); if (ahead > 0 && ahead < 11 && Math.abs(side) < 2.8) { const go = side > 0 ? -1 : 1; gx = k.x + Math.sin(k.heading) * 9 + Math.cos(k.heading) * go * 4; gz = k.z + Math.cos(k.heading) * 9 - Math.sin(k.heading) * go * 4; break; } }
      if (pts.length > 1 && !jumpAt && far > 7) { // off the road: straight back onto it first
        const q = pts[0], nx = Math.sign(Math.round(pts[1].x - q.x)), nz = Math.sign(Math.round(pts[1].z - q.z));
        if (Math.hypot(q.x - k.x, q.z - k.z) > 4.6 && Math.hypot(q.x - k.x, q.z - k.z) < 12) { gx = q.x + nx * 3; gz = q.z + nz * 3; }
      }
      if (dodge > 0) { gx = k.x + Math.sin(k.heading) * 3 + Math.cos(k.heading) * way * 5; gz = k.z + Math.cos(k.heading) * 3 - Math.sin(k.heading) * way * 5; }
      const a = wrap(Math.atan2(gx - k.x, gz - k.z) + off - k.heading), sharp = Math.abs(a);
      const want = 18 * pupil.pace * (sharp > 1.1 ? 0.45 : sharp > 0.5 ? 0.7 : 1), next = pts[n + 1], bend = next && far < 6 + k.speed * 0.55 ? 0.7 : 1;
      input = { throttle: k.speed < want * bend ? 1 : k.speed > want * bend + (pupil.drift ? 2 : 4) ? -1 : 0, steer: Math.max(-1, Math.min(1, a * 2.6)), drift: pupil.drift && ((sharp > 0.7 && k.speed > 9.5 && far < 14) || (k.drift !== 0 && sharp > 0.12 && k.charge < 1.6)) };
      if (back > 0) input = { throttle: -1, steer: a > 0 ? 1 : -1, drift: false };
    }
    back -= dt;
    dodge -= dt;
    if ((checked += dt) > 1) { checked = 0; stuck = Math.hypot(k.x - lx, k.z - lz) < 1.5 ? stuck + 1 : 0; lx = k.x; lz = k.z; if (stuck >= 1 && back <= 0) { back = 0.7; dodge = 1.3; way = r() < 0.5 ? -1 : 1; stuck = 0; if (jumpAt) jumpAt = null; } }
    return input;
  };
}
