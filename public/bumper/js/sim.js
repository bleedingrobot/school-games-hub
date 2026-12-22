/**
 * Driving and bumping: one car's step, and two cars meeting. Based on Bumper Car Battle by OnceWorlds (MIT), with cars of
 * different sizes and weights, bouncy walls and the garage's extras added. Pure: no page, no clock, no dice.
 * y points down, like the screen.
 */
export const TAU = Math.PI * 2, STEP = 1 / 60, CAR_R = 0.75;
export const TURN = 7, MAX_V = 7, BOOST_V = 11, BOOST_CD = 2.2, HEAVY_T = 0.35, REST = 0.9, KNOCK = 4;
/** The rubber rim: it pushes back over this width, so slow cars bounce and hard-hit ones fly over. */
const RIM_W = 1, RIM_K = 80, RIM_DAMP = 1.5, TOP = 30;

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export function wrap(a) { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; }

/** A new car. mod: { speed, turn, hit, mass, edge, wait, boost } are all "times" numbers, 1 is plain. */
export function makeCar(id, x, y, a, mod = {}) {
  return {
    id, x, y, a, vx: 0, vy: 0, r: CAR_R, cd: 0, heavy: 0, stun: 0, frozen: 0, safe: 0, out: false, outT: 0, lives: 0, kos: 0, falls: 0, hitBy: null, hitT: 99,
    big: 0, glove: 0, rocket: 0, ring: 0, dizzy: 0, stars: 0, crown: 0, warp: 0,
    mod: { speed: 1, turn: 1, hit: 1, mass: 1, edge: 1, wait: 1, boost: 1, last: 1, ...mod },
  };
}
export const radius = (c) => c.r * (c.big > 0 ? 1.42 : 1);
export function weight(c) {
  if (c.boss) return c.dizzy > 0 ? 1 : 7;
  return c.mod.mass * (c.big > 0 ? 2.3 : 1) * (c.heavy > 0 ? 2.2 : 1) * (c.safe > 0 ? 6 : 1);
}

/** One step of driving. inp: { aim: heading or null, thr: -1..1, boost }. floor: { drag, accel }. True if it boosted. */
export function drive(c, inp, dt, floor) {
  let boosted = false;
  const held = c.frozen > 0 || c.stun > 0 || c.dizzy > 0, aim = held ? null : inp.aim, thr = held ? 0 : clamp(inp.thr || 0, -1, 1);
  let err = 0;
  if (aim !== null && aim !== undefined) {
    const m = TURN * c.mod.turn * dt, e = wrap(aim - c.a);
    c.a = wrap(c.a + clamp(e, -m, m));
    err = wrap(aim - c.a);
  }
  if (c.stun > 0) c.a = wrap(c.a + 9 * dt);
  if (c.dizzy > 0) c.a = wrap(c.a + 5 * dt);
  const hx = Math.cos(c.a), hy = Math.sin(c.a), vf = c.vx * hx + c.vy * hy, top = MAX_V * c.mod.speed * (c.rocket > 0 ? 1.25 : 1);
  if (thr > 0) {
    const cap = top * thr;
    if (vf < cap) { const add = Math.min(floor.accel * thr * (0.4 + 0.6 * Math.max(0, Math.cos(err))) * dt, cap - vf); c.vx += hx * add; c.vy += hy * add; }
  } else if (thr < 0) {
    const cap = 4 * thr;
    if (vf > cap) { const add = Math.min(floor.accel * 0.7 * -thr * dt, vf - cap); c.vx -= hx * add; c.vy -= hy * add; }
  }
  if (inp.boost && c.cd <= 0 && !held) {
    c.vx += hx * BOOST_V * c.mod.boost; c.vy += hy * BOOST_V * c.mod.boost;
    c.cd = BOOST_CD * c.mod.wait * (c.rocket > 0 ? 0.35 : 1);
    c.heavy = HEAVY_T; boosted = true;
  }
  const f = Math.exp(-(c.frozen > 0 ? 0.5 : floor.drag) * dt), sp = Math.hypot(c.vx, c.vy), k = sp > TOP ? TOP / sp : 1;
  c.vx *= f * k; c.vy *= f * k;
  for (const t of ['cd', 'heavy', 'stun', 'frozen', 'safe', 'big', 'glove', 'rocket', 'dizzy', 'warp']) c[t] = Math.max(0, c[t] - dt);
  c.x += c.vx * dt; c.y += c.vy * dt; c.hitT += dt;
  return boosted;
}

