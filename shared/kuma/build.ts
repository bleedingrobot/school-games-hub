/**
 * Builds a Kuma & Tora level out of stages (docs/KUMA-PLAN.md lists the kinds). Each kind lays its own blocks, switches and
 * dangers between two flags, and says how each animal gets through it (`plan`, followed by the computer) and what to tell
 * a pupil (`hint`). Many of the puzzles are after the levels of ChoiKanghee's two-paws (MIT, see LICENSE.txt).
 */
import { CRATE } from './physics';
import { KUMA, TORA, type Act, type Block, type Ctx, type Level, type Look, type Signal, type Step, type Test, type When, type Who } from './types';

export const FLAG_W = 260;
const DEEP = 700;
/** Every pit is this deep before it counts as a fall. */
const KILL = 260;

/** One stage being built. Places are measured from its own start: x from the flag's edge, y from the flag's ground. */
class Kit {
  steps: [Step[], Step[]] = [[], []];
  hint: [string, string] = ['', ''];
  /** How long the stage is, and how much higher the next flag stands. */
  end = 0;
  rise = 0;
  low = 0;
  lampAt: { who: Who; before: Step[]; at: [number, number]; after: number } | null = null;
  constructor(readonly l: Level, readonly X: number, readonly Y: number, readonly random: () => number, readonly look: Look) {}

  block(x0: number, x1: number, y0: number, y1: number, look: Look, more: Partial<Block> = {}): number {
    return this.l.blocks.push({ x0: this.X + x0, x1: this.X + x1, y0: this.Y + y0, y1: this.Y + y1, look, ...more }) - 1;
  }
  ground(x0: number, x1: number, y = 0, more: Partial<Block> = {}): number {
    return this.block(x0, x1, y - DEEP, y, more.look ?? this.look, more);
  }
  ledge(x0: number, x1: number, y: number, look: Look = 'wood', more: Partial<Block> = {}): number {
    return this.block(x0, x1, y - 16, y, look, { thin: true, ...more });
  }
  sig(s: Signal): number {
    return this.l.signals.push(s) - 1;
  }
  pad(who: Who | null, x: number, y = 0, label?: string, w = 64): number {
    return this.sig({ kind: 'pad', who, x0: this.X + x - w / 2, x1: this.X + x + w / 2, y: this.Y + y, label });
  }
  lever(x: number, y = 0): number {
    return this.sig({ kind: 'lever', x: this.X + x, y: this.Y + y });
  }
  act(when: When, ms: number, more: Partial<Act> = {}): number {
    return this.l.acts.push({ when, ms, ...more }) - 1;
  }
  /** A gate across the way that sinks out of sight. */
  gate(x: number, act: number, w = 26, top = 460): number {
    return this.block(x, x + w, 0, top, 'gate', { act, move: [0, -top - 20] });
  }
  crate(x: number): number {
    const n = this.l.crates.push([this.X + x, this.Y]) - 1;
    this.block(x - CRATE / 2, x + CRATE / 2, 0, CRATE, 'crate', { crate: n });
    return n;
  }
  plan(kuma: Step[], tora: Step[]) {
    this.steps = [kuma, tora];
  }
  /** Where this stage's lantern can hang: who gets it, the step of their plan it comes before, and how. */
  lamp(who: Who, after: number, at: [number, number], before: Step[]) {
    this.lampAt = { who, after, at, before };
  }

  go = (x: number, skip?: Test, r?: number): Step => ({ do: 'go', x: this.X + x, skip, r });
  jump = (x: number, y: number, skip?: Test, tol?: number): Step => ({ do: 'jump', to: [this.X + x, this.Y + y], skip, tol });
  onto = (block: number, skip?: Test): Step => ({ do: 'jump', to: block, skip });
  stay = (until: Test, x?: number): Step => ({ do: 'stay', until, x: x === undefined ? undefined : this.X + x });
  stomp = (x: number, until: Test): Step => ({ do: 'stomp', x: this.X + x, until });
  /** Back to the first step, unless that is so. */
  again = (skip: Test): Step => ({ do: 'again', skip });
  ride = (skip?: Test): Step => ({ do: 'ride', skip });

  /** Is that side past this x (or on to a later flag)? */
  me = (x: number): Test => (c) => c.me.x > this.X + x;
  mate = (x: number): Test => {
    const flag = this.l.stages.length;
    return (c) => c.mate.flag > flag || (c.mate.x > this.X + x && !c.mate.out);
  };
}

const open = (act: number): Test => (c) => c.act(act) > 0.97;
const shut = (act: number): Test => (c) => c.act(act) < 0.03;
const on = (sig: number): Test => (c) => c.sig(sig);
const or = (...t: Test[]): Test => (c) => t.some((f) => f(c));
const riding: Test = (c) => c.mate.ride;

