/**
 * What the board shows (docs/RUMBLE-PLAN.md). The rules send each picture of the match with a list of what has just happened;
 * this acts it out step by step (move, bonk, hearts, pop), then settles on the picture itself, so the board can never drift
 * from the rules.
 */
import { CARDS, K } from '../../../shared/rumble/cards';
import { unpack, type Happened, type RumbleView, type Unit } from '../../../shared/rumble/duo';
import type { Cue } from './sound';

export interface Shown extends Unit {
  /** Bonking somebody this way now (in squares). */
  lunge?: [number, number];
  hurt?: number;
  gone?: 'pop' | 'home';
  fresh?: boolean;
}
export interface Float { key: number; at: number; text: string; kind: 'hurt' | 'heal' | 'grow' | 'spark' }
export interface Scene {
  units: Shown[];
  floats: Float[];
  /** A card the other side has just played, held up for a moment. */
  card: number | null;
  /** Whose turn has just begun, for the banner. */
  banner: 'mine' | 'theirs' | null;
  board: string;
  busy: boolean;
}

const COLS = 7;
const STEP: Record<string, number> = { t: 650, c: 0, w: 350, s: 420, m: 380, a: 230, h: 150, b: 240, g: 260, i: 260, r: 200, x: 260, d: 60, q: 260, z: 600 };

export class Stage {
  scene: Scene = { units: [], floats: [], card: null, banner: null, board: '', busy: false };
  private seen = 0;
  private started = false;
  private queue: RumbleView[] = [];
  private running = false;
  private keys = 0;
  private closed = false;
  constructor(private show: (s: Scene) => void, private cue: (c: Cue) => void, private calm: boolean) {}

  close() { this.closed = true; }

  private set(change: Partial<Scene>) {
    this.scene = { ...this.scene, ...change };
    if (!this.closed) this.show(this.scene);
  }

  put(v: RumbleView) {
    const newest = v.log.at(-1)?.[0] ?? 0;
    // The first picture, or a new round: straight to it.
    if (!this.started || newest < this.seen) {
      this.started = true;
      this.queue = [];
      this.seen = newest;
      this.settle(v);
      this.set({ banner: v.mine ? 'mine' : 'theirs' });
      setTimeout(() => this.set({ banner: null }), 1200);
      return;
    }
    this.queue.push(v);
    if (!this.running) void this.run();
  }

  private settle(v: RumbleView) {
    this.set({ units: v.units.map(unpack), board: v.board, busy: false });
  }

  private wait(ms: number) {
    // Behind (a slow device, or a burst after bad wifi): hurry up.
    return new Promise((ok) => setTimeout(ok, (this.calm ? 0.7 : 1) * ms * (this.queue.length > 2 ? 0.25 : 1)));
  }

  private async run() {
    this.running = true;
    while (this.queue.length && !this.closed) {
      const v = this.queue.shift() as RumbleView;
      const fresh = v.log.filter((e) => e[0] > this.seen);
      if (fresh.length) {
        this.set({ busy: true });
        for (const e of fresh) {
          this.seen = e[0];
          const ms = this.act(e);
          if (ms) await this.wait(ms);
          if (this.closed) return;
        }
      }
      this.settle(v);
    }
    this.running = false;
  }

  private change(u: number, change: (x: Shown) => Partial<Shown>) {
    this.set({ units: this.scene.units.map((x) => (x.u === u ? { ...x, ...change(x) } : x)) });
  }
  private float(at: number, text: string, kind: Float['kind']) {
    const key = ++this.keys;
    this.set({ floats: [...this.scene.floats, { key, at, text, kind }] });
    setTimeout(() => this.set({ floats: this.scene.floats.filter((f) => f.key !== key) }), 1100);
  }

  /** Shows one thing happening; gives back how long to look at it. */
  private act([, what, a = 0, b = 0, c = 0, d = 0, e = 0, f = 0, g = 0]: Happened): number {
    const x = this.scene.units.find((o) => o.u === a);
    switch (what) {
      case 't':
        this.set({ banner: a === 0 ? 'mine' : 'theirs' });
        if (a === 0) this.cue('turn');
        setTimeout(() => this.set({ banner: null }), 1000);
        break;
      case 'c':
        this.cue('card');
        // My own card: I know what it was.
        if (a !== 1) return 0;
        this.set({ card: b });
        setTimeout(() => this.set({ card: null }), 1300);
        return 900;
      case 'w': this.cue('spark'); break;
      case 's':
        this.cue('land');
        this.set({ units: [...this.scene.units.filter((o) => o.u !== a), { u: a, c: b, s: c as 0 | 1, at: d, power: e, h: f, m: f, k: g, moved: !(g & K.dash), hit: !(g & K.dash), ice: 0, fresh: true }] });
        break;
      case 'm':
        this.cue('step');
        this.change(a, () => ({ at: b }));
        break;
      case 'a': {
        const y = this.scene.units.find((o) => o.u === b);
        if (!x || !y) return 0;
        this.cue('bonk');
        const lunge: [number, number] = [(y.at % COLS) - (x.at % COLS), Math.floor(y.at / COLS) - Math.floor(x.at / COLS)];
        this.change(a, () => ({ lunge, hit: true }));
        setTimeout(() => this.change(a, () => ({ lunge: undefined })), 260);
        break;
      }
      case 'h':
        if (!x) return 0;
        if (b) this.float(x.at, b > 0 ? `+${b}` : String(b), b > 0 ? 'heal' : 'hurt');
        if (b > 0) this.cue('heal');
        this.change(a, (o) => ({ h: c, ...(b < 0 ? { hurt: (o.hurt ?? 0) + 1 } : {}) }));
        break;
      case 'b':
        this.cue('bubble');
        if (x) this.float(x.at, 'Pop!', 'grow');
        this.change(a, (o) => ({ k: o.k & ~K.bubble }));
        break;
      case 'g':
        this.cue('grow');
        if (x) this.float(x.at, d !== x.k ? '🫧' : '▲', 'grow');
        this.change(a, (o) => ({ power: b, h: c, m: Math.max(o.m, c), k: d }));
        break;
      case 'i':
        this.cue('ice');
        this.change(a, () => ({ ice: 2 }));
        break;
      case 'r': this.change(a, () => ({ moved: false, hit: false })); break;
      case 'x':
        this.cue('poof');
        this.change(a, () => ({ gone: b ? 'home' : 'pop' }));
        setTimeout(() => this.set({ units: this.scene.units.filter((o) => o.u !== a || !o.gone) }), 420);
        break;
      case 'q': {
        this.cue('spark');
        const champion = this.scene.units.find((o) => o.c === -1 && o.s === a);
        if (champion) this.float(champion.at, `+${b} ✨`, 'spark');
        break;
      }
      case 'z': this.cue('rumble'); break;
    }
    return STEP[what] ?? 0;
  }
}

export const nameOf = (x: Unit, champion: string) => (x.c === -1 ? champion : CARDS[x.c].name);
