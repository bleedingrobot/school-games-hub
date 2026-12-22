/**
 * How Noodle, Bean, the rope and the boxes move (from Tied Together by James Dam, MIT: src/characters.js, rope.js, bodies.js),
 * rewritten as one step of 1/60 s on plain data. The room (duo.ts) runs it, and each device runs the same step ahead of the
 * room so its own player answers at once (src/games/tied/run.ts), so it must give the same result everywhere: no clock, no chance.
 */
import { KEY, type Body, type Ferry, type Role, type Sim, type World } from './types';

export const T = 32;
export const STEP_MS = 1000 / 60;
const DT = 1 / 60;
const GRAVITY = 900;
const FALL_MAX = 620;
export const ROPE = 6 * T;
const DRAG_SPEED = 0.6;
const SPRING = Math.sqrt(2 * GRAVITY * 4.3 * T);
const COYOTE = 6;
const BUFFER = 8;
const AIR_DRIFT = 0.97;
export const FERRY_WAIT = 100;
/** Crumbly tiles: steps until one drops, and until it is back. */
export const CRUMBLE_AT = 54;
export const CRUMBLE_BACK = 240;
/** Beat blocks: a round of both colours, how long each is there. They share a little time at each change. */
export const BEAT = 320;
export const BEAT_ON = 210;

export const WHO = [
  { name: 'Noodle', w: 28, h: 60, speed: 150, jump: Math.sqrt(2 * GRAVITY * 1.6 * T), mass: 3, grip: 0.5 },
  { name: 'Bean', w: 26, h: 28, speed: 170, jump: Math.sqrt(2 * GRAVITY * 2.6 * T), mass: 1, grip: 0.3 },
] as const;
export const CRATE = { w: 28, h: 32, mass: 3 } as const;

export const newBody = (x: number, y: number): Body => ({ x, y, vx: 0, vy: 0, g: 1, on: -1, co: 0, jb: 0, jp: 0, br: 0, dir: 0, face: 1, out: 0, ox: 0, oy: 0 });

export function newSim(w: World): Sim {
  const [a, b] = flagSpots(w, 0);
  return {
    n: 0, p: [newBody(...a), newBody(...b)], c: w.crates.map(([x, y]) => newBody((x + 0.5) * T, (y + 1) * T)), open: w.rooms.map(() => 0), stuck: w.rooms.map(() => 0),
    crumbs: [], keys: w.keys.map(() => -1), beads: 0, held: [0, 0],
  };
}

/** Where the two come back to at a room's flag. */
export function flagSpots(w: World, room: number): [[number, number], [number, number]] {
  const r = w.rooms[room];
  return [[(r.x0 + 1.5) * T, r.floor * T], [(r.x0 + 2.6) * T, r.floor * T]];
}

export function ferryX(f: Ferry, n: number): number {
  const far = (f.x1 - f.x0 - f.n) * T;
  const t = n % (2 * (far + FERRY_WAIT));
  const go = t < FERRY_WAIT ? 0 : t < FERRY_WAIT + far ? t - FERRY_WAIT : t < 2 * FERRY_WAIT + far ? far : 2 * FERRY_WAIT + 2 * far - t;
  return f.x0 * T + go;
}
/** Is a beat block of that colour (0 or 1) there, and for how many more steps (or until it comes)? */
export function beat(colour: 0 | 1, n: number): { on: boolean; left: number } {
  const t = (n + (colour ? BEAT / 2 : 0)) % BEAT;
  return t < BEAT_ON ? { on: true, left: BEAT_ON - t } : { on: false, left: BEAT - t };
}

/** The letter at a tile. Above the drawing the top row goes on; past the ends is wall. */
export function tileAt(w: World, x: number, y: number): string {
  if (x < 0 || x >= w.w) return '#';
  if (y >= w.h) return '.';
  return w.rows[y < 0 ? 0 : y][x];
}
export function solidAt(w: World, s: Sim, x: number, y: number): boolean {
  const c = tileAt(w, x, y);
  switch (c) {
    case '.':
      return false;
    case '#':
    case '~':
      return true;
    case 'D':
      return !(s.open[w.col[x]] & 1);
    case 'E':
      return !(s.open[w.col[x]] & 2);
    case 'B':
      return (s.open[w.col[x]] & 1) > 0;
    case 'L':
      return s.keys[w.rooms[w.col[x]].key] !== 9;
    case 'P':
      return beat(0, s.n).on;
    case 'Q':
      return beat(1, s.n).on;
    case '%': {
      const i = y * w.w + x;
      const at = s.crumbs.find((k) => k[0] === i);
      return !at || s.n - at[1] < CRUMBLE_AT;
    }
    default:
      return false;
  }
}

