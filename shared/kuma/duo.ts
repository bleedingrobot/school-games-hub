/**
 * Kuma & Tora's rules for the live match room (docs/game-guide/12-two-player-live.md). Each device runs its own animal's body
 * (physics.ts) and says where it is; the room works out everything the two share from that: pads, gates, rafts, lanterns, how
 * far each has got, falls and where they come back. A seat the computer plays has its body run here, by pilot.ts.
 */
import { BREAK, breakBoost, breakComputer, breakTick, breakWon, newBreak, type QuestionBreak } from '../duo/break';
import type { DuoBoost, DuoNumbers, DuoRules, Seat } from '../duo/types';
import { FLAG_W } from './build';
import { LEVELS, levelFor, starsFor, TREK } from './levels';
import { actAt, Ground, HOLD_MS, launch, newBody, PLANK_BACK_MS, SIZE, STEP_MS, type Body, type Mate, type Moving } from './physics';
import { newPilot, think, THINK_MS, type Pilot } from './pilot';
import { KUMA, TORA, type Ctx, type Level, type Seen, type Who } from './types';

/** What a device says about its animal, in one number. */
export const F = { ground: 1, ride: 2, dash: 4, gone: 8, safe: 16, stomp: 32, out: 64, bot: 128 } as const;
export const MAX_CHARMS = 6;
/** How long an animal takes to float back after a fall. */
export const BACK_MS = 900;
/** After this many falls in one stage a pupil may float over it. */
export const FALLS_TO_FLOAT = 4;
/** Or once their friend has been over there this long. */
export const WAIT_TO_FLOAT_MS = 45_000;
const GOOD = 0.75;
export const HATS_N = 11;
const TREK_MS = 150_000;
/** Lantern Trek: time won for the first stage both get over (a bit less each one after, down to the least), and for each point at a campfire. */
export const TREK_STAGE_MS = 24_000;
const TREK_LEAST_MS = 11_000;
export const TREK_RIGHT_MS = 4000;

/** `who`: the animal asked for (null: either). `say`: this seat chooses the level. */
export interface Pick { lv: number; hat: number; who: Who | null; say: boolean }

interface Seated {
  who: Who;
  x: number; y: number;
  face: number;
  f: number;
  block: number;
  /** Counts each time the room puts this animal somewhere; a device answers with it, so old places are ignored. */
  sp: number;
  at: [number, number];
  flag: number;
  safe: [number, number] | null;
  charms: number;
  falls: number;
  /** Falls in this stage, and time since the last flag. */
  here: number;
  flagMs: number;
  out: number;
  /** Kuma's stomps landed so far. */
  hits: number;
  /** Thrown by a see-saw: counts up, with the speed. */
  fx: number;
  fv: [number, number];
  body: Body | null;
  pilot: Pilot | null;
  hat: number;
}

export interface KumaState {
  lv: number;
  seed: number;
  m: Moving;
  q: QuestionBreak | null;
  /** Campfires had. */
  fires: number;
  sig: number[];
  /** For an act that holds on: when it was last wanted. */
  want: number[];
  orders: number[];
  lamps: number[];
  seats: [Seated, Seated];
  /** Lantern Trek: time left. */
  left: number;
  /** After the finish, a moment to cheer. */
  done: number;
  random: number;
}

const grounds = new Map<string, Ground>();
/** The level a state is about, built once. */
export function groundOf(lv: number, seed: number): Ground {
  const key = `${lv}:${seed}`;
  let g = grounds.get(key);
  if (!g) {
    if (grounds.size > 8) grounds.clear();
    g = new Ground(levelFor(lv, seed));
    grounds.set(key, g);
  }
  return g;
}

const rnd = (s: KumaState) => {
  s.random = (s.random + 0x6d2b79f5) >>> 0;
  let t = s.random;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const flagSpot = (l: Level, flag: number, who: Who): [number, number] => {
  const h = l.flags[Math.min(flag, l.flags.length - 1)];
  return [h.x + (who === KUMA ? -45 : 45), h.y];
};

const num = (v: unknown, lo: number, hi: number, or = 0) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : or);
const whole = (v: unknown, lo: number, hi: number, or = 0) => Math.round(num(v, lo, hi, or));
const other = (seat: Seat): Seat => (seat === 0 ? 1 : 0);