/** The rubber rim holds slow cars in. */
export function rim(c, R, dt) {
  const r = Math.hypot(c.x, c.y), inner = R - RIM_W;
  if (r <= inner || r < 1e-9) return;
  const nx = c.x / r, ny = c.y / r, vr = c.vx * nx + c.vy * ny;
  const k = c.dizzy > 0 ? 0.25 : c.boss ? 6 : c.safe > 0 ? 6 : c.mod.edge, push = RIM_K * k * (r - inner) * dt + (vr > 0 ? RIM_DAMP * vr * dt : 0);
  c.vx -= nx * push; c.vy -= ny * push;
}
/** A hard, bouncy wall at R (the jelly bowl). Returns the speed it hit with. */
export function wall(c, R, bounce) {
  const r = Math.hypot(c.x, c.y), lim = R - radius(c);
  if (r <= lim || r < 1e-9) return 0;
  const nx = c.x / r, ny = c.y / r, vr = c.vx * nx + c.vy * ny;
  c.x = nx * lim; c.y = ny * lim;
  if (vr > 0) { c.vx -= (1 + bounce) * vr * nx; c.vy -= (1 + bounce) * vr * ny; }
  return Math.max(0, vr);
}
/** A round post that never moves and always pings you off. Returns the speed it hit with. */
export function post(c, p, r = 0.6) {
  const dx = c.x - p[0], dy = c.y - p[1], d = Math.hypot(dx, dy) || 1e-6, lim = r + radius(c);
  if (d >= lim) return 0;
  const nx = dx / d, ny = dy / d, vn = c.vx * nx + c.vy * ny;
  c.x = p[0] + nx * lim; c.y = p[1] + ny * lim;
  if (vn >= 0) return 0;
  const go = Math.max(6, -vn * 1.05);
  c.vx += (go - vn) * nx; c.vy += (go - vn) * ny;
  return -vn;
}

/** What the last bump was like (reused): how fast they closed, and how fast each was going at the other. */
export const HIT = { speed: 0, a: 0, b: 0, nx: 1, ny: 0 };
export function bump(a, b, friends) {
  HIT.speed = 0;
  const dx = b.x - a.x, dy = b.y - a.y, min = radius(a) + radius(b), d2 = dx * dx + dy * dy;
  if (d2 >= min * min) return false;
  const d = Math.sqrt(d2), nx = d > 1e-6 ? dx / d : 1, ny = d > 1e-6 ? dy / d : 0, ma = weight(a), mb = weight(b), all = ma + mb, over = min - d;
  a.x -= nx * over * (mb / all); a.y -= ny * over * (mb / all); b.x += nx * over * (ma / all); b.y += ny * over * (ma / all);
  const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  HIT.nx = nx; HIT.ny = ny;
  if (vn >= 0) return false;
  HIT.a = a.vx * nx + a.vy * ny; HIT.b = -(b.vx * nx + b.vy * ny);
  const j = (-(1 + REST) * vn) / (1 / ma + 1 / mb), ha = HIT.a > HIT.b ? a.mod.hit : 1, hb = HIT.b >= HIT.a ? b.mod.hit : 1;
  a.vx -= (j / ma) * nx * hb; a.vy -= (j / ma) * ny * hb; b.vx += (j / mb) * nx * ha; b.vy += (j / mb) * ny * ha;
  if (!friends) {
    const knock = (c, o) => (o.safe > 0 || (o.boss && !o.dizzy) ? 0 : (c.heavy > 0 && !(o.heavy > 0) ? KNOCK : 0) + (c.glove > 0 ? 9 : 0) + (c.heavy > 0 && o.dizzy > 0 ? 7 : 0));
    const ka = knock(a, b) * a.mod.hit, kb = knock(b, a) * b.mod.hit;
    b.vx += nx * ka; b.vy += ny * ka; a.vx -= nx * kb; a.vy -= ny * kb;
    if (a.glove > 0 && HIT.a > 1) a.glove = 0;
    if (b.glove > 0 && HIT.b > 1) b.glove = 0;
  }
  HIT.speed = -vn;
  return true;
}