interface Size { w: number; h: number; mass: number }
const sizeOf = (i: number): Size => (i < 2 ? WHO[i as Role] : CRATE);

export function boxFree(w: World, s: Sim, x: number, y: number, size: { w: number; h: number }): boolean {
  for (let ty = Math.floor((y - size.h) / T); ty <= Math.floor((y - 0.01) / T); ty++) {
    for (let tx = Math.floor((x - size.w / 2) / T); tx <= Math.floor((x + size.w / 2 - 0.01) / T); tx++) if (solidAt(w, s, tx, ty)) return false;
  }
  return true;
}

/** Moves along; true if a wall stopped it. */
function moveX(w: World, s: Sim, b: Body, size: Size, dx: number): boolean {
  if (!dx) return false;
  const to = b.x + dx;
  if (boxFree(w, s, to, b.y, size)) {
    b.x = to;
    return false;
  }
  // Up a lip of a few pixels (a box that isn't quite level).
  if (b.g && boxFree(w, s, to, b.y - 5, size)) {
    b.x = to;
    b.y -= 5;
    return false;
  }
  const edge = dx > 0 ? Math.floor((to + size.w / 2 - 0.01) / T) * T - size.w / 2 : (Math.floor((to - size.w / 2) / T) + 1) * T + size.w / 2;
  if ((edge - b.x) * dx > 0 && boxFree(w, s, edge, b.y, size)) b.x = edge;
  b.vx = 0;
  return true;
}

function crumb(w: World, s: Sim, x: number, y: number) {
  const i = y * w.w + x;
  if (!s.crumbs.some((k) => k[0] === i)) s.crumbs.push([i, s.n]);
}

function moveY(w: World, s: Sim, b: Body, size: Size, dy: number) {
  const to = b.y + dy;
  if (dy >= 0) {
    const from = Math.floor((b.y - 0.01) / T) + 1;
    for (let ty = from; ty <= Math.floor((to - 0.0001) / T); ty++) {
      for (let tx = Math.floor((b.x - size.w / 2) / T); tx <= Math.floor((b.x + size.w / 2 - 0.01) / T); tx++) {
        // A thin platform holds only what comes down on it.
        if (!solidAt(w, s, tx, ty) && !(tileAt(w, tx, ty) === '=' && b.y <= ty * T + 0.5)) continue;
        b.y = ty * T;
        b.vy = 0;
        b.g = 1;
        return;
      }
    }
    b.y = to;
    return;
  }
  const top = Math.floor((to - size.h) / T);
  for (let tx = Math.floor((b.x - size.w / 2) / T); tx <= Math.floor((b.x + size.w / 2 - 0.01) / T); tx++) {
    if (!solidAt(w, s, tx, top)) continue;
    // A corner just catches the head: slip round it.
    for (const slip of [-7, 7]) {
      if (boxFree(w, s, b.x + slip, to, size) && boxFree(w, s, b.x + slip, b.y, size)) {
        b.x += slip;
        b.y = to;
        return;
      }
    }
    // A bump from below sets a crumbly one off too, so nobody hangs under it for ever.
    if (tileAt(w, tx, top) === '%') crumb(w, s, tx, top);
    b.y = Math.min(b.y, (top + 1) * T + size.h);
    b.vy = 0;
    b.jp = 0;
    return;
  }
  b.y = to;
}

export const middle = (b: Body, role: Role) => b.y - WHO[role].h / 2;
export function ropeLength(s: Sim): number {
  return Math.hypot(s.p[1].x - s.p[0].x, middle(s.p[1], 1) - middle(s.p[0], 0));
}
const away = (me: Body, mate: Body) => me.dir !== 0 && me.dir === Math.sign(me.x - mate.x);

