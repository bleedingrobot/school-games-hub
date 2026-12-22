/**
 * Magnet Mates' rules for the live match room (docs/game-guide/12-two-player-live.md). Each device runs its own mate's body
 * (physics.ts) and says where it is; the room works out everything the two share from that: plates, doors, batteries, coins,
 * how far each has got, falls and where they come back. A seat the computer plays has its body run here, by pilot.ts.
 */
import { BREAK, breakBoost, breakComputer, breakTick, breakWon, newBreak, READ_BREAK, type QuestionBreak } from '../duo/break';
import type { DuoBoost, DuoRules, Seat } from '../duo/types';
import { LEVELS, levelFor, RUSH, starsFor } from './levels';
import { actAt, Ground, launch, newBody, STEP_MS, type Body, type Mate } from './physics';
import { newPilot, think, type Pilot } from './pilot';
import type { Ctx, Level, V3 } from './types';

/** What a device says about its mate, in one number. */
export const F = { ground: 1, magnet: 2, hang: 4, gone: 8, safe: 16, fly: 32, out: 64, bot: 128 } as const;
export const MAX_BUBBLES = 6;
/** How long a mate floats back in a bubble after a fall. */
export const BACK_MS = 900;
/** After this many falls in one stage a pupil may float over it. */
export const FALLS_TO_FLOAT = 4;
/** Or once their mate has been over there this long. */
export const WAIT_TO_FLOAT_MS = 45_000;
const GOOD = 0.75;
const REACH = 1.05;

export interface Pick { lv: number; hat: number; say: boolean }

interface Seated {
  x: number; y: number; z: number; w: number;
  f: number;
  box: number;
  /** When the magnet went on. */
  since: number;
  /** Counts each time the room puts this mate somewhere; a device answers with it, so old places are ignored. */
  sp: number;
  at: V3;
  hub: number;
  safe: V3 | null;
  bubbles: number;
  falls: number;
  /** Falls in this stage, and time since the last hub. */
  here: number;
  hubMs: number;
  out: number;
  /** Thrown by a see-saw: counts up, with the speed. */
  fx: number;
  fv: V3;
  body: Body | null;
  pilot: Pilot | null;
  hat: number;
}

export interface MatesState {
  lv: number;
  seed: number;
  t: number;
  q: QuestionBreak | null;
  /** Question gates played. */
  gates: number;
  sig: number[];
  /** For a timed button: when it runs out. For a seat on a plate last tick: bit by seat. */
  until: number[];
  was: number[];
  acts: [number, number, number][];
  crumbles: number[];
  floods: number[];
  floodWait: number[];
  dances: number[];
  /** -1 where it was found, 0 or 1 carried by that seat, 9 in its socket. */
  items: number[];
  coins: number[];
  seats: [Seated, Seated];
  /** Mate Rush: time left. */
  left: number;
  /** After the finish, a moment to cheer. */
  done: number;
  random: number;
}

const grounds = new Map<string, Ground>();
/** The level a state is about, built once. */
export function groundOf(lv: number, seed: number): Ground {
  const key = lv === RUSH ? `r${seed}` : String(lv);
  let g = grounds.get(key);
  if (!g) {
    if (grounds.size > 8) grounds.clear();
    g = new Ground(levelFor(lv, seed));
    grounds.set(key, g);
  }
  return g;
}

const rnd = (s: MatesState) => {
  s.random = (s.random + 0x6d2b79f5) >>> 0;
  let t = s.random;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const hubSpot = (l: Level, hub: number, seat: Seat): V3 => {
  const h = l.hubs[Math.min(hub, l.hubs.length - 1)];
  return [h.x + (seat === 0 ? -1.5 : 1.5), h.y, h.back];
};

const num = (v: unknown, lo: number, hi: number, or = 0) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : or);
const whole = (v: unknown, lo: number, hi: number, or = 0) => Math.round(num(v, lo, hi, or));

function place(s: MatesState, l: Level, seat: Seat, at: V3) {
  const p = s.seats[seat];
  p.sp++;
  p.at = at;
  [p.x, p.y, p.z] = at;
  p.f = p.f & F.bot;
  p.box = -1;
  p.out = 0;
  if (p.body) {
    p.body = newBody(at);
    if (p.pilot) Object.assign(p.pilot, { i: 0, ms: 0, ph: 0, idle: 0 });
  }
  void l;
}