function place(s: KumaState, seat: Seat, at: [number, number]) {
  const p = s.seats[seat];
  p.sp++;
  p.at = at;
  [p.x, p.y] = at;
  p.f = p.f & F.bot;
  p.block = -1;
  p.out = 0;
  if (p.body) {
    p.body = newBody(at[0], at[1], p.hits);
    if (p.pilot) p.pilot = { ...newPilot(p.pilot.k, p.pilot.lamps), fails: p.pilot.fails };
  }
  // Nobody is carried along when Kuma is put somewhere else.
  const mate = s.seats[other(seat)];
  if (p.who === KUMA && mate.body?.ride) Object.assign(mate.body, { ride: false, noRide: 260, jumps: 1 });
}

const seen = (p: Seated): Seen => ({
  x: p.x, y: p.y, ground: p.out <= 0 && (p.f & F.ground) > 0, block: p.out > 0 ? -1 : p.block, ride: p.out <= 0 && (p.f & F.ride) > 0, out: p.out > 0, flag: p.flag,
});

/** What the computer's animal can see. */
export function ctxFor(s: KumaState, g: Ground, seat: Seat): Ctx {
  return {
    sig: (i) => s.sig[i] === 1,
    act: (i) => actAt(g.l, s.m, i),
    me: seen(s.seats[seat]),
    mate: seen(s.seats[other(seat)]),
    crate: (i) => s.m.crates[i][0],
    order: (i) => s.orders[i],
    lamp: (i) => s.lamps[i] === 1,
  };
}

/** Is that a place to come back to: firm ground with nothing nasty about? */
export function firm(l: Level, x: number, block: number): boolean {
  const b = l.blocks[block];
  if (!b || b.act !== undefined || b.solid !== undefined || b.gone !== undefined || b.slide || b.crumble !== undefined || b.crate !== undefined) return false;
  const inside = (z: { x0: number; x1: number }) => x > Math.min(z.x0, z.x1) - 40 && x < Math.max(z.x0, z.x1) + 40;
  return !l.waters.some(inside) && !l.thorns.some(inside) && !l.rollers.some(inside) && !l.winds.some(inside) && !l.drops.some((d) => Math.abs(d.x - x) < 80);
}

function fall(s: KumaState, l: Level, seat: Seat) {
  const p = s.seats[seat];
  if (p.out > 0) return;
  p.out = BACK_MS;
  p.falls++;
  p.here++;
  p.f = (p.f & F.bot) | F.out;
  if (p.pilot) p.pilot.fails++;
  if (!p.body && p.charms > 0 && p.safe) {
    p.charms--;
    p.at = p.safe;
  } else p.at = flagSpot(l, p.flag, p.who);
}

/** Floats an animal over to the next flag. */
function float(s: KumaState, l: Level, seat: Seat) {
  const p = s.seats[seat];
  if (p.flag >= l.flags.length - 1) return;
  reach(s, seat, p.flag + 1);
  place(s, seat, flagSpot(l, p.flag, p.who));
}

function reach(s: KumaState, seat: Seat, flag: number) {
  const p = s.seats[seat];
  p.flag = flag;
  p.here = 0;
  p.flagMs = 0;
  p.safe = null;
  if (p.pilot) p.pilot = newPilot(flag, p.pilot.lamps);
}

export const mayFloat = (s: KumaState, seat: Seat): boolean => {
  const p = s.seats[seat];
  return p.here >= FALLS_TO_FLOAT || (p.flagMs > WAIT_TO_FLOAT_MS && s.seats[other(seat)].flag > p.flag);
};

/** What an animal where it stands reaches and lights. */
function touch(s: KumaState, l: Level, seat: Seat) {
  const p = s.seats[seat];
  if (p.out > 0) return;
  const a = SIZE[p.who];
  if (p.f & F.ground || p.f & F.ride) {
    const foot = p.f & F.ride ? p.y - SIZE[KUMA].h : p.y;
    for (let j = p.flag + 1; j <= Math.min(p.flag + 2, l.flags.length - 1); j++) {
      const h = l.flags[j];
      if (Math.abs(p.x - h.x) < FLAG_W / 2 + 8 && Math.abs(foot - h.y) < 12) {
        reach(s, seat, j);
        break;
      }
    }
    const crumble = l.blocks[p.block]?.crumble;
    if (crumble !== undefined && !(l.blocks[p.block].light && p.who === TORA)) stepOn(s.m, crumble, p.who);
  }
  l.lamps.forEach((c, i) => {
    if (!s.lamps[i] && Math.abs(p.x - c[0]) < a.w / 2 + 26 && c[1] > p.y - 26 && c[1] < p.y + a.h + 26) s.lamps[i] = 1;
  });
}

