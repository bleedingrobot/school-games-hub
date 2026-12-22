/**
 * Builds a level out of teamwork stages (docs/MATES-PLAN.md). Every stage kind below lays its boxes, switches and magnets
 * AND says, for each seat, how a helper gets through it. That is what lets the computer be anyone's mate on every level, and
 * what the tests play to prove that each level can be finished.
 *
 * Two rules keep a stage fair: your colour is yours (only Zip presses orange things, only Zap blue), and nothing a mate does
 * can lock the other out: whatever holds a way open also stays open once the mate is across (`at`, `ever`).
 */
import type { Seat } from '../duo/types';
import { P } from './physics';
import type { Act, Box, Ctx, Hub, Level, Look, Signal, Stage, Step, Test, V3, When } from './types';

export type Kind =
  | 'hops' | 'slide' | 'crumble' | 'beat' | 'ice' | 'moon' | 'hammers' | 'pistons' | 'spinner'
  | 'bridge' | 'belt' | 'glow' | 'guard' | 'leap' | 'rafts' | 'door' | 'swing' | 'cannon' | 'saw' | 'fan'
  | 'sprint' | 'swap' | 'lava' | 'battery' | 'dance' | 'drums' | 'pull';

export interface StageSpec { kind: Kind; lead?: Seat; n?: number; gap?: number; hard?: number }

const other = (s: Seat): Seat => (s === 0 ? 1 : 0);
export const COLOUR = ['orange', 'blue'] as const;
/** Each mate's own side of the way. */
const lane = (s: Seat, wide = 2.4) => (s === 0 ? -wide : wide);

export class Builder {
  l: Level;
  /** Where the last hub ends, and its height. */
  z = 0;
  y = 0;
  k = 0;
  private coinSpots: V3[] = [];
  private low = 0;
  private plan: [Step[], Step[]] = [[], []];
  private hint: [string, string] = ['', ''];
  gravity = 1;
  private random: number;

  constructor(name: string, world: number, seed: number, rush = false) {
    this.random = (seed * 2654435761 + 12345) >>> 0;
    this.l = {
      name, world, hubs: [], stages: [], boxes: [], signals: [], acts: [], rings: [], cannons: [], fans: [], saws: [], items: [], floods: [],
      dances: [], coins: [], gates: [0], crumbles: 0, rush,
    };
    this.hub(false);
  }