function control(w: World, s: Sim, role: Role, bits: number, tight: boolean) {
  const b = s.p[role];
  const mate = s.p[role ? 0 : 1];
  const who = WHO[role];
  const pressed = bits & KEY.jump && !(s.held[role] & KEY.jump);
  if (b.g) b.co = COYOTE;
  else if (b.co) b.co--;
  if (pressed) b.jb = BUFFER;
  else if (b.jb) b.jb--;
  b.br = bits & KEY.brace && b.g ? 1 : 0;
  b.dir = b.br ? 0 : (bits & KEY.right ? 1 : 0) - (bits & KEY.left ? 1 : 0);
  let pace = 1;
  // Dragging someone on the rope is slow, and slower the heavier they are.
  if (tight && b.g && away(b, mate)) pace = Math.min(1, (DRAG_SPEED * 2 * who.mass) / (who.mass + WHO[role ? 0 : 1].mass));
  const want = b.dir * who.speed * pace;
  const under = b.g && b.on === -1 ? tileAt(w, Math.floor(b.x / T), Math.floor((b.y + 1) / T)) : '.';
  if (b.br) b.vx = 0;
  else if (!b.dir && !b.g) b.vx *= AIR_DRIFT;
  else b.vx += (want - b.vx) * (under === '~' ? 0.045 : who.grip);
  if (b.dir) b.face = b.dir;
  if (b.jb && b.co && !b.br) {
    b.vy = Math.min(b.vy, 0) * 0.5 - who.jump;
    b.jb = b.co = 0;
    b.jp = 1;
    b.g = 0;
  }
  if (b.jp && !(bits & KEY.jump) && b.vy < 0) {
    b.vy *= 0.5;
    b.jp = 0;
  }
  if (b.vy >= 0) b.jp = 0;
  s.held[role] = bits;
}

/** How much of the rope's pull each one takes: braced, or heavier, or walking away, and you hold. */
function shares(s: Sim): [number, number] {
  const [a, b] = s.p;
  const byMass: [number, number] = [0.25, 0.75];
  if (a.br && !b.br) return [0, 1];
  if (b.br && !a.br) return [1, 0];
  if (a.g && !b.g) return [0, 1];
  if (b.g && !a.g) return away(b, a) ? [1, 0] : byMass;
  if (a.g && b.g) {
    const aw = away(a, b);
    const bw = away(b, a);
    if (aw && !bw) return [0, 1];
    if (bw && !aw) return [1, 0];
  }
  return byMass;
}

function rope(s: Sim) {
  const [a, b] = s.p;
  const dx = b.x - a.x;
  const dy = middle(b, 1) - middle(a, 0);
  const far = Math.hypot(dx, dy);
  if (far < ROPE - 2 || !far) return;
  const [ux, uy] = [dx / far, dy / far];
  const apart = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy;
  // No more than this much further apart this step (less than nothing: they must come closer, but never in a jerk).
  const most = Math.max(-260, (ROPE - far) / DT);
  if (apart <= most) return;
  // Stretched: whoever should come is stuck on something, so both give.
  const [sa, sb] = far - ROPE > 6 ? [0.25, 0.75] : shares(s);
  const fix = apart - most;
  a.vx += ux * fix * sa;
  a.vy += uy * fix * sa;
  b.vx -= ux * fix * sb;
  b.vy -= uy * fix * sb;
}

/** Walking into a box pushes it: the heavier one slows down less. */
function push(a: Body, sa: Size, b: Body, sb: Size) {
  const ox = Math.min(a.x + sa.w / 2, b.x + sb.w / 2) - Math.max(a.x - sa.w / 2, b.x - sb.w / 2);
  const oy = Math.min(a.y, b.y) - Math.max(a.y - sa.h, b.y - sb.h);
  if (ox < -1 || oy < 10) return;
  const side = b.x >= a.x ? 1 : -1;
  const total = sa.mass + sb.mass;
  const [shA, shB] = a.br ? [0, 1] : [sb.mass / total, sa.mass / total];
  if ((a.vx - b.vx) * side > 0) a.vx = b.vx = a.vx * shB + b.vx * shA;
  const slide = Math.max(0, Math.min(ox, 8)) / DT / 3;
  a.vx -= side * slide * shA;
  b.vx += side * slide * shB;
}