/** A plank feels a foot. */
export function stepOn(m: Moving, crumble: number, who: Who) {
  const at = m.crumbles[crumble];
  const drops = m.t + HOLD_MS[who];
  if (at < 0 || m.t > at + PLANK_BACK_MS || (m.t < at && drops < at)) m.crumbles[crumble] = drops;
}

/** Kuma's stomp landed. */
function stomped(s: KumaState, l: Level, seat: Seat) {
  const p = s.seats[seat];
  l.signals.forEach((g, i) => {
    if (g.kind === 'stomp' && p.x > g.x0 - 8 && p.x < g.x1 + 8 && Math.abs(p.y - g.y) < 16) s.sig[i] = 1;
  });
  const mate = s.seats[other(seat)];
  for (const w of l.saws) {
    if (p.x < w.x0 || p.x > w.x1 || Math.abs(p.y - w.y) > 16) continue;
    if (mate.out > 0 || !(mate.f & F.ground) || mate.x < w.t0 || mate.x > w.t1 || Math.abs(mate.y - w.y) > 16) continue;
    mate.fx++;
    mate.fv = w.v;
    mate.f &= ~F.ground;
    mate.block = -1;
    if (mate.body) {
      launch(mate.body, w.v);
      if (mate.pilot) mate.pilot.script = null;
    }
  }
}

/** Works the switches out from where everyone is, and starts what they start. */
function switches(s: KumaState, l: Level) {
  const stands = (p: Seated, x0: number, x1: number, y: number) => p.out <= 0 && (p.f & F.ground) > 0 && p.x > x0 && p.x < x1 && Math.abs(p.y - y) < 14;
  l.signals.forEach((g, i) => {
    let is = s.sig[i];
    switch (g.kind) {
      case 'pad':
        is = s.seats.some((p) => (g.who === null || p.who === g.who) && stands(p, g.x0, g.x1, g.y)) ? 1 : 0;
        break;
      case 'lever':
        if (s.seats.some((p) => p.who === TORA && p.out <= 0 && !(p.f & F.ride) && Math.abs(p.x - g.x) < 40 && p.y > g.y - 14 && p.y < g.y + 44)) is = 1;
        break;
      case 'crate': {
        const c = s.m.crates[g.crate];
        is = c[0] > g.x0 && c[0] < g.x1 && Math.abs(c[1] - g.y) < 6 ? 1 : 0;
        break;
      }
      case 'on':
        is = s.seats.some((p) => p.who === g.who && p.out <= 0 && p.block === g.block) ? 1 : 0;
        break;
      case 'order':
        if (s.orders[g.order] >= l.orders[g.order].order.length) is = 1;
        break;
    }
    if (is && !s.sig[i] && g.kind === 'pad') {
      l.orders.forEach((o, k) => {
        const pad = o.pads.indexOf(i);
        if (pad < 0 || s.orders[k] >= o.order.length) return;
        // The next in the tune, or the last one again (no harm), or back to the start.
        if (o.order[s.orders[k]] === pad) s.orders[k]++;
        else if (o.order[s.orders[k] - 1] !== pad) s.orders[k] = o.order[0] === pad ? 1 : 0;
      });
    }
    s.sig[i] = is;
  });
  l.acts.forEach((a, i) => {
    const now = s.m.acts[i];
    const wanted = a.when.some((all) => all.every((n) => s.sig[n] === 1));
    if (wanted) s.want[i] = s.m.t;
    const is = (a.latch && now[0]) || wanted || (a.hold !== undefined && now[0] && s.m.t - s.want[i] < a.hold) ? 1 : 0;
    if (is !== now[0]) s.m.acts[i] = [is, s.m.t, actAt(l, s.m, i)];
  });
}