  next(): number {
    this.random = (this.random + 0x6d2b79f5) >>> 0;
    let t = this.random;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  // ------------------------------------------------------------ pieces

  /** A box by the middle of its top. */
  box(look: Look, x: number, top: number, z: number, sx: number, sz: number, o: Partial<Box> & { t?: number } = {}): number {
    const { t = 1, ...rest } = o;
    const b: Box = { look, x, y: top - t / 2, z, sx, sy: t, sz, ...rest };
    if (b.act !== undefined || b.solid !== undefined || b.slide || b.spin || b.swing || b.beat || b.crumble !== undefined) b.moves = true;
    this.low = Math.min(this.low, top);
    return this.l.boxes.push(b) - 1;
  }

  signal(s: Signal): number {
    return this.l.signals.push(s) - 1;
  }

  act(when: When, ms: number, latch = false): number {
    return this.l.acts.push({ when, ms, latch } satisfies Act) - 1;
  }

  plate(seat: Seat, x: number, y: number, z: number, glyph?: number): number {
    return this.signal({ kind: 'plate', seat, x, y, z, ...(glyph === undefined ? {} : { glyph }) });
  }

  button(seat: Seat, x: number, y: number, z: number, ms?: number): number {
    return this.signal({ kind: 'button', seat, x, y, z, ...(ms ? { ms } : {}) });
  }

  coin(x: number, y: number, z: number) {
    this.coinSpots.push([x, y, z]);
  }

  /** The next hub starts where the way has got to. */
  hub(gate: boolean) {
    const d = gate ? 15 : 8;
    const h: Hub = { x: 0, y: this.y, z: this.z + d / 2, w: 10, d, back: this.z + (gate ? 9.5 : 3) };
    this.l.hubs.push(h);
    this.box('hub', 0, this.y, h.z, h.w, h.d, { t: 1.6 });
    if (gate) {
      // The question gate: shut until both mates are here and the questions are done.
      const g = this.l.gates.push(this.l.hubs.length - 1) - 1;
      const open = this.act([[this.signal({ kind: 'gate', gate: g })]], 500, true);
      const z = this.z + 7;
      for (const s of [-1, 1]) this.box('wall', s * 3.6, this.y + 4.4, z, 3, 0.8, { t: 4.4 });
      this.box('door', 0, this.y + 4.4, z, 4.2, 0.6, { t: 4.4, act: open, move: [0, -4.7, 0] });
      const wait: Step = { do: 'stay', x: 0, z: z - 2.6, until: (c) => c.act(open) > 0.95 };
      this.plan[0].push({ ...wait, x: -1.4 });
      this.plan[1].push({ ...wait, x: 1.4 });
      this.go(0, 0, z + 1.6);
      this.go(1, 0, z + 1.6);
    }
    this.z += d;
  }

  /** The way ahead for one seat. */
  add(s: Seat, ...steps: Step[]) {
    this.plan[s].push(...steps);
  }

  go(s: Seat, x: number, z: number, r?: number) {
    this.add(s, { do: 'go', x, z, ...(r ? { r } : {}) });
  }

  say(s: Seat, words: string) {
    this.hint[s] = words;
  }

  /** Seat `s` has reached the hub at the end of this stage. */
  arrived(s: Seat): number {
    return this.signal({ kind: 'at', seat: s, hub: this.k + 1 });
  }

  stage(spec: StageSpec, gateAfter: boolean) {
    this.low = this.y;
    this.gravity = 1;
    const y0 = this.y;
    // Nobody runs off alone: the helper starts a stage once its mate is on this hub.
    const k = this.k;
    const both: Test = (c) => c.mate.hub >= k;
    this.plan[0].unshift({ do: 'stay', until: both });
    this.plan[1].unshift({ do: 'stay', until: both });
    KINDS[spec.kind](this, { lead: spec.lead ?? 0, n: spec.n ?? 3, gap: spec.gap ?? 3, hard: spec.hard ?? 0 });
    const end: Step = { do: 'go', x: 0, z: this.z + 3.4, r: 0.8 };
    this.plan[0].push({ ...end, x: -1.5 });
    this.plan[1].push({ ...end, x: 1.5 });
    this.l.stages.push({ kind: spec.kind, kill: Math.min(this.low, y0, this.y) - 7, gravity: this.gravity, plan: this.plan, hint: this.hint } satisfies Stage);
    this.plan = [[], []];
    this.hint = ['', ''];
    this.k++;
    this.hub(gateAfter);
  }

  done(): Level {
    // The last hub is the finish: no stage starts there. Three golden bolts, spread along the way.
    const c = this.coinSpots;
    const want = this.l.rush ? 0 : 3;
    for (let i = 0; i < want && c.length; i++) this.l.coins.push(c[Math.min(c.length - 1, Math.floor(((i + 0.5) * c.length) / want))]);
    return this.l;
  }
}

interface Opts { lead: Seat; n: number; gap: number; hard: number }
type Kindly = (b: Builder, o: Opts) => void;

const on = (sig: number): Test => (c) => c.sig(sig);
const full = (act: number): Test => (c) => c.act(act) > 0.97;

/** Platforms in a row, for both: what they are made of is the stage. */
function hops(b: Builder, o: Opts, look: Look, size: number, extra: (i: number) => Partial<Box> & { t?: number }, ready: ((box: number) => Test) | null, rise: (i: number) => number, drift: number) {
  const boxes: number[] = [];
  let z = b.z;
  let side = b.next() < 0.5 ? -1 : 1;
  for (let i = 0; i < o.n; i++) {
    b.y += rise(i);
    const x = drift ? side * drift * (0.6 + 0.4 * b.next()) : 0;
    side = -side;
    const cz = z + o.gap + size / 2;
    const box = b.box(look, x, b.y, cz, size, size, extra(i));
    boxes.push(box);
    b.coin(x, b.y + 3.8, cz);
    z = cz + size / 2;
  }
  const last = o.n > 0 ? b.y : 0;
  for (const s of [0, 1] as const) {
    b.go(s, s === 0 ? -0.9 : 0.9, b.z - 0.7, 0.35);
    for (const box of boxes) b.add(s, { do: 'jump', to: box, ...(ready ? { if: ready(box) } : {}) });
    b.add(s, { do: 'jump', to: [s === 0 ? -0.8 : 0.8, last, z + o.gap + 1.6] });
  }
  b.z = z + o.gap;
}

/** A walkway with things to dodge, for both. */
function walkway(b: Builder, len: number, w: number, hazards: { z: number; put: (z: number) => void }[], stops: number[]) {
  b.box('stone', 0, b.y, b.z + len / 2, w, len);
  const z0 = b.z;
  for (const h of hazards) h.put(z0 + h.z);
  const y = b.y;
  for (const s of [0, 1] as const) {
    b.go(s, 0, z0 - 0.7);
    for (const stop of [...stops, len + 1.2]) {
      const to = z0 + stop;
      const x = s === 0 ? -0.35 : 0.35;
      b.add(s, { do: 'go', x, z: to, if: (c) => c.clear(x, c.me.z, to, y) });
    }
  }
  b.z += len;
}

/**
 * A gap only the mate can open: `lead` stands on a plate, the other crosses, then holds it open from the far side. `span`
 * lays the crossing for an act and says how each seat gets over it.
 */
function cross(b: Builder, o: Opts, len: number, span: (open: number, z0: number) => (s: Seat) => Step[], words: string) {
  const a = o.lead;
  const c = other(a);
  const z0 = b.z;
  const y = b.y;
  const p = b.plate(a, lane(a, 3.4), y, z0 - 1.6);
  const q = b.button(c, lane(c, 3.4), y, z0 + len + 1.8);
  const open = b.act([[p], [q], [b.arrived(c)]], 700);
  const steps = span(open, z0);
  b.box('wood', 0, y, z0 + len + 2.2, 9.5, 4.4);
  const wait: Step = { do: 'stay', x: 0, z: z0 - 1, until: full(open), first: true };
  b.add(a, { do: 'stay', x: lane(a, 3.4), z: z0 - 1.6, until: on(q), skip: on(q) }, wait, ...steps(a));
  b.add(c, wait, ...steps(c), { do: 'go', x: lane(c, 3.4), z: z0 + len + 1.8, r: 0.3 });
  b.say(a, `Stand on the ${COLOUR[a]} plate. ${words}`);
  b.say(c, `Your mate opens the way. Cross, then step on the ${COLOUR[c]} button.`);
  b.z = z0 + len + 4.4;
}

const walkOver = (len: number, z0: number): Step[] => [{ do: 'go', x: 0, z: z0 + len + 1.2 }];

/** Two lanes: each mate's plate opens the other's next piece, turn about. */
function leap(b: Builder, o: Opts, raft: boolean) {
  const a = o.lead;
  const c = other(a);
  const gap = raft ? 10 : 7;
  const isle = 4.2;
  const z0 = b.z;
  const y = b.y;
  const z = (i: number) => (i === 0 ? z0 - 1.4 : z0 + i * gap + (i - 0.5) * isle);
  const x = (s: Seat) => lane(s, 3);
  const plates: [number[], number[]] = [[], []];
  const evers: [number[], number[]] = [[], []];
  for (let i = 0; i <= o.n; i++) {
    for (const s of [a, c]) {
      if (i > 0 && i < o.n) b.box('wood', x(s), y, z(i), 4.4, isle);
      if (i === 0 && s === a) {
        plates[s].push(-1);
        evers[s].push(-1);
        continue;
      }
      plates[s].push(b.plate(s, x(s), y, z(i)));
      evers[s].push(b.signal({ kind: 'ever', of: plates[s][i] }));
    }
  }
  b.box('wood', 0, y, z(o.n), 10, isle);
  const way = (s: Seat, i: number, by: number, done: number): Step[] => {
    // Piece i of this lane, held out by the mate's plate `by`, and there for good once `done`.
    const from = z0 + i * (gap + isle);
    const arrived = b.arrived(s);
    if (!raft) {
      const open = b.act([[by], [done], [arrived]], 600);
      b.box('bridge', x(s), y - 8, from + gap / 2, 2.8, gap, { t: 0.6, act: open, move: [0, 8, 0], seat: s });
      return [{ do: 'stay', x: x(s), z: from - 1.2, until: full(open), first: true }, { do: 'go', x: x(s), z: z(i + 1), r: 0.35 }];
    }
    const size = 3.2;
    const box = b.l.boxes.length;
    const ride = b.signal({ kind: 'ride', seat: s, box });
    const open = b.act([[by, ride], [done], [arrived]], 2600);
    b.box('raft', x(s), y, from + size / 2 + 0.3, size, size, { t: 0.5, act: open, move: [0, 0, gap - size - 0.6], seat: s });
    return [
      { do: 'stay', x: x(s), z: from - 1.2, until: (q) => q.act(open) < 0.05, first: true, skip: (q) => q.act(open) > 0.9 || q.me.box === box },
      { do: 'jump', to: box, skip: (q) => q.act(open) > 0.9 || q.me.box === box },
      { do: 'stay', until: (q) => q.act(open) > 0.97 || (q.me.box !== box && q.me.ground) },
      { do: 'jump', to: [x(s), y, z(i + 1)] },
    ];
  };
  for (let i = 0; i < o.n; i++) {
    b.add(a, ...way(a, i, plates[c][i], evers[a][i + 1]));
    b.add(c, { do: 'stay', x: x(c), z: z(i), until: on(evers[a][i + 1]) }, ...way(c, i, plates[a][i + 1], evers[c][i + 1]));
    b.add(a, { do: 'stay', x: x(a), z: z(i + 1), until: on(evers[c][i + 1]) });
    b.coin(x(i % 2 ? a : c), y + 2, z0 + i * (gap + isle) + gap / 2);
  }
  const words = raft ? 'plate drives your mate’s raft. Take turns!' : 'plate makes your mate’s bridge. Take turns!';
  b.say(a, `Your ${COLOUR[a]} ${words}`);
  b.say(c, `Your ${COLOUR[c]} ${words} You go first.`);
  b.z = z(o.n) + isle / 2;
}

/** A wall with a door over the whole way, at z. */
function doorway(b: Builder, z: number, open: number) {
  const y = b.y;
  for (const s of [-1, 1]) b.box('wall', s * 3.6, y + 5, z, 3, 0.8, { t: 5 });
  b.box('door', 0, y + 5, z, 4.2, 0.6, { t: 5, act: open, move: [0, -5.3, 0] });
}

export const KINDS: Record<Kind, Kindly> = {
  hops: (b, o) => {
    hops(b, o, 'wood', 3.6 - o.hard * 0.4, () => ({}), null, (i) => (i % 2 ? 0.9 : 0), 1.4);
    b.say(0, 'Jump across. Press JUMP again in the air for a double jump!');
    b.say(1, 'Jump across. Press JUMP again in the air for a double jump!');
  },
  slide: (b, o) => {
    const ms = 4600 - o.hard * 500;
    hops(b, o, 'metal', 3.6, (i) => ({ t: 0.7, slide: { by: [i % 2 ? -4.4 : 4.4, 0, 0], ms, phase: i * 0.21 } }), null, () => 0, 2.2);
    for (const s of [0, 1] as const) b.say(s, 'The platforms slide. Watch, then jump!');
  },
  crumble: (b, o) => {
    hops(b, o, 'crumble', 3, () => ({ t: 0.6, crumble: b.l.crumbles++ }), (box) => (c) => c.there(box, 500) && c.mate.box !== box, () => 0, 1.2);
    for (const s of [0, 1] as const) b.say(s, 'These tiles crumble! Keep moving. They grow back.');
  },
  beat: (b, o) => {
    const ms = 3600 - o.hard * 300;
    hops(b, o, 'beat', 3.6, (i) => ({ t: 0.7, beat: { ms, phase: i % 2 ? 0.5 : 0 } }), (box) => (c) => c.there(box, 900), () => 0, 0.8);
    for (const s of [0, 1] as const) b.say(s, 'Blocks come and go to the beat. Jump when the next one shows!');
  },
  ice: (b, o) => {
    hops(b, o, 'ice', 6, () => ({ ice: true }), null, (i) => (i % 2 ? -0.6 : 0.8), 1);
    for (const s of [0, 1] as const) b.say(s, 'Slippery ice! Let go early to stop in time.');
  },
  moon: (b, o) => {
    hops(b, { ...o, gap: o.gap + 5 }, 'stone', 5, () => ({}), null, (i) => (i % 2 ? 1.5 : 2.5), 2);
    b.gravity = 0.4;
    for (const s of [0, 1] as const) b.say(s, 'You are light here. Take giant moon jumps!');
  },
  hammers: (b, o) => {
    const each = 6;
    const y = b.y;
    walkway(b, o.n * each, 3.4, Array.from({ length: o.n }, (_, i) => ({
      z: i * each + 3.2,
      put: (z: number) => {
        b.box('hazard', 0, y + 7.6, z, 1.5, 1.8, { t: 1.4, hazard: true, swing: { len: 5.9, amp: 1.05, ms: 3000 - o.hard * 250, phase: i * 0.3 } });
        b.coin(0, y + 1.1, z + 2.6);
      },
    })), Array.from({ length: o.n - 1 }, (_, i) => (i + 1) * each + 0.2));
    for (const s of [0, 1] as const) b.say(s, 'Mind the hammers. Run when one swings away!');
  },
  pistons: (b, o) => {
    const each = 5;
    const y = b.y;
    walkway(b, o.n * each, 3, Array.from({ length: o.n }, (_, i) => {
      const side = i % 2 ? 1 : -1;
      return {
        z: i * each + 2.8,
        put: (z: number) => {
          b.box('hazard', side * 5, y + 1.5, z, 2.4, 1.6, { t: 1.3, hazard: true, slide: { by: [-side * 4.6, 0, 0], ms: 2700 - o.hard * 250, phase: i * 0.37 } });
          b.box('post', side * 6.6, y + 2.2, z, 1.6, 2.2, { t: 3 });
          b.coin(-side * 0.8, y + 1.1, z);
        },
      };
    }), Array.from({ length: o.n - 1 }, (_, i) => (i + 1) * each + 0.1));
    for (const s of [0, 1] as const) b.say(s, 'Punching pistons! Wait, then dash past each one.');
  },
  spinner: (b, o) => {
    for (let i = 0; i < Math.max(1, Math.round(o.n / 2)); i++) {
      const y = b.y;
      const z0 = b.z;
      const cz = z0 + 6;
      b.box('stone', 0, y, cz, 10, 12);
      b.box('post', 0, y + 1.8, cz, 1.2, 1.2, { t: 1.8 });
      b.box('hazard', 0, y + 1.05, cz, 9.4, 0.5, { t: 0.55, hazard: true, spin: (i % 2 ? -1 : 1) * (0.9 + o.hard * 0.15) });
      b.coin(4, y + 1.1, cz);
      for (const s of [0, 1] as const) {
        const x = s === 0 ? -4.2 : 4.2;
        b.go(s, x, z0 - 0.7, 0.4);
        b.add(s, { do: 'go', x, z: cz + 6.6, if: (c) => c.clear(x, c.me.z, cz + 6.6, y) });
      }
      b.z += 12;
      if (o.n > 3 && i === 0) {
        b.box('wood', 0, y, b.z + 1.6, 8, 3.2);
        b.z += 3.2;
      }
    }
    for (const s of [0, 1] as const) b.say(s, 'Jump over the spinning bar, or run round with it.');
  },
  bridge: (b, o) => {
    const len = 10 + o.n * 2;
    cross(b, o, len, (open, z0) => {
      const n = Math.round(len / 2.5);
      for (let i = 0; i < n; i++) b.box('bridge', 0, b.y - 8 - i * 0.8, z0 + ((i + 0.5) * len) / n, 3.2, len / n - 0.05, { t: 0.6, act: open, move: [0, 8 + i * 0.8, 0], seat: o.lead });
      b.coin(0, b.y + 2, z0 + len / 2);
      return () => walkOver(len, z0);
    }, 'It holds the bridge up for your mate.');
  },
  belt: (b, o) => {
    const len = 12 + o.n * 2;
    cross(b, o, len, (open, z0) => {
      b.box('belt', 0, b.y, z0 + len / 2, 3.6, len, { t: 0.8, belt: { v: -9.5, flip: open } });
      b.coin(0, b.y + 1.2, z0 + len / 2);
      return () => walkOver(len, z0);
    }, 'It turns the belt round for your mate.');
  },
  glow: (b, o) => {
    const n = 4 + o.n;
    const len = n * 3 + 1;
    cross(b, o, len, (open, z0) => {
      const at: V3[] = [];
      let x = 0;
      for (let i = 0; i < n; i++) {
        if (i > 0) x = Math.max(-4.2, Math.min(4.2, x + (b.next() < 0.5 ? -1 : 1) * 2.1));
        const z = z0 + 0.6 + (i + 0.5) * 3;
        at.push([x, b.y, z]);
        b.box('glow', x, b.y, z, 2.6, 3.1, { t: 0.5, seen: open });
      }
      b.coin(at[n >> 1][0], b.y + 1.1, at[n >> 1][2]);
      return () => [...at.flatMap(([px, , pz], i): Step[] => (i > 0 && at[i - 1][0] !== px ? [{ do: 'go', x: at[i - 1][0], z: pz - 1.5, r: 0.35 }, { do: 'go', x: px, z: pz - 1.1, r: 0.35 }] : [{ do: 'go', x: px, z: pz, r: 0.35 }])), { do: 'go', x: at[n - 1][0], z: z0 + len + 1.2 }];
    }, 'It lights up the hidden path.');
  },
  guard: (b, o) => {
    const len = 6 + o.n * 4;
    cross(b, o, len, (open, z0) => {
      b.box('stone', 0, b.y, z0 + len / 2, 3, len);
      for (let i = 0; i < o.n; i++) b.box('hazard', 0, b.y + 7.6, z0 + 4 + i * 4, 2.2, 1.8, { t: 1.4, hazard: true, swing: { len: 5.9, amp: 0.8, ms: 1300, phase: i * 0.4, stop: open } });
      b.coin(0, b.y + 1.1, z0 + len / 2);
      return () => walkOver(len, z0);
    }, 'It stops the hammers for your mate.');
  },
  leap: (b, o) => leap(b, o, false),
  rafts: (b, o) => leap(b, o, true),
  door: (b, o) => {
    // Each climbs to their own plate; both at once open the door.
    const y = b.y;
    const z0 = b.z;
    const len = 12;
    b.box('wood', 0, y, z0 + len / 2, 10, len);
    const tall = 1.7 * (1 + (o.hard > 0 ? 1 : 0));
    const p: number[] = [];
    for (const s of [0, 1] as const) {
      const x = lane(s, 3.6);
      if (o.hard > 0) b.box('stone', x, y + 1.7, z0 + 3, 2.4, 2.4, { t: 1.7 });
      b.box('stone', x, y + tall, z0 + 6.6, 2.6, 2.6, { t: tall });
      p[s] = b.plate(s, x, y + tall, z0 + 6.6);
      b.say(s, `Climb to the ${COLOUR[s]} plate. Both plates together open the door!`);
    }
    b.coin(0, y + 3.2, z0 + 6.6);
    const open = b.act([[p[0], p[1]]], 500, true);
    doorway(b, z0 + len - 0.8, open);
    for (const s of [0, 1] as const) {
      const x = lane(s, 3.6);
      b.go(s, x, z0 + 0.9);
      if (o.hard > 0) b.add(s, { do: 'jump', to: [x, y + 1.7, z0 + 3], skip: full(open) });
      b.add(s, { do: 'jump', to: [x, y + tall, z0 + 6.6], skip: full(open) }, { do: 'stay', x, z: z0 + 6.6, until: full(open), skip: full(open) });
      b.go(s, 0, z0 + 7.6);
      b.go(s, 0, z0 + len + 0.6);
    }
    b.z += len;
  },
  swing: (b, o) => {
    const z0 = b.z;
    const y = b.y;
    const len = o.n * 7.5 + 4;
    for (const s of [0, 1] as const) {
      const x = lane(s);
      b.go(s, x, z0 - 1);
      for (let i = 0; i < o.n; i++) {
        const ring = b.l.rings.push({ x, y: y + 5.6 + (i % 2) * 0.8, z: z0 + 5 + i * 7.5, seat: s }) - 1;
        b.add(s, { do: 'ring', ring });
      }
      b.add(s, { do: 'land', to: [x, y, z0 + len + 2] });
      b.say(s, `Hold MAGNET to fly to your ${COLOUR[s]} ring. Let go to swing on!`);
    }
    b.coin(lane(0), y + 4.8, z0 + 8.7);
    b.z = z0 + len;
  },
  cannon: (b, o) => {
    const shots = Math.max(1, Math.round(o.n / 2));
    for (let i = 0; i < shots; i++) {
      const z0 = b.z;
      const y = b.y;
      const up = i % 2 ? -1 : 2.5;
      const far = 17 + o.hard * 2;
      const vy = 17;
      const apex = (vy * vy) / (2 * P.gravity);
      const secs = vy / P.gravity + Math.sqrt((2 * Math.max(0.3, apex - up)) / (P.gravity * P.fall));
      const from = z0 - 1.6;
      const to = z0 + far + 2.6;
      const v = (to - from) / secs + (P.drag * secs) / 2 - 0.6;
      for (const s of [0, 1] as const) {
        const cannon = b.l.cannons.push({ x: lane(s), y, z: from, seat: s, v: [0, vy, v], to: [lane(s), y + up, to] }) - 1;
        b.add(s, { do: 'cannon', cannon });
        b.say(s, `Stand on the ${COLOUR[s]} cannon and press MAGNET. Whoosh!`);
      }
      b.coin(lane(i % 2 ? 1 : 0), y + 4.6, z0 + far * 0.45);
      b.y = y + up;
      b.box('wood', 0, b.y, z0 + far + 4, 10, 8);
      b.z = z0 + far + 8;
    }
  },
  saw: (b, o) => {
    const a = o.lead;
    const c = other(a);
    const z0 = b.z;
    const y = b.y;
    const rise = 7;
    b.box('wood', 0, y, z0 + 7, 10, 14);
    const far: V3 = [lane(a, 2), y + 0.5, z0 + 9.4];
    const near: V3 = [lane(a, 2), y + 0.5, z0 + 4.6];
    const box = b.box('saw', lane(a, 2), y + 0.5, z0 + 7, 1.8, 6.6, { t: 0.5, seat: a });
    b.l.saws.push({ box, seat: a, near, far, v: [0, 24.5, 5.2] });
    // The perch the other jumps from.
    b.box('stone', lane(a, 2), y + 1.7, z0 + 1.6, 2.6, 2, { t: 1.7 });
    const top = y + rise;
    b.box('stone', 0, top, z0 + 17.2, 10, 6.4, { t: rise + 1.6 });
    const q = b.button(a, lane(c, 3.4), top, z0 + 15.6);
    const steps = b.act([[q], [b.arrived(a)]], 900);
    const x = lane(c, 3.2);
    const n = 5;
    for (let i = 0; i < n; i++) b.box('bridge', x, y + ((i + 1) * rise) / (n + 1) - 9, z0 + 5.6 + i * 1.9, 2.8, 1.9, { t: 0.7, act: steps, move: [0, 9, 0], seat: a });
    const thrown = (q2: Ctx) => !q2.me.ground && q2.me.y > y + 2.9;
    b.add(a, { do: 'go', x: lane(c, 0.7), z: z0 + 9.4, skip: thrown }, { do: 'stay', x: far[0], z: far[2], until: thrown, skip: thrown }, { do: 'land', to: [far[0], top, z0 + 16] }, { do: 'go', x: lane(c, 3.4), z: z0 + 15.6, r: 0.3 });
    b.add(c,
      { do: 'go', x: 0, z: z0 + 1.6, skip: on(q) },
      { do: 'jump', to: [lane(a, 2), y + 1.7, z0 + 1.6], skip: on(q) },
      { do: 'jump', to: [near[0], near[1], near[2]], high: true, if: (q2) => q2.sig(q) || (q2.mate.box === box && q2.mate.z > z0 + 7.6), skip: on(q) },
      { do: 'go', x: lane(a, 2) + (c === 1 ? 2 : -2), z: z0 + 4.4, skip: on(q) },
      { do: 'stay', x, z: z0 + 3.4, until: (q2) => full(steps)(q2) || (!q2.sig(q) && q2.mate.box === box && q2.mate.z > z0 + 7.6) },
      { do: 'again', n: 5, when: (q2) => !q2.sig(q) });
    for (let i = 0; i < n; i++) b.add(c, { do: 'jump', to: [x, y + ((i + 1) * rise) / (n + 1), z0 + 5.6 + i * 1.9] });
    b.add(c, { do: 'jump', to: [x, top, z0 + 16] });
    b.coin(lane(a, 2), y + 8.6, z0 + 11);
    b.say(a, `Stand on the ${COLOUR[a]} end of the see-saw. Your mate jumps on the other end!`);
    b.say(c, 'Climb the step, wait for your mate on the see-saw, then jump on this end!');
    b.y = top;
    b.z = z0 + 20.4;
  },
  fan: (b, o) => {
    const a = o.lead;
    const c = other(a);
    const z0 = b.z;
    const y = b.y;
    const rise = 6 + o.n;
    const top = y + rise;
    b.box('metal', 0, y, z0 + 4, 10, 8);
    const p = b.plate(a, lane(a, 3.6), y, z0 + 2);
    const fanZ = z0 + 5.4;
    b.box('stone', 0, top, z0 + 11, 10, 6, { t: rise + 1.6 });
    const q = b.plate(c, lane(c, 3.4), top, z0 + 10);
    const blow = b.act([[p], [q], [b.arrived(c)]], 400);
    b.l.fans.push({ x: 0, y, z: fanZ, r: 1.7, top: top + 3.4, act: blow });
    const k = b.k;
    b.add(a, { do: 'stay', x: lane(a, 3.6), z: z0 + 2, until: on(q), skip: on(q) });
    b.add(c, { do: 'go', x: 0, z: z0 + 2 });
    for (const s of [c, a]) {
      b.add(s, { do: 'go', x: 0, z: z0 + 2 }, { do: 'stay', x: 0, z: z0 + 2, until: full(blow), first: true }, { do: 'rise', x: 0, z: fanZ, y: top + 1.4 }, { do: 'land', to: [0, top, z0 + 10] });
      if (s === c) b.add(c, { do: 'stay', x: lane(c, 3.4), z: z0 + 10, until: (q2) => q2.mate.hub > k || q2.mate.y > top - 0.2 });
    }
    b.coin(0, top + 2.2, fanZ);
    b.say(a, `Stand on the ${COLOUR[a]} plate to blow your mate up. Then they blow you up!`);
    b.say(c, `Ride the wind up, then stand on the ${COLOUR[c]} plate to bring your mate.`);
    b.y = top;
    b.z = z0 + 14;
  },
  sprint: (b, o) => {
    const a = o.lead;
    const c = other(a);
    const z0 = b.z;
    const y = b.y;
    const n = 3 + o.n;
    const len = n * 4.2 + 1.6;
    const ms = 6500 + n * 500 - o.hard * 1000;
    const go = b.button(a, lane(a, 3.6), y, z0 - 1.6, ms);
    const q = b.button(c, lane(c, 3.4), y, z0 + len + 1.8);
    const open = b.act([[go], [q], [b.arrived(c)]], 250);
    const boxes: number[] = [];
    for (let i = 0; i < n; i++) boxes.push(b.box('bridge', (i % 2 ? 1 : -1) * 0.7, y, z0 + 1.6 + i * 4.2 + 1.3, 2.6, 2.6, { t: 0.6, solid: open, seat: a }));
    b.box('wood', 0, y, z0 + len + 2.2, 9.5, 4.4);
    const wait: Step = { do: 'stay', x: 0, z: z0 - 1, until: full(open), first: true };
    const over: Step[] = [...boxes.map((box): Step => ({ do: 'jump', to: box })), { do: 'jump', to: [0, y, z0 + len + 1.6] }];
    const start = b.l.hubs[b.k];
    b.add(a, { do: 'work', x: lane(a, 3.6), z: z0 - 1.6, off: [lane(a, 3.6), z0 - 4], want: (q2) => !q2.sig(go) && q2.mate.ground && q2.mate.z > start.z && q2.mate.z < z0, until: on(q) }, wait, ...over);
    b.add(c, wait, ...over, { do: 'go', x: lane(c, 3.4), z: z0 + len + 1.8, r: 0.3 });
    b.coin(0, y + 2.4, z0 + 1.6 + 4.2 * 2 + 1.3);
    b.say(a, `When your mate is ready, step on the ${COLOUR[a]} button. It only lasts a few seconds!`);
    b.say(c, `Get ready at the edge. When the blocks appear, RUN! Then press the ${COLOUR[c]} button.`);
    b.z = z0 + len + 4.4;
  },
  swap: (b, o) => {
    const a = o.lead;
    const c = other(a);
    const z0 = b.z;
    const y = b.y;
    const p = b.plate(a, lane(a, 3.6), y, z0 - 1.6);
    const groups = o.n;
    const step = 11.4;
    const len = groups * step - 1.4;
    const q = b.button(c, lane(c, 3.4), y, z0 + len + 1.8);
    const at = b.arrived(c);
    const off = b.act([[~p], [q], [at]], 200);
    const down = b.act([[p], [q], [at]], 200);
    const wantsDown = (z: number) => {
      const g = Math.floor((z - z0 + 1.4) / step);
      return g >= 0 && g < groups && g % 2 === 1;
    };
    const over: Step[] = [];
    for (let g = 0; g < groups; g++) {
      const act = g % 2 ? down : off;
      const gz = z0 + g * step;
      const b1 = b.box('swap', -0.6, y, gz + 2.8, 2.8, 2.6, { t: 0.7, solid: act, seat: g % 2 ? a : c });
      const b2 = b.box('swap', 0.6, y, gz + 7, 2.8, 2.6, { t: 0.7, solid: act, seat: g % 2 ? a : c });
      over.push({ do: 'jump', to: b1, if: full(act) }, { do: 'jump', to: b2 });
      if (g < groups - 1) {
        b.box('stone', 0, y, gz + step - 0.1, 3.4, 2.6);
        over.push({ do: 'jump', to: [0, y, gz + step - 0.1] });
      } else over.push({ do: 'jump', to: [0, y, z0 + len + 1.6] });
    }
    b.box('wood', 0, y, z0 + len + 2.2, 9.5, 4.4);
    b.add(a, { do: 'work', x: lane(a, 3.6), z: z0 - 1.6, off: [lane(a, 3.6), z0 - 4.2], want: (q2) => wantsDown(q2.mate.z), until: on(q) }, { do: 'go', x: 0, z: z0 - 0.9 }, ...over);
    b.add(c, { do: 'go', x: 0, z: z0 - 0.9 }, ...over, { do: 'go', x: lane(c, 3.4), z: z0 + len + 1.8, r: 0.3 });
    b.coin(0, y + 2.2, z0 + step - 0.1);
    b.say(a, `On the ${COLOUR[a]} plate: ${COLOUR[a]} blocks. Off it: ${COLOUR[c]} blocks. Help your mate over!`);
    b.say(c, `Your mate swaps the blocks. Cross, then press the ${COLOUR[c]} button.`);
    b.z = z0 + len + 4.4;
  },
  lava: (b, o) => {
    const z0 = b.z;
    const y0 = b.y;
    const n = 4 + o.n;
    const boxes: V3[] = [];
    let z = z0 + 1.2;
    for (let i = 0; i < n; i++) {
      const x = [0, -3.2, 0, 3.2][i % 4];
      const top = y0 + (i + 1) * 1.7;
      const cz = z + 1.6;
      b.box('stone', x, top, cz, 3.8, 3.2, { t: 1 });
      boxes.push([x, top, cz]);
      z += 3.5;
      if (i % 2) b.coin(x * 1.3, top + 1.1, cz);
    }
    b.y = y0 + (n + 1) * 1.7;
    b.z = z + 0.8;
    b.l.floods.push({ stage: b.k, x: 0, z0: z0 + 0.2, z1: b.z - 0.1, w: 60, y0: y0 - 4, y1: b.y - 0.8, speed: 0.75 + o.hard * 0.12, from: z0 + 1 });
    for (const s of [0, 1] as const) {
      b.go(s, s === 0 ? -0.6 : 0.6, z0 - 0.7);
      for (const to of boxes) b.add(s, { do: 'jump', to: [to[0] + (s === 0 ? -0.6 : 0.6), to[1], to[2]] });
      b.add(s, { do: 'jump', to: [s === 0 ? -0.8 : 0.8, b.y, b.z + 1.4] });
      b.say(s, 'The lava is rising! Climb, climb, climb!');
    }
  },
  battery: (b, o) => {
    // Each fetches their own battery off a side tower; both in their sockets open the door.
    const y = b.y;
    const z0 = b.z;
    const len = 12;
    b.box('wood', 0, y, z0 + len / 2, 9, len);
    const locks: number[] = [];
    const items: number[] = [];
    const path: V3[][] = [[], []];
    for (const s of [0, 1] as const) {
      const side = s === 0 ? -1 : 1;
      const hopsN = 2 + Math.min(1, o.hard);
      for (let i = 0; i < hopsN; i++) {
        const x = side * (8.3 + i * 5.2);
        const top = y + 1.1 * (i + 1);
        b.box('metal', x, top, z0 + 4 + (i % 2) * 1.2, 2.8, 2.8, { t: 0.8 });
        path[s].push([x, top, z0 + 4 + (i % 2) * 1.2]);
      }
      const last = path[s][hopsN - 1];
      items[s] = b.l.items.push({ x: last[0], y: last[1], z: last[2], seat: s, socket: [side * 3, y, z0 + 9] }) - 1;
      locks[s] = b.signal({ kind: 'lock', item: items[s] });
      b.say(s, `Fetch the ${COLOUR[s]} battery and carry it to the ${COLOUR[s]} socket.`);
    }
    b.coin(path[0][0][0], path[0][0][1] + 1.9, path[0][0][2]);
    const open = b.act([[locks[0], locks[1]]], 500, true);
    doorway(b, z0 + len - 0.8, open);
    for (const s of [0, 1] as const) {
      const side = s === 0 ? -1 : 1;
      const got = (c: Ctx) => c.sig(locks[s]) || c.me.item === items[s];
      b.add(s, { do: 'go', x: side * 3.8, z: z0 + 4, skip: got });
      for (const to of path[s]) b.add(s, { do: 'jump', to, skip: got });
      for (const to of path[s].slice(0, -1).reverse()) b.add(s, { do: 'jump', to, skip: (c) => Math.abs(c.me.x) < Math.abs(to[0]) + 1 });
      b.add(s, { do: 'jump', to: [side * 3.4, y, z0 + 4], skip: (c) => Math.abs(c.me.x) < 4.4 });
      b.add(s, { do: 'go', x: side * 3, z: z0 + 9, r: 0.4, skip: on(locks[s]) }, { do: 'stay', x: side * 1.4, z: z0 + 8, until: full(open) });
      b.go(s, 0, z0 + 9.6);
      b.go(s, 0, z0 + len + 0.6);
    }
    b.z += len;
  },
  dance: (b, o) => {
    const y = b.y;
    const z0 = b.z;
    const len = 14;
    b.box('wood', 0, y, z0 + len / 2, 11, len);
    const pads = [-4, -1.4, 1.4, 4].map((x, i) => b.plate(i < 2 ? 0 : 1, x, y, z0 + 7, i));
    const order: number[] = [];
    while (order.length < 3 + o.n) {
      const p = Math.floor(b.next() * 4);
      if (order[order.length - 1] !== p) order.push(p);
    }
    const d = b.l.dances.push({ pads, order, sign: [0, y + 6.6, z0 + len - 1.4] }) - 1;
    const open = b.act([[b.signal({ kind: 'dance', dance: d })]], 500, true);
    doorway(b, z0 + len - 0.8, open);
    for (const s of [0, 1] as const) {
      const home = s === 0 ? -2.7 : 2.7;
      const want = (c: Ctx) => order[c.danceNext(d)];
      const xs = s === 0 ? [-4, -1.4] : [1.4, 4];
      b.go(s, home, z0 + 4);
      // One step for each pad in the order: mine I step on, my mate's I wait for.
      order.forEach((p, i) => {
        const mine = xs.indexOf([-4, -1.4, 1.4, 4][p]);
        const past = (c: Ctx) => c.danceNext(d) > i || c.act(open) > 0;
        if (mine < 0) b.add(s, { do: 'stay', x: home, z: z0 + 4, until: past, skip: past });
        else b.add(s, { do: 'go', x: xs[mine], z: z0 + 4.6, r: 0.3, skip: past }, { do: 'stay', x: xs[mine], z: z0 + 7, until: (c) => past(c) || want(c) !== p, skip: past }, { do: 'go', x: xs[mine], z: z0 + 4.4, r: 0.4 });
      });
      b.add(s, { do: 'stay', x: home, z: z0 + 4, until: full(open) });
      b.go(s, s === 0 ? -2.7 : 2.7, z0 + 9.6);
      b.go(s, 0, z0 + 11);
      b.go(s, 0, z0 + len + 0.6);
      b.say(s, `Step on the pads in the order on the sign. The ${COLOUR[s]} ones are yours!`);
    }
    b.coin(0, y + 2.4, z0 + 2);
    b.z += len;
  },
  drums: (b, o) => {
    for (const s of [0, 1] as const) {
      b.go(s, lane(s, 1.6), b.z - 0.8);
      b.say(s, 'Jump on a drum to bounce way up high!');
    }
    for (let i = 0; i < o.n; i++) {
      const z0 = b.z;
      const y = b.y;
      const drums = [0, 1].map((s) => b.box('drum', lane(s as Seat, 1.9), y + 0.4, z0 + 2.4, 2.6, 2.6, { t: 0.8, bounce: 19.5 }));
      const top = y + 4;
      b.box('stone', 0, top, z0 + 6.8, 8.4, 4, { t: 2 });
      for (const s of [0, 1] as const) b.add(s, { do: 'bounce', drum: drums[s], to: [lane(s, 1.6), top, z0 + 6.4] });
      b.coin(lane(i % 2 ? 1 : 0, 1.9), y + 5.6, z0 + 2.4);
      b.y = top;
      b.z = z0 + 8.8;
    }
  },
  pull: (b, o) => {
    // Only the lead has rings. Once over, their magnet pulls the mate across.
    const a = o.lead;
    const c = other(a);
    const z0 = b.z;
    const y = b.y;
    const n = Math.max(2, Math.min(3, o.n));
    const len = (n - 1) * 7.5 + 3.4;
    b.go(a, lane(a), z0 - 1);
    for (let i = 0; i < n - 1; i++) b.add(a, { do: 'ring', ring: b.l.rings.push({ x: lane(a), y: y + 5.6, z: z0 + 5 + i * 7.5, seat: a }) - 1 });
    b.add(a, { do: 'land', to: [lane(a), y, z0 + len + 2] });
    const k = b.k;
    b.box('wood', 0, y, z0 + len + 2.4, 9.5, 4.8);
    b.add(a, { do: 'stay', x: lane(a), z: z0 + len + 3, magnet: true, until: (q) => q.mate.hub > k || (q.mate.ground && q.mate.z > z0 + len) });
    b.go(c, lane(c), z0 - 1);
    b.add(c, { do: 'stay', x: lane(c), z: z0 - 1, until: (q) => q.mate.z > z0 + len && q.mate.magnet }, { do: 'pull' }, { do: 'land', to: [lane(c), y, z0 + len + 2.4] });
    b.coin(lane(a), y + 4.8, z0 + 8);
    b.say(a, 'Swing over on your rings. Then stand still and hold MAGNET to pull your mate across!');
    b.say(c, 'Your mate goes first. When they hold their magnet, hold yours to fly over!');
    b.z = z0 + len + 4.8;
  },
};