export type Spec = [kind: string, o?: number, p?: number];
type Kind = (k: Kit, o?: number, p?: number) => void;

export const KINDS: Record<string, Kind> = {
  /** A stroll: `o` gaps and a couple of steps. */
  walk(k, gaps = 2, wide = 100) {
    let x = 0;
    for (let i = 0; i < gaps; i++) {
      k.ground(x, x + 210);
      if (i % 2 === 0) k.ground(x + 210, x + 400, 48);
      else k.ground(x + 210, x + 400);
      x += 400 + wide;
    }
    k.ground(x, x + 160);
    k.ledge(150, 260, 196);
    k.end = x + 160;
    k.hint = ['Walk with the arrows. Jump the gaps!', 'Walk with the arrows. Jump, then jump again in the air!'];
    k.plan([], []);
    k.lamp(TORA, 0, [205, 230], [k.jump(205, 196)]);
  },
  /** A pillar too high to walk past: Tora gets to the lever on top (`h` over 240 needs a lift on Kuma's head). */
  perch(k, h = 300) {
    k.ground(0, 860);
    const lever = k.lever(520, h);
    const a = k.act([[lever]], 1500, { latch: true });
    k.block(440, 600, 0, h, 'pillar', { act: a, move: [0, -h] });
    k.end = 860;
    const high = h > 240;
    k.hint = high
      ? ['Stand by the pillar and let Tora hop on your head.', 'Hop on Kuma’s head, then double jump up to the bell.']
      : ['Tora can reach the bell. Get ready!', 'Jump, then jump again in the air to reach the bell.'];
    k.plan(
      [k.go(360, or(open(a), k.mate(600))), k.stay(open(a), 360)],
      high
        ? [k.ride(on(lever)), k.jump(520, h, on(lever)), k.go(520, on(lever), 14), k.stay(open(a))]
        : [k.go(300, on(lever)), k.jump(520, h, on(lever)), k.go(520, on(lever), 14), k.stay(open(a))],
    );
    k.ledge(150, 250, 206);
    k.lamp(TORA, 0, [200, 240], [k.jump(200, 206)]);
  },
  /** Water Tora can't swim: ride over on Kuma. */
  ford(k, w = 640) {
    k.ground(0, 220);
    k.ground(220, 220 + w, -40, { look: 'stone' });
    k.ground(220 + w, 460 + w);
    k.l.waters.push({ x0: k.X + 220, x1: k.X + 220 + w, y: k.Y - 8, bed: k.Y - 40 });
    k.block(300, 160 + w, 330, 380, 'rock');
    k.end = 460 + w;
    k.hint = ['Tora can’t swim! Wait for a passenger, then wade over.', 'You can’t swim! Hop on Kuma’s head and ride over.'];
    k.plan(
      [k.go(150, or(riding, k.mate(220 + w))), k.stay(or(riding, k.mate(220 + w)), 150), k.go(300 + w)],
      [k.ride(k.me(220 + w)), k.stay(or(k.me(270 + w), (c) => !c.me.ride)), { do: 'jump', to: [k.X + 370 + w, k.Y], skip: (c) => !c.me.ride && c.me.x > k.X + 225 + w }],
    );
    const mid = 220 + w / 2;
    k.ledge(mid - 50, mid + 50, 150);
    k.lamp(TORA, 1, [mid, 184], [{ ...k.stay(k.me(mid - 90)) }, k.jump(mid, 150), k.go(mid - 20, undefined, 14), k.ride()]);
  },
  /** A gale that blows Tora back: ride, or walk close behind Kuma. */
  gale(k, w = 620) {
    k.ground(0, 460 + w);
    k.l.winds.push({ x0: k.X + 230, x1: k.X + 230 + w, y0: k.Y - 20, y1: k.Y + 420, vx: -330 });
    k.end = 460 + w;
    k.hint = ['You are too heavy for the wind. Carry Tora through!', 'The wind blows you back! Ride on Kuma’s head.'];
    k.plan(
      [k.go(150, or(riding, k.mate(230 + w))), k.stay(or(riding, k.mate(230 + w)), 150), k.go(330 + w)],
      [k.ride(k.me(230 + w)), k.stay(or(k.me(300 + w), (c) => !c.me.ride)), { do: 'jump', to: [k.X + 390 + w, k.Y], skip: (c) => !c.me.ride && c.me.x > k.X + 235 + w }],
    );
    k.ledge(80, 170, 206);
    k.lamp(TORA, 0, [125, 240], [k.jump(125, 206)]);
  },
  /** Kuma pushes a crate onto a plate. */
  crate(k, far = 260) {
    const x = 200;
    k.ground(0, x + far + 420);
    const n = k.crate(x);
    const pad = x + far;
    const s = k.sig({ kind: 'crate', crate: n, x0: k.X + pad - 50, x1: k.X + pad + 50, y: k.Y });
    k.block(pad + 52, pad + 72, 0, 30, 'curb');
    k.block(40, 60, 0, 30, 'curb');
    const a = k.act([[s]], 900);
    k.gate(pad + 190, a);
    k.end = pad + 420;
    k.hint = ['Push the crate onto the glowing plate.', 'Only Kuma can push the crate. Jump over it and get ready!'];
    k.plan(
      [{ do: 'push', crate: n, to: k.X + pad - 16, skip: k.me(pad + 190) }, k.go(pad + 130, k.me(pad + 190)), k.stay(open(a))],
      [k.go(pad + 130, k.me(pad + 190)), k.stay(open(a))],
    );
    k.ledge(pad - 130, pad - 20, 200);
    k.lamp(TORA, 0, [pad - 75, 234], [k.jump(pad - 75, 200)]);
  },
  /** A gap only Tora fits through. */
  squeeze(k, w = 170) {
    k.ground(0, 640 + w);
    const lever = k.lever(420 + w);
    const a = k.act([[lever]], 1100, { latch: true });
    k.block(300, 300 + w, 62, 400, 'rock', { act: a, move: [0, 70] });
    k.end = 640 + w;
    k.hint = ['Too low for you! Tora will open the way.', 'Squeeze under and ring the bell.'];
    k.plan([k.go(240, open(a)), k.stay(open(a), 240)], [k.go(420 + w, on(lever), 14), k.stay(open(a))]);
    k.ledge(300 + w + 40, 300 + w + 130, 200);
    k.lamp(TORA, 1, [300 + w + 85, 234], [k.jump(300 + w + 85, 200)]);
  },
  /** A big button for Kuma's stomp. */
  stomp(k, h = 66) {
    k.ground(0, 860);
    k.block(300, 470, 0, h, 'rock');
    const s = k.sig({ kind: 'stomp', x0: k.X + 345, x1: k.X + 425, y: k.Y + h });
    const a = k.act([[s]], 900, { latch: true });
    k.gate(640, a);
    k.end = 860;
    k.hint = ['Jump on the block. Jump, then press Stomp in the air!', 'Kuma’s stomp opens the gate. Cheer!'];
    k.plan([k.jump(385, h, on(s)), k.stomp(385, on(s)), k.go(580, k.me(640)), k.stay(open(a))], [k.go(580, k.me(640)), k.stay(open(a))]);
    k.ledge(490, 590, h + 200);
    k.lamp(TORA, 0, [540, h + 234], [k.jump(380, h), k.jump(540, h + 200)]);
  },
  /** A cracked floor over a cave: stomp through and go on below. */
  cave(k, deep = 220) {
    k.ground(0, 300);
    const s = k.sig({ kind: 'stomp', x0: k.X + 300, x1: k.X + 460, y: k.Y });
    const a = k.act([[s]], 200, { latch: true });
    k.block(300, 460, -26, 0, 'crack', { gone: a });
    k.ground(300, 1010, -deep);
    k.block(460, 800, 140 - deep, 420, 'rock');
    k.end = 1010;
    k.rise = -deep;
    k.low = -deep;
    k.hint = ['The floor is cracked! Jump, then Stomp right through it.', 'Stand back: Kuma can stomp through the floor.'];
    k.plan([k.stomp(380, on(s)), k.stay(open(a))], [k.go(180, on(s)), k.stay(open(a))]);
    k.ledge(840, 940, 190 - deep);
    k.lamp(TORA, 2, [890, 224 - deep], [k.go(800), k.jump(890, 190 - deep)]);
  },
  /** A bridge that is only there while someone holds a pad: hold it for each other. `first` holds first. */
  bridge(k, w = 640, first: number = TORA) {
    const second = first === TORA ? KUMA : TORA;
    k.ground(0, 240);
    k.ground(240 + w, 540 + w);
    const left = k.pad(first as Who, 130);
    const right = k.pad(second, 330 + w);
    const a = k.act([[left], [right]], 500);
    k.block(240, 240 + w, -14, 0, 'bridge', { solid: a });
    k.block(320, 160 + w, 330, 370, 'rock');
    k.end = 540 + w;
    const holder = [k.go(130, or(on(right), k.me(240 + w)), 16), k.stay(or(on(right), k.mate(470 + w)), 130), { ...k.go(330 + w), if: or(open(a), k.me(245 + w)) }];
    const crosser = [k.go(195, k.me(240 + w)), k.stay(or(open(a), k.me(240 + w))), k.go(330 + w, k.mate(260 + w), 16), k.stay(k.mate(260 + w), 330 + w)];
    const wordsA = 'Hold the pad so your friend can cross. Then they hold one for you!';
    const wordsB = 'Cross when the bridge is there, then hold the pad for your friend.';
    k.plan(...(first === KUMA ? [holder, crosser] : [crosser, holder]) as [Step[], Step[]]);
    k.hint = first === KUMA ? [wordsA, wordsB] : [wordsB, wordsA];
    const mid = 240 + w / 2;
    k.ledge(mid - 45, mid + 45, 176);
    k.lamp(TORA, 2, [mid, 210], [{ ...k.jump(mid, 176), if: open(a) }]);
  },
  /** Thorns under a low roof, down while someone holds a pad. */
  thorns(k, w = 340, first: number = KUMA) {
    const second = first === TORA ? KUMA : TORA;
    k.ground(0, 560 + w);
    const left = k.pad(first as Who, 130);
    const right = k.pad(second, 330 + w);
    const a = k.act([[left], [right]], 450);
    k.l.thorns.push({ x0: k.X + 250, x1: k.X + 250 + w, y: k.Y, off: a });
    k.block(230, 270 + w, 104, 400, 'rock');
    k.end = 560 + w;
    const holder = [k.go(130, or(on(right), k.me(240 + w)), 16), k.stay(or(on(right), k.mate(470 + w)), 130), { ...k.go(330 + w), if: or(open(a), k.me(245 + w)) }];
    const crosser = [k.go(195, k.me(240 + w)), k.stay(or(open(a), k.me(240 + w))), k.go(330 + w, k.mate(280 + w), 16), k.stay(k.mate(280 + w), 330 + w)];
    const wordsA = 'Your pad holds the thorns down. Wait until your friend is over!';
    const wordsB = 'Run through while the thorns are down, then hold them for your friend.';
    k.plan(...(first === KUMA ? [holder, crosser] : [crosser, holder]) as [Step[], Step[]]);
    k.hint = first === KUMA ? [wordsA, wordsB] : [wordsB, wordsA];
    k.ledge(-70, 20, 206);
    k.lamp(TORA, 0, [-25, 240], [k.jump(-25, 206)]);
  },
  /** A raft that goes over while someone holds a pad, and comes back when they let go. */
  ferry(k, far = 520, first: number = TORA) {
    ride(k, far, 0, first as Who);
  },
  /** The same, going up a cliff. */
  lift(k, high = 280, first: number = TORA) {
    ride(k, 0, high, first as Who);
  },
  /** Too far for Kuma: Tora leaps over and drops the bridge. */
  leap(k, w = 340) {
    k.ground(0, 220);
    k.ground(220 + w, 600 + w);
    const lever = k.lever(380 + w);
    const a = k.act([[lever]], 700, { latch: true });
    k.block(220, 220 + w, -14, 0, 'bridge', { solid: a });
    k.end = 600 + w;
    k.hint = ['Too far for you! Tora will put a bridge down.', 'Jump, jump again, then Dash over. Ring the bell for Kuma.'];
    k.plan([k.go(140, open(a)), k.stay(open(a), 140)], [k.go(380 + w, on(lever), 14)]);
    k.ledge(220 + w + 70, 220 + w + 160, 204);
    k.lamp(TORA, 1, [220 + w + 115, 238], [k.jump(220 + w + 115, 204)]);
  },
  /** Planks that drop: don't stop. */
  planks(k, n = 6) {
    k.ground(0, 160);
    for (let i = 0; i < n; i++) k.block(160 + i * 72, 232 + i * 72, -16, 0, 'plank', { crumble: k.l.crumbles++ });
    const x = 160 + n * 72;
    k.ground(x, x + 220);
    k.end = x + 220;
    k.hint = ['The planks drop under you. Keep walking!', 'The planks drop, but slowly for you. Off you go!'];
    k.plan([], []);
    const mid = 160 + Math.floor(n / 2) * 72;
    k.ledge(mid - 45, mid + 45, 176);
    k.lamp(TORA, 0, [mid, 210], [k.jump(mid, 176)]);
  },
  /** Lily leaves that sink under Kuma. */
  lilies(k, n = 4) {
    k.ground(0, 170);
    const each = 185;
    for (let i = 0; i < n; i++) k.block(255 + i * each, 355 + i * each, -14, 0, 'lily', { crumble: k.l.crumbles++, light: true, thin: true });
    const x = 255 + n * each;
    k.ground(x, x + 220);
    k.l.waters.push({ x0: k.X + 170, x1: k.X + x, y: k.Y - 60, bed: k.Y - KILL - 100 });
    k.end = x + 220;
    k.hint = ['The leaves sink under you. Hop, hop, hop!', 'You are light: the leaves hold you. Kuma has to be quick!'];
    k.plan([], []);
    const mid = 305 + Math.floor((n - 1) / 2) * each;
    k.ledge(mid - 40, mid + 40, 190);
    k.lamp(TORA, 0, [mid, 224], [k.go(mid), k.jump(mid, 190)]);
  },
  /** Logs that slide to and fro over a drop. */
  logs(k, n = 2) {
    k.ground(0, 170);
    for (let i = 0; i < n; i++) k.block(235 + i * 300, 365 + i * 300, -18, 0, 'log', { thin: true, slide: { by: [110, 0], ms: 4600, phase: i * 0.31 } });
    const x = 235 + n * 300;
    k.ground(x, x + 220);
    k.end = x + 220;
    k.hint = ['The logs slide. Wait until one is near, then jump!', 'The logs slide. Watch, then jump!'];
    const over: Step[] = [];
    const first = k.l.blocks.length - n - 1;
    for (let i = 0; i < n; i++) over.push(k.onto(first + i, k.me(x)));
    over.push(k.jump(x + 60, 0, k.me(x), 60));
    k.plan(over, over.map((s) => ({ ...s })));
    k.ledge(70, 150, 206);
    k.lamp(TORA, 0, [110, 240], [k.jump(110, 206)]);
  },
  /** Falling rocks (or icicles): the dust shows where. */
  rocks(k, n = 3, ice = 0) {
    const w = 240 + n * 150;
    k.ground(0, w + 120);
    for (let i = 0; i < n; i++) k.l.drops.push({ x: k.X + 220 + i * 150, w: 46, top: k.Y + 400, y: k.Y, ms: 2700, phase: (i * 0.37) % 1, ...(ice ? { ice: true } : {}) });
    k.end = w + 120;
    const words = ice ? 'Icicles! Wait for a shaky one to drop, then run.' : 'Falling rocks! Wait for one to drop, then run under.';
    k.hint = [words, words];
    k.plan([], []);
    k.ledge(50, 140, 206);
    k.lamp(TORA, 0, [95, 240], [k.jump(95, 206)]);
  },
  /** Kuma's stomp on one end of the see-saw throws Tora up to the bell. */
  seesaw(k, h = 410) {
    k.ground(0, 900);
    k.block(250, 510, 0, 12, 'saw', { thin: true });
    k.l.saws.push({ x0: k.X + 245, x1: k.X + 345, t0: k.X + 415, t1: k.X + 515, y: k.Y + 12, v: [30, 930] });
    const lever = k.lever(640, h);
    const a = k.act([[lever]], 1700, { latch: true });
    k.block(560, 720, 0, h, 'pillar', { act: a, move: [0, -h] });
    k.end = 900;
    k.hint = ['When Tora is on the far end, jump and Stomp on this end!', 'Stand on the far end of the see-saw. Hold right when you fly!'];
    k.plan(
      [k.go(295, on(lever), 20), k.stay(or(on(lever), (c) => c.mate.ground && c.mate.x > k.X + 420 && c.mate.x < k.X + 510), 295), k.stomp(295, or(on(lever), (c) => c.mate.y > k.Y + 60)), k.stay(or(open(a), (c) => !on(lever)(c) && c.mate.ground && c.mate.y < k.Y + 40), 295), k.again(on(lever))],
      [k.go(465, on(lever), 14), k.stay(or(on(lever), (c) => c.me.y > k.Y + 40), 465), k.jump(640, h, on(lever)), k.go(640, on(lever), 14), k.again(on(lever)), k.stay(open(a))],
    );
    k.ledge(90, 180, 206);
    k.lamp(TORA, 0, [135, 240], [k.jump(135, 206)]);
  },
  /** Scales: Kuma's weight on one pan lifts Tora on the other. */
  scales(k, h = 330) {
    k.ground(0, 330);
    k.ground(330, 430, -30);
    k.ground(430, 860);
    const kuma = k.pad(KUMA, 200, 0, undefined, 96);
    const up = k.l.acts.length;
    const pan = k.block(332, 428, -20, 0, 'pan', { act: up, move: [0, h], thin: true });
    // Only with Tora aboard, so it is down again for another go.
    k.act([[kuma, k.sig({ kind: 'on', who: TORA, block: pan })]], 1700);
    const lever = k.lever(520, h);
    const a = k.act([[lever]], 1500, { latch: true });
    k.block(440, 600, 0, h, 'pillar', { act: a, move: [0, -h] });
    k.end = 860;
    k.hint = ['Your weight on the pan lifts Tora up. Stay there!', 'Stand on the other pan. Kuma’s weight lifts you to the bell.'];
    k.plan(
      [k.go(200, open(a), 20), k.stay(open(a), 200)],
      [k.go(380, on(lever), 16), k.stay(or(on(lever), (c) => c.me.block === pan && c.act(up) > 0.97), 380), k.go(520, on(lever), 14), k.stay(open(a))],
    );
    k.ledge(60, 150, 206);
    k.lamp(TORA, 0, [105, 240], [k.jump(105, 206)]);
  },
  /** Kuma works the bellows, and the wind lifts Tora. */
  bellows(k, h = 380) {
    k.ground(0, 860);
    const kuma = k.pad(KUMA, 180, 0, undefined, 90);
    const blow = k.act([[kuma]], 400);
    k.l.winds.push({ x0: k.X + 330, x1: k.X + 435, y0: k.Y - 10, y1: k.Y + h + 60, lift: true, act: blow });
    const lever = k.lever(520, h);
    const a = k.act([[lever]], 1600, { latch: true });
    k.block(440, 600, 0, h, 'pillar', { act: a, move: [0, -h] });
    k.end = 860;
    k.hint = ['Stand on the bellows to blow Tora up.', 'Stand on the grate. Kuma’s bellows blow you up to the bell.'];
    k.plan(
      [k.go(180, open(a), 20), k.stay(open(a), 180)],
      [k.go(382, or(on(lever), (c) => c.me.y > k.Y + 40), 14), k.stay(or(on(lever), (c) => c.me.y > k.Y + h + 14), 382), k.jump(520, h, on(lever)), k.go(520, on(lever), 14), k.stay(open(a))],
    );
    k.ledge(640, 730, 206);
    k.lamp(TORA, 5, [685, 240], [k.jump(685, 206)]);
  },
  /** Kuma's lamp shows the tune; Tora hops on the drums in that order. */
  drums(k, n = 3) {
    const w = 330 + n * 120;
    k.ground(0, w + 260);
    const lamp = k.pad(KUMA, 130, 0, undefined, 90);
    const see = k.act([[lamp]], 200);
    const pads: number[] = [];
    for (let i = 0; i < n; i++) {
      k.ledge(302 + i * 120, 358 + i * 120, 66, 'stump');
      pads.push(k.pad(TORA, 330 + i * 120, 66, undefined, 56));
    }
    const order = pads.map((_, i) => i);
    do {
      for (let i = n - 1; i > 0; i--) {
        const j = Math.floor(k.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      // Never straight along: that would solve itself.
    } while (order.every((v, i) => v === i) || order.every((v, i) => v === n - 1 - i));
    const o = k.l.orders.push({ pads, order, sign: [k.X + 270 + n * 60, k.Y + 250], see }) - 1;
    const s = k.sig({ kind: 'order', order: o });
    const a = k.act([[s]], 900, { latch: true });
    k.gate(w + 40, a);
    k.end = w + 260;
    k.hint = ['Stand by the lamp so the sign lights up for Tora.', 'Hop on the drums in the order the sign shows.'];
    const hop: Step[] = [k.stay(or(on(lamp), on(s)), 230)];
    for (let i = 0; i < n; i++) {
      const at = 330 + order[i] * 120;
      const done: Test = (c) => c.order(o) !== i;
      hop.push(k.go(at, done, 10), k.jump(at, 66, done, 22), k.go(at + 60, on(s), 12));
    }
    hop.push({ ...k.go(230, on(s)) }, k.stay(open(a)));
    k.plan([k.go(130, on(s), 20), k.stay(on(s), 130), k.go(w - 10, open(a)), k.stay(open(a))], hop);
    k.ledge(w + 90, w + 180, 206);
    k.lamp(TORA, hop.length, [w + 135, 240], [k.jump(w + 135, 206)]);
  },
  /** The tide comes and goes: cross from stone to stone while it is out. */
  tide(k, n = 2) {
    k.ground(0, 180);
    const w = 260;
    const x = 180 + n * (w + 110) + w;
    k.ground(180, x, -50, { look: 'stone' });
    for (let i = 0; i < n; i++) k.block(180 + w + i * (w + 110), 290 + w + i * (w + 110), -50, 10, 'stone');
    k.ground(x, x + 220);
    k.l.waters.push({ x0: k.X + 180, x1: k.X + x, y: k.Y - 2, bed: k.Y - 50, tide: { low: k.Y - 46, ms: 7400, phase: 0 } });
    k.end = x + 220;
    k.hint = ['Run to the next stone while the tide is out!', 'Run to the next stone while the tide is out!'];
    const steps = (): Step[] => {
      const s: Step[] = [];
      for (let i = 0; i <= n; i++) s.push({ ...k.go(i < n ? 235 + w + i * (w + 110) : x + 60, k.me(i < n ? 200 + w + i * (w + 110) : x + 10), 24), look: 2600 } as Step);
      return s;
    };
    k.plan(steps(), steps());
    k.ledge(60, 140, 206);
    k.lamp(TORA, 0, [100, 240], [k.jump(100, 206)]);
  },
  /** Two pads at once open a gate for a few seconds. */
  both(k, h = 200) {
    k.ground(0, 980);
    const kuma = k.pad(KUMA, 230);
    k.ledge(350, 460, h);
    const tora = k.pad(TORA, 405, h, undefined, 90);
    const a = k.act([[kuma, tora]], 500, { hold: 6000 });
    k.gate(740, a);
    k.end = 980;
    k.hint = ['Stand on your pad with Tora on theirs. Then run!', 'Up to your pad while Kuma is on theirs. Then run!'];
    const past = k.me(740);
    k.plan(
      [k.go(230, or(open(a), past), 16), k.stay(or(open(a), past), 230), k.go(800, past)],
      [k.jump(405, h, or(open(a), past)), k.stay(or(open(a), past), 405), k.go(800, past)],
    );
    k.ledge(560, 650, 206);
    k.lamp(TORA, 0, [605, 240], [k.jump(605, 206)]);
  },
  /** The crate is a step up. */
  climb(k, h = 124) {
    k.ground(0, 470);
    const n = k.crate(210);
    k.block(30, 50, 0, 30, 'curb');
    k.ground(470, 860, h);
    k.end = 860;
    k.rise = h;
    k.hint = ['Too high! Push the crate to the wall and climb up.', 'You can jump up. Kuma needs the crate as a step.'];
    k.plan(
      [{ do: 'push', crate: n, to: k.X + 470 - CRATE / 2 - 2, skip: k.me(480) }, k.jump(470 - CRATE / 2, CRATE, k.me(480), 26), k.jump(530, h, k.me(480), 50)],
      [k.jump(560, h, k.me(480), 60)],
    );
    k.ledge(600, 690, h + 200);
    k.lamp(TORA, 1, [645, h + 234], [k.jump(645, h + 200)]);
  },
  /** Giant snowballs: up on a shelf until they have gone by, or jump right over. */
  snowball(k, n = 2) {
    const w = 260 + n * 300;
    k.ground(0, w + 200);
    for (let i = 0; i < n; i++) k.ledge(250 + i * 300, 360 + i * 300, 76);
    k.l.rollers.push({ x0: k.X + w + 90, x1: k.X + 40, y: k.Y, r: 32, v: 270, ms: 5200, phase: 0.35 });
    k.end = w + 200;
    k.hint = ['Snowballs! Hop up on a shelf, or jump right over.', 'Snowballs! Jump right over them.'];
    k.plan([], []);
    k.ledge(150, 230, 230);
    k.lamp(TORA, 0, [190, 264], [k.jump(190, 230)]);
  },
  /** Slippery, with gaps. */
  slip(k, n = 2) {
    let x = 0;
    for (let i = 0; i <= n; i++) {
      k.ground(x, x + 260, 0, { ice: true, look: 'ice' });
      x += 260 + 95;
    }
    x -= 95;
    k.ground(x, x + 160);
    k.end = x + 160;
    k.hint = ['Slippery! Let go early to stop.', 'Slippery! Let go early to stop.'];
    k.plan([], []);
    k.ledge(120, 210, 200);
    k.lamp(TORA, 0, [165, 234], [k.jump(165, 200)]);
  },
  /** Tora on top, Kuma below: each opens the other's next gate. */
  lanes(k) {
    k.ground(0, 1160);
    k.block(230, 950, 136, 156, 'deck');
    const b1 = k.pad(KUMA, 330);
    const t1 = k.pad(TORA, 560, 156);
    const b2 = k.pad(KUMA, 720);
    const gates = [b1, t1, b2].map((s) => k.act([[s]], 600, { latch: true }));
    k.block(420, 444, 156, 560, 'gate', { act: gates[0], move: [0, 420] });
    k.block(620, 644, 0, 136, 'gate', { act: gates[1], move: [0, -160] });
    k.block(830, 854, 156, 560, 'gate', { act: gates[2], move: [0, 420] });
    // No going round: Tora's way on below is shut until the top is done.
    const end = k.pad(TORA, 905, 156);
    const last = k.act([[end]], 600, { latch: true });
    k.block(926, 950, 0, 136, 'gate', { act: last, move: [0, -160] });
    k.end = 1160;
    k.hint = ['Go along the bottom. Each pad opens the next gate up top!', 'Double jump up and go along the top. Your pads open Kuma’s gates!'];
    k.plan(
      [k.go(330, open(gates[0]), 16), k.stay(open(gates[1]), 400), k.go(720, open(gates[2]), 16), k.stay(open(last), 780)],
      [k.jump(270, 156, or(open(last), (c) => c.me.y > k.Y + 150)), k.stay(open(gates[0]), 370), k.go(560, open(gates[1]), 16), k.again(or(on(t1), (c) => c.act(gates[1]) > 0.02)), k.stay(open(gates[2])), k.go(905, open(last), 16)],
    );
    k.ledge(690, 780, 340);
    k.lamp(TORA, 4, [735, 374], [k.jump(735, 340)]);
  },
};

/** A raft or lift: it goes over with one on board while the other holds a pad, and comes back by itself when it is empty. */
function ride(k: Kit, far: number, high: number, first: Who) {
  const second = first === TORA ? KUMA : TORA;
  const a0 = 240;
  const w = 150;
  const x = a0 + w + far + 20;
  k.ground(0, a0);
  if (high) k.ground(a0, x, -14);
  k.ground(x, x + 340, high);
  const left = k.pad(first, 120);
  const act = k.l.acts.length;
  const raft = k.block(a0 + 5, a0 + w + 5, -14, 0, high ? 'lift' : 'raft', { act, move: [far, high] });
  const [boardA, boardB] = ([first, second] as Who[]).map((who) => k.sig({ kind: 'on', who, block: raft }));
  const right = k.pad(second, x + 130, high);
  k.act([[left, boardB], [right, boardA]], (Math.hypot(far, high) / 170) * 1000);
  k.end = x + 340;
  k.rise = high;
  const there = open(act);
  const over = (c: Ctx) => c.me.x > k.X + x + 10;
  const mateOver: Test = or(k.mate(x + 10));
  const aboard: Test = (c) => c.me.block === raft;
  const mid = a0 + 5 + w / 2;
  const crosser = [
    k.go(a0 - 50, or(over, aboard)), k.stay(or(over, aboard, shut(act)), a0 - 50), k.go(mid, or(over, there), 20),
    k.stay(or(over, there)), k.go(x + 130, mateOver, 16), k.stay(mateOver, x + 130),
  ];
  const holder = [
    k.go(120, or(over, aboard, mateOver), 16), k.stay(or(over, aboard, mateOver), 120), k.go(a0 - 50, or(over, aboard)), k.stay(or(over, aboard, shut(act)), a0 - 50),
    k.go(mid, or(over, there), 20), k.stay(or(over, there, (c) => !mateOver(c) && !c.mate.out)), k.again(or(over, there)), k.go(x + 200),
  ];
  const thing = high ? 'lift' : 'raft';
  const wordsA = `Stand on the pad to send your friend over. Then the ${thing} comes back for you!`;
  const wordsB = `Ride the ${thing} over, then stand on the far pad for your friend.`;
  k.plan(...(first === KUMA ? [holder, crosser] : [crosser, holder]) as [Step[], Step[]]);
  k.hint = first === KUMA ? [wordsA, wordsB] : [wordsB, wordsA];
  k.ledge(-70, 20, 206);
  k.lamp(TORA, 0, [-25, 240], [k.jump(-25, 206)]);
}

export const mulberry = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const LOOKS: Look[] = ['ground', 'ground', 'rock', 'rock', 'ground'];

/** `lamps`: which stages have a lantern (three in a level, none in a trek). */
export function build(name: string, world: number, specs: readonly Spec[], seed: number, o: { lamps: readonly number[]; fires: readonly number[]; trek?: boolean }): Level {
  const l: Level = {
    name, world, flags: [], stages: [], blocks: [], signals: [], acts: [], crates: [], waters: [], thorns: [], drops: [], rollers: [], winds: [], saws: [], orders: [],
    lamps: [], fires: [...o.fires], crumbles: 0, trek: !!o.trek,
  };
  const random = mulberry(seed);
  const look = LOOKS[world] ?? 'ground';
  let x = 0;
  let y = 0;
  const flag = () => {
    l.blocks.push({ x0: x, x1: x + FLAG_W, y0: y - DEEP, y1: y, look });
    l.flags.push({ x: x + FLAG_W / 2, y });
    x += FLAG_W;
  };
  // A cliff behind the start.
  l.blocks.push({ x0: -420, x1: 0, y0: -DEEP, y1: 640, look: 'rock' });
  flag();
  specs.forEach(([kind, a, b], i) => {
    const k = new Kit(l, x, y, random, look);
    KINDS[kind](k, a, b);
    const plan = k.steps;
    if (k.lampAt && o.lamps.includes(i)) {
      const { who, before, at, after } = k.lampAt;
      const n = l.lamps.push([x + at[0], y + at[1]]) - 1;
      const got: Test = (c) => c.lamp(n);
      plan[who].splice(after, 0, ...before.map((s) => ({ ...s, lamp: n, skip: s.skip ? or(s.skip, got) : got })));
    }
    // Off to the next flag.
    for (const who of [KUMA, TORA] as const) plan[who].push({ do: 'go', x: x + k.end + FLAG_W / 2 + (who === KUMA ? -40 : 40) });
    l.stages.push({ kind, kill: y + Math.min(0, k.low) - KILL, plan, hint: k.hint });
    x += k.end;
    y += k.rise;
    flag();
  });
  l.blocks.push({ x0: x, x1: x + 500, y0: y - DEEP, y1: y + 640, look: 'rock' });
  return l;
}
