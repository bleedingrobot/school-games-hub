/**
 * The computer's Noodle or Bean (docs/TIED-PLAN.md "The helper"): what it presses now, worked out afresh each step from where
 * everyone is, so it can be with a pupil who does things in any order, or take over half way. It knows each kind of room.
 */
import { beat, BEAT, BEAT_ON, boxFree, FERRY_WAIT, ferryX, middle, ROPE, solidAt, T, tileAt, WHO } from './physics';
import { KEY, type Body, type Role, type Room, type Sim, type World } from './types';

const { left: L, right: R, jump: J, brace: B } = KEY;

class Mind {
  me: Body;
  mate: Body;
  r: Room;
  constructor(readonly w: World, readonly s: Sim, readonly role: Role, readonly room: number) {
    this.me = s.p[role];
    this.mate = s.p[role ? 0 : 1];
    this.r = w.rooms[room];
  }
  get far() {
    return Math.hypot(this.me.x - this.mate.x, middle(this.me, this.role) - middle(this.mate, this.role ? 0 : 1));
  }
  /** The middle of a column. */
  x(col: number) {
    return (col + 0.5) * T;
  }
  mark(n: string) {
    return this.x(this.r.marks[n][0]);
  }
  get open() {
    return this.s.open[this.room];
  }
  /** Presses jump afresh, or holds it on the way up. */
  hop(): number {
    if (this.me.g) return this.s.held[this.role] & J ? 0 : J;
    return this.me.vy < 0 ? J : 0;
  }
  toward(x: number, close = 5): number {
    const d = x - this.me.x;
    // Ease up in time on slippery ground.
    const slide = this.me.g && tileAt(this.w, Math.floor(this.me.x / T), Math.floor((this.me.y + 1) / T)) === '~' ? this.me.vx * 0.33 : this.me.vx * 0.03;
    if (Math.abs(d) < close && Math.abs(this.me.vx) < 25) return 0;
    const e = d - slide;
    return Math.abs(e) < close * 0.6 ? 0 : e > 0 ? R : L;
  }
  /** Is there something to stand on under that x, not too far down? */
  floorAt(x: number): boolean {
    const { w, s, me } = this;
    const tx = Math.floor(x / T);
    const ty = Math.floor((me.y + 1) / T);
    for (let y = ty; y < ty + 7 && y * T < this.w.rooms[w.col[Math.max(0, Math.min(w.w - 1, tx))]].low; y++) {
      if (tileAt(w, tx, y) === '^') return false;
      if (solidAt(w, s, tx, y) || tileAt(w, tx, y) === '=') return true;
    }
    if (s.c.some((c) => Math.abs(c.x - x) < 16 && c.y - T >= me.y - 4)) return true;
    return w.ferries.some((f) => x > ferryX(f, s.n) + 4 && x < ferryX(f, s.n) + f.n * T - 4 && f.y * T >= me.y - 4);
  }
  /** Over a hole: nothing to land on below. */
  pit(b: Body): boolean {
    const tx = Math.floor(b.x / T);
    for (let y = Math.floor(b.y / T); y * T < this.r.low; y++) {
      if (tileAt(this.w, tx, y) === '^') return true;
      if (solidAt(this.w, this.s, tx, y)) return false;
    }
    return true;
  }
  /** In the air: comes down on something. */
  land(to: number, d: number): number {
    const { me } = this;
    const up = me.vy < 0 && me.jp ? J : 0;
    // Where I would be once back at this height (or already on the way down).
    const t = Math.max(0, (-2 * me.vy) / 900) + 0.12;
    if (me.vy < -120 || this.floorAt(me.x + me.vx * t) || !this.floorAt(me.x)) return to | up;
    return (me.vx * d > 25 ? (d > 0 ? L : R) : 0) | up;
  }
  /** Walks to an x, jumping what is in the way. `pace`: waits for a mate who is behind. */
  go(x: number, pace = true, close = 5): number {
    const { w, s, me, mate, role } = this;
    const size = WHO[role];
    let to = this.toward(x, close);
    if (!to) return 0;
    const d = to === R ? 1 : -1;
    if (!me.g) return this.land(to, d);
    const lagging = (me.x - mate.x) * d;
    if (pace && lagging > 0 && this.far > 4.4 * T) return 0;
    const front = me.x + d * (size.w / 2);
    // Something to climb: a wall, a box or a step.
    const near = front + d * 9;
    const row = Math.floor((me.y - 1) / T);
    const wall = !boxFree(w, s, me.x + d * 9, me.y, size);
    const box = s.c.some((c) => (c.x - me.x) * d > 0 && Math.abs(c.x - near) < 16 && c.y > me.y - size.h && c.y - T < me.y - 6);
    if (wall || box) {
      const tx = Math.floor(near / T);
      let up = 0;
      while (up < 4 && (solidAt(w, s, tx, row - up) || (box && up === 0))) up++;
      if (up <= (role ? 2 : 1)) return to | this.hop();
      return to;
    }
    // Spikes ahead, or no floor.
    const spike = tileAt(w, Math.floor((front + d * 3) / T), row) === '^';
    const edge = !this.floorAt(me.x + d * (size.w / 2 + 2));
    if (spike || edge) {
      if (lagging > 0 && this.far > 3 * T && pace) return 0;
      return to | this.hop();
    }
    to |= 0;
    return to;
  }
  get end() {
    return this.x(this.r.x1 + (this.role ? 2 : 1));
  }
  on() {
    return this.go(this.end);
  }
  /** Hangs on by walking away, but not off the world. */
  haul(d: 1 | -1, limit: number) {
    if ((limit - this.me.x) * d <= 0) return B;
    return this.go(limit, false);
  }
}