/** The two seats' part of `Ctx`, for the helper. */
export function ctxFor(s: MatesState, g: Ground, seat: Seat): Ctx {
  const me = s.seats[seat];
  const mate = s.seats[seat === 0 ? 1 : 0];
  const out = mate.out > 0;
  return {
    sig: (i) => s.sig[i] === 1,
    act: (i) => actAt(g.l, s, i),
    there: (box, ms) => g.there(s, box, ms),
    clear: (x, z, z2, y) => g.clear(s, x, z, z2, y),
    me: { x: me.x, y: me.y, z: me.z, hub: me.hub, ground: (me.f & F.ground) > 0, box: me.box, item: s.items.indexOf(seat) },
    mate: { x: mate.x, y: mate.y, z: mate.z, hub: mate.hub, ground: !out && (mate.f & F.ground) > 0, box: out ? -1 : mate.box, magnet: !out && (mate.f & F.magnet) > 0 },
    danceNext: (d) => s.dances[d],
  };
}

function fall(s: MatesState, l: Level, seat: Seat) {
  const p = s.seats[seat];
  if (p.out > 0) return;
  p.out = BACK_MS;
  p.falls++;
  p.here++;
  p.f = (p.f & F.bot) | F.out;
  if (p.pilot) p.pilot.fails++;
  const it = s.items.indexOf(seat);
  if (it >= 0) s.items[it] = -1;
  l.floods.forEach((f, i) => {
    if (f.stage === p.hub) {
      s.floods[i] = f.y0;
      s.floodWait[i] = 1800;
    }
  });
  if (!p.body && p.bubbles > 0 && p.safe) {
    p.bubbles--;
    p.at = p.safe;
  } else p.at = hubSpot(l, p.hub, seat);
}

/** Floats a mate over to the next hub. */
function float(s: MatesState, l: Level, seat: Seat) {
  const p = s.seats[seat];
  if (p.hub >= l.hubs.length - 1) return;
  reach(s, seat, p.hub + 1);
  place(s, l, seat, hubSpot(l, p.hub, seat));
}

function reach(s: MatesState, seat: Seat, hub: number) {
  const p = s.seats[seat];
  p.hub = hub;
  p.here = 0;
  p.hubMs = 0;
  p.safe = null;
  if (p.pilot) p.pilot = newPilot(hub);
}

export const mayFloat = (s: MatesState, seat: Seat): boolean => {
  const p = s.seats[seat];
  return p.here >= FALLS_TO_FLOAT || (p.hubMs > WAIT_TO_FLOAT_MS && s.seats[seat === 0 ? 1 : 0].hub > p.hub);
};

/** What a mate where it stands presses, picks up and reaches. */
function touch(s: MatesState, l: Level, seat: Seat, wasGround: boolean) {
  const p = s.seats[seat];
  if (p.out > 0) return;
  const ground = (p.f & F.ground) > 0;
  const near = (x: number, y: number, z: number, r: number) => Math.hypot(p.x - x, p.z - z) < r && Math.abs(p.y - y) < r + 0.4;
  if (ground) {
    for (let j = p.hub + 1; j <= Math.min(p.hub + 2, l.hubs.length - 1); j++) {
      const h = l.hubs[j];
      if (Math.abs(p.x - h.x) < h.w / 2 + 0.4 && Math.abs(p.z - h.z) < h.d / 2 - 0.8 && Math.abs(p.y - h.y) < 0.6) {
        reach(s, seat, j);
        break;
      }
    }
    const b = l.boxes[p.box];
    if (b?.crumble !== undefined) {
      const at = s.crumbles[b.crumble];
      if (at < 0 || s.t - at > 3200) s.crumbles[b.crumble] = s.t;
    }
    if (b && !wasGround) {
      for (const w of l.saws) {
        if (w.box !== p.box) continue;
        const mate = s.seats[seat === 0 ? 1 : 0];
        const end = (z: number) => (Math.abs(z - w.far[2]) < 2.2 ? 1 : Math.abs(z - w.near[2]) < 2.2 ? -1 : 0);
        // Landing on one end throws the mate off the other.
        if (seat !== w.seat && end(p.z) === -1 && mate.box === w.box && mate.f & F.ground && end(mate.z) === 1) {
          mate.fx++;
          mate.fv = w.v;
          mate.f &= ~F.ground;
          mate.box = -1;
          if (mate.body) launch(mate.body, w.v);
        }
      }
    }
  }
  l.coins.forEach((c, i) => {
    if (!s.coins[i] && Math.hypot(p.x - c[0], p.y + 0.8 - c[1], p.z - c[2]) < 1.5) s.coins[i] = 1;
  });
  l.items.forEach((it, i) => {
    if (it.seat !== seat) return;
    if (s.items[i] === -1 && near(it.x, it.y, it.z, 1.2)) s.items[i] = seat;
    else if (s.items[i] === seat && near(it.socket[0], it.socket[1], it.socket[2], 1.3)) s.items[i] = 9;
  });
}