function runComputer(s: KumaState, g: Ground, seat: Seat, ms: number) {
  const p = s.seats[seat];
  const b = p.body as Body;
  const pilot = p.pilot as Pilot;
  if (p.out > 0) return;
  const mateSeat = s.seats[other(seat)];
  const mate: Mate = { x: mateSeat.x, y: mateSeat.y, face: mateSeat.face, out: mateSeat.out > 0 };
  const kill = g.l.stages[Math.min(p.flag, g.l.stages.length - 1)].kill;
  const t = s.m.t;
  const c = ctxFor(s, g, seat);
  let left = ms;
  while (left > 0.01 && !b.gone) {
    const part = Math.min(left, THINK_MS);
    s.m.t = t - left;
    Object.assign(c.me, { x: b.x, y: b.y, ground: b.ground, block: b.block, ride: b.ride });
    const mv = think(g, s.m, pilot, b, p.who, c, mate, kill);
    const hits = b.hits;
    for (let q = 0; q < part - 0.01; q += STEP_MS) {
      const h = Math.min(STEP_MS, part - q);
      s.m.t += h;
      g.step(s.m, b, p.who, mv, h, s.m.t, kill, mate, () => {});
      mv.jump = mv.power = false;
      const crumble = b.ground ? g.l.blocks[b.block]?.crumble : undefined;
      if (crumble !== undefined && !(g.l.blocks[b.block].light && p.who === TORA)) stepOn(s.m, crumble, p.who);
    }
    [p.x, p.y, p.block, p.face] = [b.x, b.y, b.block, b.face];
    p.f = F.bot | (b.ground ? F.ground : 0) | (b.ride ? F.ride : 0) | (b.dash > 0 ? F.dash : 0) | (b.stomp ? F.stomp : 0);
    if (b.hits !== hits) {
      p.hits = b.hits;
      stomped(s, g.l, seat);
    }
    left -= part;
  }
  s.m.t = t;
  if (b.gone) fall(s, g.l, seat);
  // Its friend went on without it (floated over), or this bit keeps beating it: float over too.
  if ((mateSeat.flag > p.flag && pilot.idle > 14_000) || pilot.fails >= 5) float(s, g.l, seat);
}

const seated = (l: Level, who: Who, bot: boolean, hat: number, lamps: boolean): Seated => {
  const at = flagSpot(l, 0, who);
  return {
    who, x: at[0], y: at[1], face: 1, f: bot ? F.bot : 0, block: -1, sp: 1, at, flag: 0, safe: null, charms: 1, falls: 0, here: 0, flagMs: 0, out: 0, hits: 0,
    fx: 0, fv: [0, 0], body: bot ? newBody(...at) : null, pilot: bot ? newPilot(0, lamps) : null, hat,
  };
};

const fireBreak = (s: KumaState) => newBreak([s.seats[0].body ? GOOD : null, s.seats[1].body ? GOOD : null]);