type Policy = (m: Mind) => number;

/** Bean gets on Noodle's head: from the side Bean is on. */
function climb(m: Mind): number {
  const { me, mate } = m;
  if (me.on === 0) return Math.abs(me.x - mate.x) > 9 ? m.toward(mate.x, 6) : J & m.hop();
  if (!me.g) return (Math.abs(mate.x - me.x) < 3 ? 0 : mate.x > me.x ? R : L) | (me.vy < 0 && me.jp ? J : 0);
  const side = me.x > mate.x && boxFree(m.w, m.s, mate.x + 1.2 * T, me.y, WHO[1]) ? 1 : -1;
  const from = mate.x + side * 1.15 * T;
  if (Math.abs(me.x - from) > 7) return m.go(from, false);
  return Math.abs(me.vx) < 60 ? m.hop() | (side < 0 ? R : L) : 0;
}

const walk: Policy = (m) => m.on();

const boost: Policy = (m) => {
  const { me, mate, w, r } = m;
  const at = r.marks['1'];
  const wall = (at[0] + 1) * T;
  let top = at[1];
  while (w.rows[top][at[0] + 1] !== '.') top--;
  const ledge = (top + 1) * T;
  const high = at[1] - top;
  const up = (b: Body) => b.x > wall && b.y <= ledge + 6;
  if (up(me)) {
    if (up(mate) && mate.g) return m.on();
    if (m.role) return m.haul(1, m.x(r.x1 + 3));
    return Math.abs(me.x - wall - 1.5 * T) < 0.6 * T ? B : m.go(wall + 1.5 * T, false);
  }
  if (up(mate)) return m.role && me.g && me.x > wall - 20 ? R | m.hop() : m.go(m.end, false) | (me.g ? 0 : R);
  if (!m.role) return m.go(m.mark('1') + 1);
  // Bean, going up.
  if (high <= 2) return m.go(wall + T);
  if (me.on === 0) return m.hop() | R;
  if (!me.g && me.y < mate.y - WHO[0].h - 4 && me.x > mate.x - 12) return R | (me.vy < 0 ? J : 0);
  if (mate.g && Math.abs(mate.x - m.mark('1')) < 1.9 * T) return climb(m);
  return m.go(m.mark('1') - 1.5 * T);
};