/** Works the switches out from where everyone is, and starts what they start. */
function switches(s: MatesState, l: Level) {
  l.signals.forEach((g, i) => {
    let is = s.sig[i];
    switch (g.kind) {
      case 'plate':
      case 'button': {
        const p = s.seats[g.seat];
        const down = p.out <= 0 && (p.f & F.ground) > 0 && Math.hypot(p.x - g.x, p.z - g.z) < REACH && Math.abs(p.y - g.y) < 0.7;
        if (g.kind === 'plate') is = down ? 1 : 0;
        else if (g.ms) {
          if (down && !s.was[i]) s.until[i] = s.t + g.ms;
          is = s.t < s.until[i] ? 1 : 0;
        } else if (down) is = 1;
        s.was[i] = down ? 1 : 0;
        break;
      }
      case 'ever':
        if (s.sig[g.of]) is = 1;
        break;
      case 'at':
        if (s.seats[g.seat].hub >= g.hub) is = 1;
        break;
      case 'ride':
        is = s.seats[g.seat].box === g.box && s.seats[g.seat].out <= 0 ? 1 : 0;
        break;
      case 'gate':
        if (s.gates > g.gate) is = 1;
        break;
      case 'lock':
        if (s.items[g.item] === 9) is = 1;
        break;
      case 'dance': {
        const d = l.dances[g.dance];
        if (s.dances[g.dance] >= d.order.length) is = 1;
        break;
      }
    }
    if (is && !s.sig[i] && g.kind === 'plate') {
      l.dances.forEach((d, k) => {
        const pad = d.pads.indexOf(i);
        if (pad < 0 || s.dances[k] >= d.order.length) return;
        // The next in the order, or the last one again (no harm), or back to the start.
        if (d.order[s.dances[k]] === pad) s.dances[k]++;
        else if (d.order[s.dances[k] - 1] !== pad) s.dances[k] = d.order[0] === pad ? 1 : 0;
      });
    }
    s.sig[i] = is;
  });
  l.acts.forEach((a, i) => {
    const now = s.acts[i];
    const want = (a.latch && now[0]) || a.when.some((all) => all.every((n) => (n < 0 ? !s.sig[~n] : s.sig[n] === 1))) ? 1 : 0;
    if (want !== now[0]) s.acts[i] = [want, s.t, actAt(l, s, i)];
  });
}

function runComputer(s: MatesState, g: Ground, seat: Seat, ms: number) {
  const p = s.seats[seat];
  const b = p.body as Body;
  const pilot = p.pilot as Pilot;
  if (p.out > 0) return;
  const mateSeat = s.seats[seat === 0 ? 1 : 0];
  const mate: Mate = { x: mateSeat.x, y: mateSeat.y, z: mateSeat.z, magnet: mateSeat.out <= 0 && (mateSeat.f & F.magnet) > 0, since: mateSeat.since };
  const stage = g.l.stages[Math.min(p.hub, g.l.stages.length - 1)];
  // Two looks a tick: enough for a take-off right at an edge.
  let left = ms;
  while (left > 0.01 && !b.gone) {
    const part = Math.min(left, 1000 / 60 + 0.01);
    const at = s.t - left;
    const moving = { t: at, acts: s.acts, crumbles: s.crumbles, floods: s.floods };
    const c = ctxFor(s, g, seat);
    Object.assign(c.me, { x: b.x, y: b.y, z: b.z, ground: b.ground, box: b.box });
    const { move, stuck } = think(g, moving, pilot, b, seat, c, part);
    if (stuck) {
      b.gone = true;
      break;
    }
    for (let q = 0; q < part - 0.01; q += STEP_MS) {
      const h = Math.min(STEP_MS, part - q);
      g.step(moving, b, seat, move, h, at + q + h, stage.kill, stage.gravity, mate, () => {});
      move.jump = false;
    }
    left -= part;
  }
  [p.x, p.y, p.z, p.w, p.box] = [b.x, b.y, b.z, b.yaw, b.box];
  const magnet = b.held;
  if (magnet && !(p.f & F.magnet)) p.since = s.t;
  p.f = F.bot | (b.ground ? F.ground : 0) | (magnet ? F.magnet : 0) | (b.mag === 2 ? F.hang : 0) | (b.mag === 1 || b.mag === 3 ? F.fly : 0);
  if (b.gone) fall(s, g.l, seat);
  // Its mate went on without it (floated over), or this bit keeps beating it: float over too.
  if ((mateSeat.hub > p.hub && pilot.idle > 14_000) || pilot.fails >= 5) float(s, g.l, seat);
}