/** One step. `bits` are what Noodle and Bean press. */
export function step(w: World, s: Sim, bits: readonly [number, number]) {
  s.n++;
  const tight = ropeLength(s) >= ROPE - 3 && !s.p[0].out && !s.p[1].out;
  const all: Body[] = [...s.p, ...s.c];
  for (const role of [0, 1] as const) {
    const b = s.p[role];
    if (b.out) {
      // On a balloon, up and over to where it lets go.
      const k = 1 / b.out;
      b.x += (b.ox - b.x) * k;
      b.y += (b.oy - b.y) * k;
      b.vx = b.vy = b.dir = b.br = 0;
      b.out--;
      b.g = b.out ? 0 : 1;
      s.held[role] = bits[role];
    } else control(w, s, role, bits[role], tight);
  }
  const live = all.map((b, i) => ({ b, i, size: sizeOf(i), x: b.x, y: b.y })).filter((m) => !m.b.out);
  for (const { b, i } of live) {
    if (i >= 2) b.vx = Math.abs(b.vx) <= 20 ? 0 : b.vx - Math.sign(b.vx) * 20;
    b.vy = Math.min(FALL_MAX, b.vy + GRAVITY * DT);
  }
  for (const m of live) {
    for (const o of live) if (o.i > m.i && o.i >= 2 && m.b.on !== o.i && o.b.on !== m.i) push(m.b, m.size, o.b, o.size);
  }
  if (!s.p[0].out && !s.p[1].out) rope(s);
  const walls = [0, 0];
  for (const m of live) {
    const was = m.b.vx;
    const hit = moveX(w, s, m.b, m.size, was * DT);
    if (hit && m.i < 2) walls[m.i] = Math.sign(was);
    m.b.g = 0;
    moveY(w, s, m.b, m.size, m.b.vy * DT);
  }
  stand(w, s, live);
  // Hanging under an edge with your mate up there: up the wall, and a scramble over the top.
  for (const role of [0, 1] as const) {
    const b = s.p[role];
    const mate = s.p[role ? 0 : 1];
    const side = walls[role] || (b.dir && !boxFree(w, s, b.x + b.dir * 2, b.y, WHO[role]) ? b.dir : 0);
    if (b.g || b.out || !side || side !== Math.sign(mate.x - b.x) || mate.y > b.y + 1.3 * T) continue;
    // Feet on the wall and a mate holding the rope (gripping the ground, or pulling): walks up it.
    const held = mate.g && !mate.out && (mate.br > 0 || (tight && away(mate, b)));
    if (held && (b.dir === side || tight)) b.vy = Math.min(b.vy, -75);
    else if (!tight) continue;
    const tx = Math.floor((b.x + side * (WHO[role].w / 2 + 4)) / T);
    const ty = Math.floor((b.y - 0.01) / T);
    const up = b.y - ty * T;
    if (!solidAt(w, s, tx, ty) || solidAt(w, s, tx, ty - 1) || up > T * 0.9 || !boxFree(w, s, b.x, ty * T - 1, WHO[role])) continue;
    b.vy = Math.min(b.vy, -Math.sqrt(2 * GRAVITY * (up + 7)));
    b.vx = side * 70;
  }
  touch(w, s, live);
}

interface Mover { b: Body; i: number; size: Size; x: number; y: number }

/** Who is standing on whom (or on a ferry), and carries them along. */
function stand(w: World, s: Sim, live: Mover[]) {
  const ferries = w.ferries.map((f, i) => {
    const [was, is] = [ferryX(f, s.n - 1), ferryX(f, s.n)];
    return { i: 100 + i, l: is, r: is + f.n * T, top: f.y * T, was: f.y * T, dx: is - was, vy: 0 };
  });
  const low = [...live].sort((a, b) => b.b.y - a.b.y || a.i - b.i);
  for (const m of low) {
    const b = m.b;
    const before = b.on;
    b.on = -1;
    const under = live.filter((o) => o !== m).map((o) => ({ i: o.i, l: o.b.x - o.size.w / 2, r: o.b.x + o.size.w / 2, top: o.b.y - o.size.h, was: o.y - o.size.h, dx: o.b.x - o.x, vy: o.b.vy }));
    for (const u of [...ferries, ...under]) {
      if (b.x + m.size.w / 2 <= u.l + 2 || b.x - m.size.w / 2 >= u.r - 2) continue;
      if (m.y > u.was + 4 || b.y < u.top - 1 || b.y > u.top + 16 || b.vy < u.vy) continue;
      if (before === u.i && u.dx && boxFree(w, s, b.x + u.dx, Math.min(b.y, u.top), m.size)) b.x += u.dx;
      if (!boxFree(w, s, b.x, u.top, m.size)) continue;
      b.y = u.top;
      b.vy = Math.min(0, u.vy);
      b.on = u.i;
      b.g = 1;
      break;
    }
  }
}

const overlaps = (b: Body, size: Size, x: number, y: number, r: number, d: number) => b.x + size.w / 2 > x && b.x - size.w / 2 < r && b.y > y && b.y - size.h < d;