/** Letters of that door (or bridge) in the room: its columns and rows. */
function span(m: Mind, letter: string): [number, number] {
  let a = 1e9;
  let b = -1;
  for (let x = m.r.x0; x < m.r.x1; x++) if (m.w.rows.some((row) => row[x] === letter)) [a, b] = [Math.min(a, x), x];
  return [a * T, (b + 1) * T];
}

const squeeze: Policy = (m) => {
  const [, to] = span(m, 'D');
  const button = m.x(m.w.buttons[m.r.buttons[0]].x);
  const past = (b: Body) => b.x > to + 0.6 * T;
  if (m.role) return past(m.mate) ? m.on() : m.go(button);
  if (past(m.me)) return m.on();
  return m.open & 1 ? m.go(m.end, false) : m.go(m.mark('1'));
};

const doors: Policy = (m) => {
  const { me, mate, r, w } = m;
  const bridge = r.kind === 'bridge';
  const [from, to] = span(m, bridge ? 'B' : 'D');
  const [k1, k2] = r.buttons.map((i) => m.x(w.buttons[i].x));
  const heavy = w.buttons[r.buttons[0]].heavy;
  const past = (b: Body) => b.x > to + (bridge ? 0.3 : 0.5) * T;
  const inside = (b: Body) => b.x > from - 0.4 * T && !past(b);
  if (past(me)) return past(mate) ? m.on() : m.go(k2);
  const stop = from - (bridge ? 0.7 : 0.8) * T;
  if (past(mate)) return m.open & 1 || inside(me) ? m.go(m.end, false) : m.go(stop, false);
  const holding = Math.abs(mate.x - k1) < 0.8 * T;
  const holder = heavy ? !m.role : holding ? false : mate.x > k1 + 0.8 * T ? true : !m.role;
  // Both on the button: Bean goes.
  const both = holding && Math.abs(me.x - k1) < 0.8 * T;
  if (holder || (both && !m.role)) return m.go(k1);
  if (inside(me) || (m.open & 1 && holding)) return m.go(m.end, false);
  return m.go(heavy || holding ? stop - (bridge ? 0.6 * T : 0) : stop - 1.2 * T);
};

const swing: Policy = (m) => {
  const { me, mate, r, w } = m;
  // The gap: the columns with no floor beside the room's first floor.
  let a = r.x0;
  while (w.rows[r.floor][a] === '#') a++;
  let b = a;
  while (w.rows[r.floor][b] !== '#') b++;
  const [from, to] = [a * T, b * T];
  const over = (p: Body) => p.x > to && p.y <= r.floor * T + 4;
  if (m.role) {
    if (over(me)) {
      if (over(mate) && mate.g) return m.on();
      if (mate.g && mate.x < from + 12) return m.go(to + 1.1 * T, false);
      return m.haul(1, m.x(r.x1 + 3));
    }
    if (!me.g) return R | (me.vy < 0 ? J : 0);
    return mate.x > from - 2.2 * T && mate.g ? m.go(m.end, false) : m.go(from - 1.2 * T);
  }
  if (over(me)) return m.on();
  if (!me.g) return R | (me.vy < 0 && me.jp ? J : 0);
  // Bean is over and holding: jump, and let the rope do the rest.
  if (over(mate) && mate.g && (mate.br || mate.dir > 0 || mate.x > to + 0.9 * T)) return m.go(m.end, false);
  return m.go(from - 0.7 * T);
};