const seated = (l: Level, seat: Seat, bot: boolean, hat: number): Seated => {
  const at = hubSpot(l, 0, seat);
  return {
    x: at[0], y: at[1], z: at[2], w: 0, f: bot ? F.bot : 0, box: -1, since: 0, sp: 1, at, hub: 0, safe: null, bubbles: 1, falls: 0, here: 0, hubMs: 0, out: 0,
    fx: 0, fv: [0, 0, 0], body: bot ? newBody(at) : null, pilot: bot ? newPilot(0) : null, hat,
  };
};

const gateBreak = (s: MatesState) => newBreak([s.seats[0].body ? GOOD : null, s.seats[1].body ? GOOD : null]);

export const HATS_N = 11;
const RUSH_MS = 120_000;
/** Mate Rush: time won for the first stage both get over (0.3 s less each one after, down to 8 s), and for each point of a question gate. */
export const RUSH_STAGE_MS = 18_000;
export const RUSH_RIGHT_MS = 4000;

const rules: DuoRules<MatesState> = {
  id: 'mates',
  tickMs: 50,
  maxMessage: 300,
  readPick(raw, _seat, setup): Pick {
    const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const from = (setup && typeof setup === 'object' ? setup : {}) as Record<string, unknown>;
    return { lv: whole(r.lv ?? from.lv, 0, LEVELS.length, 1), hat: whole(r.hat, 0, HATS_N - 1), say: r.say === true };
  },
  start({ seed, picks, bots }) {
    const [a, b] = picks as [Pick, Pick];
    // The first seat says which level, or the other one if the first has gone.
    const lv = b.say && (!a.say || bots[0]) ? b.lv : a.lv;
    const l = groundOf(lv, seed).l;
    const s: MatesState = {
      lv, seed, t: 0, q: null, gates: 0, sig: l.signals.map(() => 0), until: l.signals.map(() => 0), was: l.signals.map(() => 0),
      acts: l.acts.map(() => [0, -100_000, 0]), crumbles: Array.from({ length: l.crumbles }, () => -1), floods: l.floods.map((f) => f.y0), floodWait: l.floods.map(() => 0),
      dances: l.dances.map(() => 0), items: l.items.map(() => -1), coins: l.coins.map(() => 0),
      seats: [seated(l, 0, bots[0], a.hat), seated(l, 1, bots[1], b.hat)], left: lv === RUSH ? RUSH_MS : 0, done: 0, random: seed >>> 0,
    };
    // Acts that start on (`~n`) are on from the first moment.
    switches(s, l);
    s.acts = s.acts.map(([is]) => [is, -100_000, 0]);
    s.q = gateBreak(s);
    return s;
  },
  input(s, seat, raw) {
    if (!raw || typeof raw !== 'object') return;
    const m = raw as Record<string, unknown>;
    const p = s.seats[seat];
    const l = groundOf(s.lv, s.seed).l;
    if (p.body || s.done) return;
    if (m.k === 'float') {
      if (!s.q && mayFloat(s, seat)) float(s, l, seat);
      return;
    }
    if (m.n !== p.sp || p.out > 0 || s.q || !Array.isArray(m.p) || m.p.length !== 3 || !m.p.every((v) => typeof v === 'number' && Number.isFinite(v))) return;
    const f = whole(m.f, 0, 63);
    const was = (p.f & F.ground) > 0;
    p.x = num(m.p[0], -20_000, 20_000) / 100;
    p.y = num(m.p[1], -20_000, 40_000) / 100;
    p.z = num(m.p[2], -5000, 300_000) / 100;
    p.w = num(m.w, -400, 400) / 100;
    p.box = whole(m.b, -1, l.boxes.length - 1, -1);
    if (f & F.magnet && !(p.f & F.magnet)) p.since = s.t;
    p.f = f & ~(F.gone | F.safe);
    if (f & F.gone) return fall(s, l, seat);
    if (f & F.safe) p.safe = [p.x, p.y, p.z];
    touch(s, l, seat, was);
  },
  boost(s, seat, b: DuoBoost) {
    if (s.q && !s.seats[seat].body) breakBoost(s.q, seat, b, READ_BREAK);
    else if (b.right) s.seats[seat].bubbles = Math.min(MAX_BUBBLES, s.seats[seat].bubbles + 2);
  },
  computer(s, seat, on) {
    const l = groundOf(s.lv, s.seed).l;
    const p = s.seats[seat];
    if (s.q) breakComputer(s.q, seat, on ? GOOD : null);
    if (on) {
      p.body = newBody(hubSpot(l, p.hub, seat));
      p.pilot = newPilot(p.hub);
      p.f = F.bot;
      place(s, l, seat, hubSpot(l, p.hub, seat));
    } else {
      const stand = p.body && p.body.ground && p.box >= 0 && !l.boxes[p.box].moves;
      const at: V3 = stand ? [p.x, p.y, p.z] : hubSpot(l, p.hub, seat);
      p.body = p.pilot = null;
      p.f = 0;
      place(s, l, seat, at);
    }
  },
  tick(s, ms) {
    const g = groundOf(s.lv, s.seed);
    const l = g.l;
    if (s.done) {
      s.done += ms;
      return;
    }
    if (s.q) {
      // The computer doesn't keep a pupil waiting once they have done theirs.
      for (const me of [0, 1] as const) {
        const c = s.q.computer[me];
        const pupil = me === 0 ? 1 : 0;
        if (c && !s.q.computer[pupil] && s.q.answered[pupil] >= BREAK.each) c.at = Math.min(c.at, s.q.ms + 400);
      }
      if (!breakTick(s.q, ms, () => rnd(s))) return;
      for (const me of [0, 1] as const) {
        const won = breakWon(s.q, me);
        s.seats[me].bubbles = Math.min(MAX_BUBBLES, s.seats[me].bubbles + won);
        if (s.lv === RUSH) s.left += won * RUSH_RIGHT_MS;
      }
      s.q = null;
      s.gates++;
    }
    s.t += ms;
    for (const me of [0, 1] as const) {
      const p = s.seats[me];
      p.hubMs += ms;
      if (p.out > 0) {
        p.out -= ms;
        if (p.out <= 0) place(s, l, me, p.at);
      }
    }
    const before = Math.min(s.seats[0].hub, s.seats[1].hub);
    for (const me of [0, 1] as const) {
      const p = s.seats[me];
      const was = (p.f & F.ground) > 0;
      if (p.body) runComputer(s, g, me, ms);
      touch(s, l, me, was || !p.body);
    }
    switches(s, l);
    l.floods.forEach((f, i) => {
      s.floodWait[i] = Math.max(0, s.floodWait[i] - ms);
      const climbing = s.seats.some((p) => p.hub === f.stage && p.z > f.from && p.out <= 0);
      if (s.seats.every((p) => p.hub > f.stage)) s.floods[i] = Math.max(f.y0, s.floods[i] - ms * 0.006);
      else if (climbing && !s.floodWait[i]) s.floods[i] = Math.min(f.y1, s.floods[i] + (f.speed * ms) / 1000);
    });
    const both = Math.min(s.seats[0].hub, s.seats[1].hub);
    if (s.lv === RUSH) {
      if (both > before) s.left += Math.max(8000, RUSH_STAGE_MS - both * 300);
      s.left -= ms;
      if (s.left <= 0) s.done = 1;
    }
    if (both >= l.hubs.length - 1) s.done = 1;
    else if (s.gates < l.gates.length && both >= l.gates[s.gates] && s.seats.every((p) => p.out <= 0)) s.q = gateBreak(s);
  },
  view(s, seat) {
    return viewOf(s, seat);
  },
  over(s) {
    if (s.done < 1800) return null;
    const stages = Math.min(s.seats[0].hub, s.seats[1].hub);
    if (s.lv === RUSH) return { winner: null, add: [{ rushes: 1 }, { rushes: 1 }], best: [{ rush: stages }, { rush: stages }] };
    const bolts = s.coins.reduce((n, c) => n + c, 0);
    const stars = starsFor(s.lv, bolts, s.t);
    const add = { levels: 1, bolts, stars, ...(s.lv % 6 === 0 ? { big: 1 } : {}) };
    return { winner: null, add: [add, { ...add }], best: [{ level: s.lv }, { level: s.lv }] };
  },
};
export default rules;