/** Buttons, doors, springs, crumbly tiles, keys and beads. */
function touch(w: World, s: Sim, live: Mover[]) {
  const now = s.open.map(() => 0);
  w.buttons.forEach((k) => {
    const on = live.some((m) => (!k.heavy || m.i !== 1) && overlaps(m.b, m.size, k.x * T + 4, k.y * T + 20, (k.x + 1) * T - 4, (k.y + 1) * T));
    if (!on) return;
    now[k.room] |= 1 << k.group;
    if (k.sticky) s.stuck[k.room] |= 1 << k.group;
  });
  s.open = now.map((o, i) => {
    let is = o | s.stuck[i];
    const shut = s.open[i] & ~is;
    // A door never shuts on somebody.
    if (shut) {
      for (const m of live) {
        const letters = lettersIn(w, m.b, m.size, i);
        if (shut & 1 && letters.includes('D')) is |= 1;
        if (shut & 2 && letters.includes('E')) is |= 2;
      }
    }
    return is;
  });
  for (const m of live) {
    const b = m.b;
    const ty = Math.floor((b.y - 1) / T);
    for (let tx = Math.floor((b.x - m.size.w / 2 + 4) / T); tx <= Math.floor((b.x + m.size.w / 2 - 4) / T); tx++) {
      if (tileAt(w, tx, ty) === 'S' && b.vy >= 0 && b.y > ty * T + 14) {
        b.vy = -SPRING;
        b.jp = b.g = b.co = 0;
        b.on = -1;
      }
      if (b.g && b.on === -1 && tileAt(w, tx, ty + 1) === '%') crumb(w, s, tx, ty + 1);
    }
  }
  // A box pushed out of the front of its room goes back to where it was.
  w.crates.forEach(([x, y], i) => {
    const r = w.rooms[w.col[x]];
    if (s.c[i].x < (r.x0 + 2) * T) s.c[i] = newBody((x + 0.5) * T, (y + 1) * T);
  });
  if (s.crumbs.length) s.crumbs = s.crumbs.filter((k) => s.n - k[1] < CRUMBLE_BACK);
  for (const role of [0, 1] as const) {
    const b = s.p[role];
    if (b.out) continue;
    const size = WHO[role];
    w.keys.forEach(([x, y], i) => {
      if (s.keys[i] === -1 && overlaps(b, size, x * T, y * T - 8, (x + 1) * T, (y + 1) * T)) s.keys[i] = role;
      if (s.keys[i] === role && nearLock(w, b, size, i)) s.keys[i] = 9;
    });
    w.beads.forEach(([x, y], i) => {
      if (!(s.beads & (1 << i)) && overlaps(b, size, x * T + 3, y * T + 3, (x + 1) * T - 3, (y + 1) * T - 3)) s.beads |= 1 << i;
    });
  }
}

function lettersIn(w: World, b: Body, size: Size, room: number): string {
  let out = '';
  for (let ty = Math.floor((b.y - size.h) / T); ty <= Math.floor((b.y - 0.01) / T); ty++) {
    for (let tx = Math.floor((b.x - size.w / 2) / T); tx <= Math.floor((b.x + size.w / 2 - 0.01) / T); tx++) if (w.col[tx] === room) out += tileAt(w, tx, ty);
  }
  return out;
}
function nearLock(w: World, b: Body, size: Size, key: number): boolean {
  const ty = Math.floor((b.y - 1) / T);
  return [-1, 1].some((d) => {
    const tx = Math.floor((b.x + d * (size.w / 2 + 6)) / T);
    return tileAt(w, tx, ty) === 'L' && w.rooms[w.col[tx]].key === key;
  });
}

/** On spikes, or off the bottom. */
export function fallen(w: World, s: Sim, role: Role): boolean {
  const b = s.p[role];
  const size = WHO[role];
  if (b.out) return false;
  const room = w.rooms[w.col[Math.max(0, Math.min(w.w - 1, Math.floor(b.x / T)))]];
  if (b.y - size.h > room.low) return true;
  for (let ty = Math.floor((b.y - size.h) / T); ty <= Math.floor((b.y - 0.01) / T); ty++) {
    for (let tx = Math.floor((b.x - size.w / 2 + 8) / T); tx <= Math.floor((b.x + size.w / 2 - 8) / T); tx++) if (tileAt(w, tx, ty) === '^' && b.y > ty * T + 17) return true;
  }
  return false;
}

/** Puts a room's boxes, key and doors back as they were. */
export function resetRoom(w: World, s: Sim, room: number) {
  const r = w.rooms[room];
  // What is done stays done: a used key, and a box that holds a door open.
  for (const i of r.crates) if (!(r.buttons.length && s.open[room] & 1 && s.c[i].y > (w.crates[i][1] + 1) * T + 8)) s.c[i] = newBody((w.crates[i][0] + 0.5) * T, (w.crates[i][1] + 1) * T);
  if (r.key >= 0 && s.keys[r.key] !== 9) s.keys[r.key] = -1;
  s.crumbs = [];
}