const dangle: Policy = (m) => {
  const { me, mate, r, w, s } = m;
  const holds: Role = r.marks['1'] ? 0 : 1;
  const [kx] = w.keys[r.key];
  const key = s.keys[r.key];
  const spot = m.mark(holds ? '2' : '1');
  const edge = kx * T - (w.rows[r.floor][kx - 1] === '#' ? 0 : T);
  const floor = r.floor * T;
  const down = (b: Body) => b.y > floor + 6;
  if (key === 9) return m.on();
  if (down(me)) {
    if (key === m.role) return L;
    return m.role === holds ? L : m.toward(m.x(kx), 4);
  }
  if (key === m.role) return m.go(m.end, false);
  if (m.role === holds) {
    // Holding, then pulling up.
    if (key === -1) {
      if (Math.abs(me.x - spot) > 0.7 * T && !down(mate)) return m.go(spot);
      return down(mate) || mate.x > edge - 1.6 * T ? B : 0;
    }
    if (down(mate)) return m.haul(-1, m.x(r.x0 - 2));
    return m.on();
  }
  if (down(mate)) return m.haul(-1, m.x(r.x0 - 2));
  const held = Math.abs(mate.x - spot) < 1.5 * T && mate.g && (holds === 0 || mate.br > 0 || Math.abs(me.x - edge) > T);
  if (key === -1 && held) {
    if (me.x < edge - 1.1 * T && me.g) return m.go(edge - 0.8 * T, false);
    if (holds && !mate.br && me.g) return 0;
    return me.g ? R : m.toward(m.x(kx), 4);
  }
  return m.go(edge - 1.1 * T);
};

const crate: Policy = (m) => {
  const { me, mate, r, s, w } = m;
  if (m.open & 1) return m.on();
  const c = s.c[r.crates[0]];
  const hole = m.x(w.buttons[r.buttons[0]].x);
  if (m.role) return m.go(Math.min(c.x - 2.6 * T, mate.x - 1.2 * T, hole - 3 * T));
  if (c.x > hole + 4) return me.x < c.x ? m.go(c.x + 1.5 * T, false) : L;
  if (me.x > c.x - 20) return m.go(c.x - 1.4 * T, false);
  return m.far > 5.2 * T && me.x > mate.x ? 0 : R;
};

const stairs: Policy = (m) => {
  const { me, mate, r, s, w } = m;
  const c = s.c[r.crates[0]];
  let wx = Math.floor(w.crates[r.crates[0]][0]) + 1;
  const row = r.floor - 1;
  while (w.rows[row][wx] !== '#') wx++;
  const wall = wx * T;
  const ledge = (r.floor - 2) * T;
  const up = (b: Body) => b.x > wall - 4 && b.y <= ledge + 6;
  const ready = c.x > wall - 30;
  if (up(me)) return up(mate) && mate.g ? m.on() : m.role ? m.haul(1, m.x(r.x1 + 3)) : m.go(wall + 2 * T, false);
  if (up(mate)) return m.go(m.end, false);
  if (m.role) return ready && mate.x > c.x - 2.5 * T ? m.go(wall + T, false) : m.go(Math.min(c.x - 2.6 * T, mate.x - 1.2 * T));
  if (ready) return m.go(m.end, false);
  if (me.on >= 2 || (!me.g && me.x > c.x - 20)) return L;
  if (me.x > c.x - 20) return m.go(c.x - 1.4 * T, false);
  return m.far > 5.2 * T && me.x > mate.x ? 0 : R;
};

const ride: Policy = (m) => {
  const { me, mate, r, s, w } = m;
  const f = w.ferries[r.ferry];
  const x = ferryX(f, s.n);
  const [from, to] = [f.x0 * T, f.x1 * T];
  const id = 100 + r.ferry;
  const mid = x + (f.n * T) / 2 + (m.role ? 0.55 : -0.55) * T;
  if (me.x > to && me.g) return m.on();
  const round = s.n % (2 * ((f.x1 - f.x0 - f.n) * T + FERRY_WAIT));
  if (me.on === id) {
    if (x + f.n * T > to - 5) return m.go(m.end, false);
    // Waiting for a mate who hasn't got on: step back off if the ferry is about to go.
    if (mate.on !== id && mate.x < from && x < from + 3 && FERRY_WAIT - round < 8 && FERRY_WAIT - round > 0) return m.go(from - T, false);
    return m.toward(mid, 6);
  }
  if (!me.g) return m.toward(mate.on === id || x + f.n * T < to - 5 ? mid : m.end, 4) | (me.vy < 0 && me.jp ? J : 0);
  if (me.x < from) {
    const here = x < from + 3 && round < FERRY_WAIT;
    if ((here && FERRY_WAIT - round > 45 && mate.x > from - 2.8 * T) || (mate.on === id && x < from + 2 * T)) return m.go(mid, false);
    return m.go(from - (m.role ? 0.6 : 1.5) * T);
  }
  return m.on();
};