const rules: DuoRules<KumaState> = {
  id: 'kuma',
  tickMs: 50,
  maxMessage: 300,
  readPick(raw, _seat, setup): Pick {
    const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const from = (setup && typeof setup === 'object' ? setup : {}) as Record<string, unknown>;
    return { lv: whole(r.lv ?? from.lv, 0, LEVELS.length, 1), hat: whole(r.hat, 0, HATS_N - 1), who: r.who === 0 || r.who === 1 ? r.who : null, say: r.say === true };
  },
  start({ seed, picks, bots, setup }) {
    const [a, b] = picks as [Pick, Pick];
    // The first seat says which level, or the other one if the first has gone.
    const lv = b.say && (!a.say || bots[0]) ? b.lv : a.lv;
    const l = groundOf(lv, seed).l;
    // Each gets the animal they asked for; if both want the same one, the first seat does.
    const first: Who = a.who ?? (b.who === null ? KUMA : b.who === KUMA ? TORA : KUMA);
    // The computer goes for the lanterns too (unless a test says not to), so a pupil playing Kuma can win them all.
    const lamps = (setup as { lamps?: unknown } | null | undefined)?.lamps !== false;
    const s: KumaState = {
      lv, seed, m: { t: 0, acts: l.acts.map(() => [0, -100_000, 0]), crumbles: Array.from({ length: l.crumbles }, () => -1), crates: l.crates.map(([x, y]) => [x, y, 0]) },
      q: null, fires: 0, sig: l.signals.map(() => 0), want: l.acts.map(() => -100_000), orders: l.orders.map(() => 0), lamps: l.lamps.map(() => 0),
      seats: [seated(l, first, bots[0], a.hat, lamps), seated(l, first === KUMA ? TORA : KUMA, bots[1], b.hat, lamps)],
      left: lv === TREK ? TREK_MS : 0, done: 0, random: seed >>> 0,
    };
    s.q = fireBreak(s);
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
    if (m.n !== p.sp || p.out > 0 || s.q || !Array.isArray(m.p) || m.p.length !== 2 || !m.p.every((v) => typeof v === 'number' && Number.isFinite(v))) return;
    const f = whole(m.f, 0, 63);
    p.x = num(m.p[0], -5000, 900_000) / 10;
    p.y = num(m.p[1], -200_000, 200_000) / 10;
    p.face = m.w === -1 ? -1 : 1;
    p.block = whole(m.b, -1, l.blocks.length - 1, -1);
    p.f = f & ~(F.gone | F.safe | (p.who === TORA ? 0 : F.ride));
    if (p.who === KUMA && Array.isArray(m.c) && m.c.length === 3) {
      const i = whole(m.c[0], 0, 200, -1);
      const home = l.crates[i];
      if (home) s.m.crates[i] = [num(m.c[1], (home[0] - 900) * 10, (home[0] + 900) * 10, home[0] * 10) / 10, num(m.c[2], (home[1] - 700) * 10, (home[1] + 700) * 10, home[1] * 10) / 10, 0];
    }
    if (f & F.gone) return fall(s, l, seat);
    const hits = whole(m.h, 0, 1e6);
    if (p.who === KUMA && hits !== p.hits) {
      p.hits = hits;
      stomped(s, l, seat);
    }
    if (f & F.safe && firm(l, p.x, p.block)) p.safe = [p.x, p.y];
    touch(s, l, seat);
  },
  boost(s, seat, b: DuoBoost) {
    if (s.q && !s.seats[seat].body) breakBoost(s.q, seat, b);
    else if (b.right) s.seats[seat].charms = Math.min(MAX_CHARMS, s.seats[seat].charms + 2);
  },
  computer(s, seat, on) {
    const l = groundOf(s.lv, s.seed).l;
    const p = s.seats[seat];
    if (s.q) breakComputer(s.q, seat, on ? GOOD : null);
    if (on) {
      const at: [number, number] = p.out <= 0 && p.f & F.ground && firm(l, p.x, p.block) ? [p.x, p.y] : flagSpot(l, p.flag, p.who);
      p.body = newBody(...at, p.hits);
      p.pilot = newPilot(p.flag, true);
      p.f = F.bot;
      place(s, seat, at);
    } else {
      const stand = !!p.body?.ground && firm(l, p.x, p.block);
      const at: [number, number] = stand ? [p.x, p.y] : flagSpot(l, p.flag, p.who);
      p.body = p.pilot = null;
      p.f = 0;
      place(s, seat, at);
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
        if (c && !s.q.computer[other(me)] && s.q.answered[other(me)] >= BREAK.each) c.at = Math.min(c.at, s.q.ms + 400);
      }
      if (!breakTick(s.q, ms, () => rnd(s))) return;
      for (const me of [0, 1] as const) {
        const won = breakWon(s.q, me);
        s.seats[me].charms = Math.min(MAX_CHARMS, s.seats[me].charms + won);
        if (s.lv === TREK) s.left += won * TREK_RIGHT_MS;
      }
      s.q = null;
      s.fires++;
    }
    s.m.t += ms;
    for (const me of [0, 1] as const) {
      const p = s.seats[me];
      p.flagMs += ms;
      if (p.out > 0) {
        p.out -= ms;
        if (p.out <= 0) place(s, me, p.at);
      }
    }
    const before = Math.min(s.seats[0].flag, s.seats[1].flag);
    // Kuma first: Tora may be riding.
    for (const me of s.seats[0].who === KUMA ? ([0, 1] as const) : ([1, 0] as const)) {
      const p = s.seats[me];
      if (p.body) runComputer(s, g, me, ms);
      const kuma = s.seats[other(me)];
      if (p.f & F.ride && kuma.out <= 0) [p.x, p.y] = [kuma.x, kuma.y + SIZE[KUMA].h];
      touch(s, l, me);
    }
    switches(s, l);
    const both = Math.min(s.seats[0].flag, s.seats[1].flag);
    if (s.lv === TREK) {
      for (let i = before; i < both; i++) s.left += Math.max(TREK_LEAST_MS, TREK_STAGE_MS - i * 400);
      s.left -= ms;
      if (s.left <= 0) s.done = 1;
    }
    if (both >= l.flags.length - 1) s.done = 1;
    else if (s.fires < l.fires.length && both >= l.fires[s.fires] && s.seats.every((p) => p.out <= 0)) s.q = fireBreak(s);
  },
  view(s, seat) {
    return viewOf(s, seat);
  },
  over(s) {
    if (s.done < 1800) return null;
    const stages = Math.min(s.seats[0].flag, s.seats[1].flag);
    if (s.lv === TREK) return { winner: null, add: [{ treks: 1 }, { treks: 1 }], best: [{ trek: stages }, { trek: stages }] };
    const lamps = s.lamps.reduce((n, c) => n + c, 0);
    const add = { levels: 1, lamps, stars: starsFor(s.lv, lamps, s.m.t), ...(s.lv % 6 === 0 ? { big: 1 } : {}) };
    const as = (p: Seated): DuoNumbers => (p.who === KUMA ? { kuma: 1 } : { tora: 1 });
    return { winner: null, add: [{ ...add, ...as(s.seats[0]) }, { ...add, ...as(s.seats[1]) }], best: [{ level: s.lv }, { level: s.lv }] };
  },
};
export default rules;