// ------------------------------------------------------------------ what is sent

/** One mate as sent: x, y, z in cm, facing in hundredths, flags, places, hub, bubbles, magnet since, see-saw throws, hat. */
export type SeatSent = [number, number, number, number, number, number, number, number, number, number, number];

export interface MatesView {
  lv: number;
  sd: number;
  t: number;
  s: [SeatSent, SeatSent];
  /** Which signals and acts are on, as strings of 0 and 1 (hex-packed); acts still moving say since when and from where. */
  g: string;
  a: string;
  m?: [number, number, number][];
  c?: [number, number][];
  l?: number[];
  d?: number[];
  i?: number[];
  /** Golden bolts got, a bit each. */
  k: number;
  q?: { ms: number; ans: [number, number]; won: [number, number] };
  /** Mate Rush: ms left. */
  r?: number;
  /** I may float over this stage. */
  fl?: 1;
  end?: 1;
  /** My place after a fall (for the seat it is sent to), and the throw. */
  at: V3;
  fv?: V3;
}

const pack = (bits: number[]) => {
  let out = '';
  for (let i = 0; i < bits.length; i += 4) out += ((bits[i] ? 1 : 0) | (bits[i + 1] ? 2 : 0) | (bits[i + 2] ? 4 : 0) | (bits[i + 3] ? 8 : 0)).toString(16);
  return out;
};
export const unpack = (text: string, n: number) => Array.from({ length: n }, (_, i) => (parseInt(text[i >> 2] ?? '0', 16) >> (i & 3)) & 1);