const spring: Policy = (m) => {
  const { me, mate, r, w } = m;
  // The next spring from where I am, and the ledge beside it.
  let sx = -1;
  let sy = 0;
  for (let y = 0; y < w.h; y++) for (let x = r.x0; x < r.x1; x++) if (w.rows[y][x] === 'S' && (sx < 0 || (m.role && x > sx))) [sx, sy] = [x, y];
  let wx = sx;
  while (w.rows[sy][wx] !== '#') wx++;
  let top = sy;
  while (w.rows[top][wx] !== '.') top--;
  const ledge = (top + 1) * T;
  const up = (b: Body) => b.y <= ledge + 4 && b.x > wx * T - 10;
  if (up(me)) {
    if (up(mate)) return m.on();
    // Room for the other one to land; Bean holds on, in case.
    return m.haul(1, m.x(wx + 3)) === B ? (m.far > 5.3 * T && m.role ? R : 0) : m.go(m.x(wx + 3), false);
  }
  if (!me.g) return me.y < ledge + 2 ? R : me.vy < 0 && me.x > sx * T - 20 ? (me.x < wx * T - WHO[m.role].w / 2 - 3 ? R : 0) : m.toward(m.x(sx), 4);
  return m.go(m.x(sx), true, 3);
};

const perch: Policy = (m) => {
  const { me, mate, r, w } = m;
  const k = w.buttons[r.buttons[0]];
  const shelf = (k.y + 1) * T;
  if (m.open & 1) return me.y <= shelf + 4 && me.g ? m.go(m.end, false) : m.on();
  const spot = m.mark('1');
  if (!m.role) return m.go(spot);
  if (me.y <= shelf + 4 && me.g) return m.go(m.x(k.x), false);
  if (me.on === 0) return m.hop();
  if (!me.g && me.y < mate.y - WHO[0].h - 0.78 * T) return m.toward(m.x(k.x), 5) | (me.vy < 0 ? J : 0);
  if (mate.g && Math.abs(mate.x - spot) < 1.4 * T) return climb(m);
  return m.go(spot - 1.5 * T);
};

const crumble: Policy = (m) => {
  const { me, mate, r, w } = m;
  let a = r.x0;
  while (w.rows[r.floor][a] !== '%') a++;
  const from = a * T;
  if (me.x < from - 0.7 * T && me.g) {
    const ok = Math.abs(mate.x - me.x) < 1.8 * T || mate.x > from;
    const whole = !m.s.crumbs.length;
    if (!ok || (!whole && mate.x < from)) return m.go(from - (m.role ? 0.8 : 1.7) * T);
  }
  return m.go(m.end, me.x > (r.x1 - 5) * T);
};

const beats: Policy = (m) => {
  const { me, mate, r, w, s } = m;
  const row = w.rows[r.floor];
  const here = Math.floor(me.x / T);
  let next = here;
  while (next < r.x1 && (row[next] === row[here] || (row[here] === '~' && row[next] === '#'))) next++;
  if (!me.g || next >= r.x1) return m.on();
  const c = row[next];
  const lip = next * T - WHO[m.role].w / 2 + 4;
  if (me.x < lip - 26) return m.go(lip - 20, me.x < (r.x0 + 6) * T);
  if (c === '#') return m.go(m.end, false);
  const b = beat(c === 'P' ? 0 : 1, s.n);
  // At the start, both go together.
  if (row[here] === '#' && Math.abs(mate.x - me.x) > 2 * T && mate.x < me.x) return 0;
  const fresh = row[here] === '#' ? b.left > BEAT_ON - 60 : b.left > 60;
  return b.on && fresh && BEAT ? m.go(next * T + 1.4 * T, false) : 0;
};