// ------------------------------------------------------------------ what is sent

/** One animal as sent: x, y in tenths, facing, flags, places, flag, charms, see-saw throws, hat, animal, stomps. */
export type SeatSent = [number, number, number, number, number, number, number, number, number, number, number];

export interface KumaView {
  lv: number;
  sd: number;
  t: number;
  s: [SeatSent, SeatSent];
  /** Which signals and acts are on (hex, four to a letter); acts still moving say since when and from where. */
  g: string;
  a: string;
  m?: [number, number, number][];
  c?: [number, number][];
  /** Crates that aren't where they began: which, x and y in tenths. */
  b?: [number, number, number][];
  o?: number[];
  /** Lanterns lit, a bit each. */
  k: number;
  q?: { ms: number; ans: [number, number]; won: [number, number] };
  /** Lantern Trek: ms left. */
  r?: number;
  /** I may float over this stage. */
  fl?: 1;
  end?: 1;
  /** My place after a fall (for the seat it is sent to), and the throw. */
  at: [number, number];
  fv?: [number, number];
}

const pack = (bits: number[]) => {
  let out = '';
  for (let i = 0; i < bits.length; i += 4) out += ((bits[i] ? 1 : 0) | (bits[i + 1] ? 2 : 0) | (bits[i + 2] ? 4 : 0) | (bits[i + 3] ? 8 : 0)).toString(16);
  return out;
};
export const unpack = (text: string, n: number) => Array.from({ length: n }, (_, i) => (parseInt(text[i >> 2] ?? '0', 16) >> (i & 3)) & 1);
const tenth = (v: number) => Math.round(v * 10);

export function viewOf(s: KumaState, seat: Seat): KumaView {
  const l = groundOf(s.lv, s.seed).l;
  const t = s.m.t;
  const moving: [number, number, number][] = [];
  s.m.acts.forEach(([, at, v], i) => {
    if (t - at < l.acts[i].ms + 400) moving.push([i, Math.round(at), Math.round(v * 100) / 100]);
  });
  const falling: [number, number][] = [];
  s.m.crumbles.forEach((at, i) => {
    if (at >= 0 && t < at + PLANK_BACK_MS + 300) falling.push([i, Math.round(at)]);
  });
  const crates = s.m.crates.flatMap(([x, y], i) => (Math.abs(x - l.crates[i][0]) > 0.5 || Math.abs(y - l.crates[i][1]) > 0.5 ? [[i, tenth(x), tenth(y)] as [number, number, number]] : []));
  const sent = (p: Seated): SeatSent => [tenth(p.x), tenth(p.y), p.face, p.f, p.sp, p.flag, p.charms, p.fx, p.hat, p.who, p.hits];
  const me = s.seats[seat];
  return {
    lv: s.lv, sd: s.seed, t: Math.round(t), s: [sent(s.seats[0]), sent(s.seats[1])], g: pack(s.sig), a: pack(s.m.acts.map((a) => a[0])),
    ...(moving.length ? { m: moving } : {}), ...(falling.length ? { c: falling } : {}), ...(crates.length ? { b: crates } : {}), ...(s.orders.length ? { o: s.orders } : {}),
    k: s.lamps.reduce((n, c, i) => n | (c << i), 0),
    ...(s.q ? { q: { ms: Math.floor(s.q.ms / 1000) * 1000, ans: s.q.answered, won: [breakWon(s.q, 0), breakWon(s.q, 1)] as [number, number] } } : {}),
    ...(s.lv === TREK ? { r: Math.max(0, Math.round(s.left / 100) * 100) } : {}),
    ...(mayFloat(s, seat) ? { fl: 1 as const } : {}), ...(s.done ? { end: 1 as const } : {}),
    at: [Math.round(me.at[0]), Math.round(me.at[1])], ...(me.fx ? { fv: me.fv } : {}),
  };
}