const cm = (v: number) => Math.round(v * 100);

export function viewOf(s: MatesState, seat: Seat): MatesView {
  const l = groundOf(s.lv, s.seed).l;
  const moving: [number, number, number][] = [];
  s.acts.forEach(([, at, v], i) => {
    if (s.t - at < l.acts[i].ms + 400) moving.push([i, Math.round(at), Math.round(v * 100) / 100]);
  });
  const falling: [number, number][] = [];
  s.crumbles.forEach((at, i) => {
    if (at >= 0 && s.t - at < 3600) falling.push([i, Math.round(at)]);
  });
  const sent = (p: Seated): SeatSent => [cm(p.x), cm(p.y), cm(p.z), Math.round(p.w * 100), p.f, p.sp, p.hub, p.bubbles, p.f & F.magnet ? Math.round(p.since) : 0, p.fx, p.hat];
  const me = s.seats[seat];
  return {
    lv: s.lv, sd: s.seed, t: Math.round(s.t), s: [sent(s.seats[0]), sent(s.seats[1])], g: pack(s.sig), a: pack(s.acts.map((a) => a[0])),
    ...(moving.length ? { m: moving } : {}), ...(falling.length ? { c: falling } : {}),
    ...(l.floods.length ? { l: s.floods.map((y) => Math.round(y * 100) / 100) } : {}),
    ...(l.dances.length ? { d: s.dances } : {}), ...(l.items.length ? { i: s.items } : {}),
    k: s.coins.reduce((n, c, i) => n | (c << i), 0),
    ...(s.q ? { q: { ms: Math.floor(s.q.ms / 1000) * 1000, ans: s.q.answered, won: [breakWon(s.q, 0), breakWon(s.q, 1)] as [number, number] } } : {}),
    ...(s.lv === RUSH ? { r: Math.max(0, Math.round(s.left / 100) * 100) } : {}),
    ...(mayFloat(s, seat) ? { fl: 1 as const } : {}), ...(s.done ? { end: 1 as const } : {}),
    at: me.at.map((v) => Math.round(v * 100) / 100) as V3, ...(me.fx ? { fv: me.fv } : {}),
  };
}