const lanes: Policy = (m) => {
  const { me, mate, r, w } = m;
  const [upper, lower] = r.buttons.map((i) => w.buttons[i]);
  const roof = (upper.y + 1) * T;
  const [d0, d1] = span(m, 'D');
  const [, e1] = span(m, 'E');
  if (m.role) {
    if (me.x > d1 + 8) return mate.x > e1 + 14 || mate.x > (r.x1 - 3) * T ? m.go(m.end, false) : m.go(m.x(lower.x), false);
    if (me.y <= roof + 4 || (me.y < r.floor * T - 4 && me.x < (r.x0 + 7) * T)) return me.x > (r.x0 + 6) * T ? m.go(m.x(r.x0 + 3), false) : L;
    return m.open & 1 ? m.go(m.x(lower.x), false) : m.go(d0 - 0.8 * T);
  }
  if (me.y > roof + 4 && me.x < upper.x * T) {
    // Up by the step.
    let step = r.x0;
    while (w.rows[r.floor - 1][step] !== '=') step++;
    if (!me.g) return me.y < roof + 3 || me.vy < 0 ? (me.y <= r.floor * T - T + 4 ? R : m.toward(m.x(step), 4)) | J : m.toward(m.x(step), 4);
    if (me.y <= (r.floor - 1) * T + 2) return m.hop() | R;
    return Math.abs(me.x - m.x(step)) < 6 ? m.hop() : m.go(m.x(step), true, 5);
  }
  // Bean is up here too: come along, so Bean can get back down to the tunnel.
  if (mate.y <= roof + 4 && mate.x < e1) return m.go(m.x(r.x0 + 7), false);
  if (me.x > e1) return m.go(m.end, me.x > (r.x1 - 3) * T);
  if (mate.x > d1 + 8 && (m.open & 2 || mate.x > m.x(lower.x) - 40)) return m.open & 2 ? m.go(m.end, false) : m.go(m.x(upper.x) + 3 * T, false);
  return m.go(m.x(upper.x));
};

const finish: Policy = (m) => {
  const x = m.w.rows[m.r.floor - 1].indexOf('G', m.r.x0);
  return m.go(m.x(x) + (m.role ? 14 : -14));
};

const POLICY: Record<Room['kind'], Policy> = {
  walk, boost, squeeze, doors, bridge: doors, swing, dangle, crate, stairs, ride, spring, perch, crumble, beat: beats, lanes, end: finish,
};

/** What the computer's player presses this step, in the room the two are working on. */
export function think(w: World, s: Sim, role: Role, room: number): number {
  const me = s.p[role];
  if (me.out) return 0;
  const m = new Mind(w, s, role, room);
  const mate = s.p[role ? 0 : 1];
  const drop = m.r.kind === 'dangle' && s.keys[m.r.key] !== 9;
  if (!drop && !mate.out) {
    // A mate over the edge on the rope: walk away to pull them up, or hold on if there is nowhere to go. And hanging: up the wall.
    const taut = m.far > ROPE - 0.9 * T;
    if (me.g && !mate.g && ((mate.y > me.y + 24 && (taut || m.pit(mate))) || (mate.y > me.y - 1.3 * T && Math.abs(mate.vx) < 4 && m.pit(mate)))) {
      if (mate.vy < -60) return me.dir && taut ? (me.dir > 0 ? R : L) : B;
      const d = me.x >= mate.x ? 1 : -1;
      return taut && m.floorAt(me.x + d * 24) ? (d > 0 ? R : L) : B;
    }
    if (!me.g && mate.g && ((me.y > mate.y + 24 && (taut || m.pit(me))) || (me.y > mate.y - 1.3 * T && Math.abs(me.vx) < 4 && m.pit(me)))) return mate.x > me.x ? R : L;
  }
  return POLICY[m.r.kind](m);
}
