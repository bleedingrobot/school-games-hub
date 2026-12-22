/**
 * Egg Attack's picture and the pupil's own T-rex. Views come from the rules (shared/egg/duo.ts) 20 times a second and are shown a
 * moment late, so everything glides; the pupil's own T-rex runs, jumps and chomps at once in this page and says where it is and
 * which moment it is showing. Backdrops and creatures: Egg Attack by Aik Kuypers (MIT).
 */
import { DINOS, G, KINDS, LANDS, NESTS, REX, STEP_MS, WILD_FROM, type Kind, type LandId, type RexId } from '../../../shared/egg/config';
import { BEAST_BITS, REX_BITS, type EggPick, type EggView } from '../../../shared/egg/duo';
import { landAt, runStep, WET, wetAt, type Body, type EggEvent, type What } from '../../../shared/egg/sim';
import { draw, foodFrame, frameOf, type Anim } from './art';
import type { Controls } from './controls';

export type Heard = What | 'cheer' | 'sorry';
const BACKDROPS = import.meta.glob<string>('./art/bg/*.webp', { eager: true, query: '?url', import: 'default' });
export const backdropOf = (land: LandId) => BACKDROPS[`./art/bg/${land}.webp`];

const ANIMS: readonly Anim[] = ['idle', 'move', 'attack', 'hurt'];
/** The picture is this wide at least, in the world's own pixels, and this high. */
const WIDE = 430;
const HIGH = 270;
const SEND_MS = 66;
/** How far behind the newest view it draws, in steps: a view comes every three. */
const BEHIND = 3.5;

interface Bit { x: number; y: number; vx: number; vy: number; col: string; size: number; life: number; heart: boolean }
interface Ring { x: number; y: number; r: number; most: number; col: string }
interface Arc { x: number; y: number; dir: number; life: number; col: string }
interface Word { x: number; y: number; words: string; col: string; life: number }
interface Runner { kind: Kind; x: number; y: number; dir: number; life: number }

const hash = (n: number) => {
  let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
};
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

export class Stage {
  /** My own wifi is away: the computer has my T-rex. */
  away = false;
  /** Big buttons cover the bottom: the ground sits a little higher. */
  touch = false;
  names: [string, string] = ['', ''];
  private readonly c: CanvasRenderingContext2D;
  private readonly images = new Map<LandId, HTMLImageElement>();
  private views: EggView[] = [];
  private offsets: number[] = [];
  private offset: number | null = null;
  private shown = 0;
  private seat: 0 | 1 = 0;
  private picks: [EggPick, EggPick] | null = null;
  private nest = 0;
  readonly body: Body = { x: 0, y: G, vx: 0, vy: 0, face: 1 };
  private was = { x: 0, y: G };
  private fix = -1;
  private kick = 0;
  private extra = 0;
  private biteT = 0;
  private biteCd = 0;
  private sentAt = 0;
  private lastEvent = 0;
  private due: { at: number; e: EggEvent }[] = [];
  private camera = 0;
  private shake = 0;
  private tick = 0;
  private ate = 0;
  private sad = 0;
  private ended = '';
  private mateBite = 0;
  private bits: Bit[] = [];
  private rings: Ring[] = [];
  private arcs: Arc[] = [];
  private words: Word[] = [];
  private runners: Runner[] = [];
  private frame = 0;
  private last = performance.now();
  private family = 'sans-serif';
  private readonly resize: ResizeObserver;
  private size = { w: WIDE, h: HIGH, k: 2 };

  constructor(private readonly o: {
    canvas: HTMLCanvasElement; controls: Controls; send: (move: unknown) => void; sound: (h: Heard) => void; open: () => boolean; calm: boolean;
  }) {
    this.c = o.canvas.getContext('2d') as CanvasRenderingContext2D;
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(o.canvas);
    this.fit();
    const loop = (at: number) => {
      this.frame = requestAnimationFrame(loop);
      const ms = clamp(at - this.last, 0, 250);
      this.last = at;
      this.run(ms);
      this.paint();
    };
    this.frame = requestAnimationFrame(loop);
  }
  close() {
    cancelAnimationFrame(this.frame);
    this.resize.disconnect();
  }
  private fit() {
    const { clientWidth: w, clientHeight: h } = this.o.canvas;
    if (!w || !h) return;
    const scale = Math.min(h / HIGH, w / WIDE);
    const k = clamp(Math.round(scale * Math.min(2, window.devicePixelRatio || 1)), 1, 4);
    this.size = { w: Math.ceil(w / scale), h: Math.ceil(h / scale), k };
    this.o.canvas.width = this.size.w * k;
    this.o.canvas.height = this.size.h * k;
    this.family = getComputedStyle(this.o.canvas).fontFamily || 'sans-serif';
  }

  /** Who is playing, for a new round. */
  players(seat: 0 | 1, picks: [EggPick, EggPick], nest: number) {
    [this.seat, this.picks, this.nest] = [seat, picks, nest];
    this.image(landAt(nest, 0));
  }
  /** A new round: forget the old one. */
  reset() {
    Object.assign(this, { views: [], offsets: [], offset: null, shown: 0, fix: -1, kick: 0, lastEvent: 0, due: [], bits: [], rings: [], arcs: [], words: [], runners: [], biteT: 0, biteCd: 0, ended: '', ate: 0, sad: 0 });
  }

  show(v: EggView) {
    const old = this.views[this.views.length - 1];
    if (old && v.t < old.t) this.reset();
    const now = performance.now() / STEP_MS;
    if (v.p !== 'play' || old?.p !== 'play') {
      // Play is standing still: nothing to glide between.
      this.offsets = [];
      this.offset = null;
      this.shown = v.t;
      this.views = [v];
    } else {
      this.views.push(v);
      while (this.views.length > 30 || (this.views.length > 2 && this.views[1].t <= this.shown)) this.views.shift();
    }
    if (v.p === 'play') {
      this.offsets.push(v.t - now);
      if (this.offsets.length > 40) this.offsets.shift();
    }
    this.nest = v.k;
    const [fix, kick, kvx] = v.m;
    const mine = v.r[this.seat];
    if (fix !== this.fix) {
      this.fix = fix;
      this.kick = kick;
      Object.assign(this.body, { x: mine[0], y: mine[1], vx: 0, vy: 0, face: mine[3] & REX_BITS.left ? -1 : 1 });
      this.was = { x: mine[0], y: mine[1] };
    } else if (kick > this.kick) {
      this.kick = kick;
      this.body.vx = kvx;
      this.body.vy = -2.4;
    }
    for (const e of v.e) {
      if (e[0] <= this.lastEvent) continue;
      this.lastEvent = e[0];
      this.due.push({ at: v.t, e });
    }
    if (v.p === 'done' && this.ended !== `${v.k}:${v.z}`) {
      this.ended = `${v.k}:${v.z}`;
      this.o.sound(v.z === 2 ? 'cheer' : 'sorry');
    }
  }
  private get latest(): EggView | undefined { return this.views[this.views.length - 1]; }
  /** May I move now? */
  private free(v = this.latest) {
    return !!v && v.p === 'play' && !this.away && !(v.r[this.seat][3] & (REX_BITS.down | REX_BITS.ai));
  }
  chomp() {
    const v = this.latest;
    if (!v || !this.free(v) || this.biteCd > 0 || v.r[this.seat][3] & REX_BITS.stun) return;
    if (v.r[this.seat][5] >= 0) this.biteCd = 10;
    else {
      this.biteT = REX.bite;
      this.biteCd = REX.biteEvery;
      this.arcs.push({ x: this.body.x + this.body.face * 26, y: this.body.y - 20, dir: this.body.face, life: 8, col: '#fff8c0' });
      this.o.sound('bite');
    }
    this.say({ b: 1 });
  }
  roar() {
    if (this.free() && (this.latest as EggView).r[this.seat][7] > 0) this.say({ r: 1 });
  }
  private say(more: object = {}) {
    const b = this.body;
    this.sentAt = performance.now();
    this.o.send({ x: Math.round(b.x * 10) / 10, y: Math.round(b.y * 10) / 10, v: Math.abs(b.vx) < 0.1 ? b.face * 0.01 : Math.round(b.vx * 100) / 100, t: Math.round(this.shown), n: this.fix, ...more });
  }

  // ---- time goes by ----

  private run(ms: number) {
    const v = this.latest;
    this.extra += ms;
    if (v?.p === 'play' && this.offsets.length) {
      // The clock follows the views that came a little late, so nearly every one is here before it is needed.
      const sorted = [...this.offsets].sort((a, b) => a - b);
      const want = sorted[Math.floor(sorted.length * 0.15)] - BEHIND;
      this.offset = this.offset === null || Math.abs(want - this.offset) > 40 ? want : this.offset + clamp(want - this.offset, -0.25, 0.1);
      this.shown = clamp(performance.now() / STEP_MS + this.offset, this.shown, v.t);
    }
    for (const d of this.due.filter((x) => x.at <= this.shown + 0.5)) this.happen(d.e);
    this.due = this.due.filter((x) => x.at > this.shown + 0.5);
    const keys = this.o.open() ? this.o.controls.read() : { mx: 0, jump: false };
    for (; this.extra >= STEP_MS; this.extra -= STEP_MS) {
      this.tick++;
      this.effects();
      if (this.biteT > 0) this.biteT--;
      if (this.biteCd > 0) this.biteCd--;
      this.was = { x: this.body.x, y: this.body.y };
      if (!v || !this.free(v)) continue;
      const mine = v.r[this.seat];
      const T = this.picks?.[this.seat].rex ?? 'rex';
      const half = v.k < 0 ? 700 : NESTS[v.k].half;
      if (runStep(this.body, keys.mx, keys.jump, { type: T, carry: mine[5] >= 0, slow: !!(mine[3] & REX_BITS.slow), stun: !!(mine[3] & REX_BITS.stun), nest: v.k, half })) {
        this.o.sound('jump');
        this.say();
      }
    }
    if (this.free(v) && performance.now() - this.sentAt >= SEND_MS) this.say();
  }
  private burst(x: number, y: number, n: number, cols: string[], wide: number, up: number, life: number, heart = false) {
    if (this.o.calm) n = Math.ceil(n / 3);
    for (let i = 0; i < n && this.bits.length < 240; i++) {
      this.bits.push({ x: x + (Math.random() - 0.5) * 10, y: y + (Math.random() - 0.5) * 8, vx: (Math.random() - 0.5) * wide, vy: -Math.random() * up, col: cols[Math.floor(Math.random() * cols.length)], size: Math.random() < 0.35 ? 3 : 2, life: life + Math.random() * 14, heart });
    }
  }
  private word(x: number, y: number, words: string, col = '#fff') {
    this.words.push({ x, y, words, col, life: 60 });
    if (this.words.length > 8) this.words.shift();
  }
  private happen([, what, x, y, more]: EggEvent) {
    const me = this.seat;
    const near = Math.abs(x - this.body.x) < this.size.w * 0.75;
    if ((what === 'bite' && Math.abs(more) - 1 === me && !this.away) || (what === 'jump' && more === me && !this.away)) return;
    if (near || ['baby', 'meal', 'raid', 'boss', 'wave'].includes(what)) this.o.sound(what);
    const dust = ['#e0cca8', '#b89868', '#8c6e46'];
    switch (what) {
      case 'bite': this.arcs.push({ x: x + Math.sign(more) * 6, y: y - 6, dir: Math.sign(more), life: 8, col: '#fff8c0' }); break;
      case 'swipe': this.arcs.push({ x, y, dir: more, life: 10, col: '#ff9a5a' }); break;
      case 'sweep': this.rings.push({ x, y, r: 6, most: 60, col: '#ff9a5a' }); this.burst(x, G, 12, dust, 5, 1.8, 16); break;
      case 'hit': this.burst(x, y, 9, ['#ffe858', '#ffffff', '#ffb45c'], 3.4, 2.6, 16); break;
      case 'clang': this.burst(x, y, 5, ['#e0e8ff', '#a8b8d8'], 2.8, 2.2, 12); break;
      case 'stop': this.burst(x, y, 8, ['#ffffff', '#ffe858'], 3.4, 2.6, 14); this.word(x, y - 6, 'Stopped!', '#ffe858'); break;
      case 'shoo': {
        const kind = KINDS[Math.abs(more) - 1];
        this.burst(x, y - 10, 14, ['#ffffff', '#f4ead0', '#ffe858'], 4, 3, 22);
        if (kind) this.runners.push({ kind, x, y, dir: Math.sign(more) || 1, life: 90 });
        break;
      }
      case 'ouch': this.burst(x, y, 7, ['#ffffff', '#ffd23f'], 3, 2.6, 16); if (more === me) this.jolt(4); break;
      case 'down': this.word(x, y - 40, more === me ? 'Dizzy! Back soon.' : 'Dizzy!', '#ffe858'); break;
      case 'back': this.burst(x, y - 14, 14, ['#ffffff', '#9fdcff'], 3, 3, 24); break;
      case 'pop': this.burst(x, y, 14, ['#bdeaff', '#ffffff'], 4, 3, 16); this.rings.push({ x, y, r: 10, most: 32, col: '#bdeaff' }); break;
      case 'mega': this.rings.push({ x, y, r: 6, most: 190, col: '#ffe858' }, { x, y, r: 1, most: 150, col: '#fff' }); this.word(x, y - 30, 'ROAR!', '#ffe858'); this.jolt(9); break;
      case 'loud': this.rings.push({ x, y, r: 6, most: 100, col: '#ff9a5a' }); this.jolt(6); break;
      case 'stomp': this.rings.push({ x, y: y - 4, r: 4, most: 46, col: '#e0cca8' }); this.burst(x, y, 12, dust, 4.4, 2.4, 20); this.jolt(6); break;
      case 'skid': this.burst(x, y, 18, dust, 5.5, 2, 22); this.word(x, y - 44, 'Whoops!'); break;
      case 'splash': this.burst(x, y, 14, ['#88e8ff', '#48b8e8', '#ffffff'], 3.4, 3.6, 22); break;
      case 'spit': this.burst(x, y, 6, ['#68f038', '#c8ff80'], 2, 1.5, 14); break;
      case 'pick': if (more === me) this.word(x, y - 44, 'Got it!'); break;
      case 'meal': this.ate = 60; this.burst(0, G - 26, 12, ['#ff7aa8', '#ff9cc4'], 3, 2.6, 34, true); this.word(0, G - 50, 'Yum!', '#ffd3e6'); break;
      case 'snack': this.ate = 34; this.burst(0, G - 26, 4, ['#ff9cc4'], 2.4, 2, 28, true); break;
      case 'baby': this.sad = 40; this.burst(0, G - 22, 6, ['#9fdcff', '#d8f2ff'], 3, 2.2, 20); break;
      case 'bossin': this.jolt(8); this.burst(x, G, 16, dust, 6, 3, 24); break;
      case 'rage': this.rings.push({ x, y, r: 6, most: 80, col: '#ff7a4a' }); this.word(x, y - 14, 'Grumpy!', '#ffb45c'); break;
      case 'call': this.rings.push({ x, y, r: 5, most: 75, col: '#58e8d8' }); break;
      case 'rustle': this.burst(x, G - 8, 8, ['#4fbf4a', '#2c7d2e'], 3, 2.4, 18); break;
      case 'bossout': if (more) this.burst(0, G - 30, 26, ['#ff7aa8', '#ff9cc4', '#ffe858'], 5, 4.4, 60, true); break;
      default:
    }
  }
  private jolt(n: number) {
    if (!this.o.calm) this.shake = Math.max(this.shake, n);
  }
  private effects() {
    if (this.shake > 0) this.shake -= 0.5;
    if (this.ate > 0) this.ate--;
    if (this.sad > 0) this.sad--;
    if (this.mateBite > 0) this.mateBite--;
    for (const p of this.bits) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.heart ? 0.03 : 0.14;
      p.life--;
    }
    this.bits = this.bits.filter((p) => p.life > 0);
    for (const r of this.rings) r.r += r.most > 120 ? 6 : 3.2;
    this.rings = this.rings.filter((r) => r.r < r.most);
    for (const a of this.arcs) a.life--;
    this.arcs = this.arcs.filter((a) => a.life > 0);
    for (const w of this.words) {
      w.y -= 0.35;
      w.life--;
    }
    this.words = this.words.filter((w) => w.life > 0);
    for (const r of this.runners) {
      r.x += r.dir * 4;
      r.life--;
    }
    this.runners = this.runners.filter((r) => r.life > 0);
  }

  // ---- drawing ----

  private image(land: LandId): HTMLImageElement {
    let i = this.images.get(land);
    if (!i) {
      i = new Image();
      i.src = backdropOf(land) ?? '';
      this.images.set(land, i);
    }
    return i;
  }
  private rect(x: number, y: number, w: number, h: number, col: string) {
    this.c.fillStyle = col;
    this.c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  private text(words: string, x: number, y: number, size: number, col: string, edge = '#0c0a16') {
    const c = this.c;
    c.font = `800 ${size}px ${this.family}`;
    c.textAlign = 'center';
    c.lineJoin = 'round';
    c.lineWidth = size / 4;
    c.strokeStyle = edge;
    c.strokeText(words, x, y);
    c.fillStyle = col;
    c.fillText(words, x, y);
  }
  private backdrop(land: LandId, h: number) {
    const i = this.image(land);
    const { c, size } = this;
    if (!i.complete || !i.naturalWidth) return;
    const w = Math.ceil((480 * h) / HIGH);
    // Every second one is turned round, so the edges always meet.
    const from = -(this.camera * 0.16) - (w - size.w) / 2;
    const first = Math.floor(-from / w);
    for (let n = first; from + n * w < size.w; n++) {
      const x = Math.floor(from + n * w);
      c.save();
      c.translate(n % 2 ? x + w : x, 0);
      if (n % 2) c.scale(-1, 1);
      c.drawImage(i, 0, 0, w + 1, h);
      c.restore();
    }
  }
  private ground(low: number) {
    const { size, camera } = this;
    const left = Math.floor((camera - size.w / 2 - 20) / 20) * 20;
    for (let x = left; x < camera + size.w / 2 + 20; x += 20) {
      const h = hash(x);
      // Near a border the two lands' ground is mixed, so there is no hard line.
      const id = landAt(this.nest, x + 10 + (((h >>> 9) % 5) - 2) * 14);
      const land = LANDS[id];
      const wet = wetAt(this.nest, x + 10);
      const y = wet ? G + 14 : G;
      this.rect(x, y, 20, low - y, land.ground);
      this.rect(x, y, 20, 4, wet ? '#3a4e48' : land.grass);
      this.rect(x, y + 4, 20, 2, '#1c1614');
      this.rect(x + (h % 11), y + 10 + ((h >>> 4) % 22), 3, 2, '#241c18');
      if (Math.abs(x) < 48 || wet || h % 3) continue;
      const p = x + 4;
      if (id === 'meadow' || id === 'jungle') {
        this.rect(p, y - 6, 2, 6, land.grass);
        this.rect(p - 3, y - 5, 8, 2, land.accent);
        this.rect(p - 2, y - 8, 6, 2, land.accent);
      } else if (id === 'mushroom') {
        this.rect(p + 1, y - 7, 2, 7, '#345888');
        this.rect(p - 2, y - 10, 8, 3, '#2698b8');
        this.rect(p - 1, y - 11, 6, 2, '#58fff4');
      } else if (id === 'dunes') {
        this.rect(p - 2, y - 4, 6, 4, land.accent);
        this.rect(p, y - 6, 3, 2, land.grass);
      } else if (id === 'canyon' || id === 'coast') {
        this.rect(p, y - 3, 4, 3, '#efe6d2');
      } else if (id === 'crag' || id === 'volcano') {
        this.rect(p - 2, y - 7, 6, 7, '#28242c');
        this.rect(p, y - 4, 2, 3, '#ff8a3a');
      } else {
        this.rect(p, y - 9, 1, 9, land.grass);
        this.rect(p + 3, y - 7, 1, 7, land.grass);
        this.rect(p, y - 11, 2, 3, '#5c3c20');
      }
    }
  }
  /** How much lower things stand in the shallow water. */
  private wade(x: number) {
    if (!LANDS[landAt(this.nest, x)].wet) return 0;
    return clamp(Math.min(Math.abs(x) - WET[0] + 4, WET[1] + 4 - Math.abs(x)) / 3, 0, 8);
  }
  private water() {
    for (const s of [-1, 1]) {
      const wet = LANDS[landAt(this.nest, s * WET[0])].wet;
      if (!wet) continue;
      const [x0, x1] = s < 0 ? [-WET[1], -WET[0]] : [WET[0], WET[1]];
      this.c.globalAlpha = 0.6;
      this.rect(x0, G - 1, x1 - x0, 16, wet.col);
      this.c.globalAlpha = 1;
      for (let x = x0; x < x1 - 8; x += 14) this.rect(x, G - 1 + ((x + Math.floor(this.tick / 8) * 3) % 28 < 14 ? 0 : 1), 8, 2, wet.foam);
    }
  }

  private paint() {
    const v = this.latest;
    const { c, size } = this;
    c.setTransform(size.k, 0, 0, size.k, 0, 0);
    c.imageSmoothingEnabled = false;
    if (!v) {
      this.backdrop(landAt(this.nest, 0), size.h);
      return;
    }
    // The two views round the moment shown.
    let i = this.views.length - 1;
    while (i > 0 && this.views[i].t > this.shown) i--;
    const a = this.views[i];
    const b = this.views[i + 1] ?? a;
    const k = b.t > a.t ? clamp((this.shown - a.t) / (b.t - a.t), 0, 1) : 1;
    const part = this.extra / STEP_MS;
    const mineBits = v.r[this.seat][3];
    const own = !this.away && !(mineBits & REX_BITS.ai);
    const at = v.r.map((_, s) => (s === this.seat && own
      ? { x: mix(this.was.x, this.body.x, part), y: mix(this.was.y, this.body.y, part) }
      : Math.abs(b.r[s][0] - a.r[s][0]) > 60 ? { x: b.r[s][0], y: b.r[s][1] } : { x: mix(a.r[s][0], b.r[s][0], k), y: mix(a.r[s][1], b.r[s][1], k) }));
    const me = at[this.seat];
    const half = v.k < 0 ? 700 : NESTS[v.k].half;
    const edge = Math.max(0, half - size.w / 2);
    const face = own ? this.body.face : v.r[this.seat][3] & REX_BITS.left ? -1 : 1;
    const look = clamp(me.x + face * 24, -edge, edge);
    this.camera = Math.abs(look - this.camera) > size.w ? look : this.camera + (look - this.camera) * 0.09;

    const up = size.h - HIGH - (this.touch ? 26 : 0);
    const low = size.h;
    const land = landAt(v.k, this.camera);
    this.backdrop(land, size.h);
    const far = Math.abs(this.camera) - (WILD_FROM - 30);
    if (Math.abs(far) < 70) {
      c.globalAlpha = 0.5 - Math.abs(far) / 140;
      this.backdrop(landAt(v.k, Math.sign(this.camera) * (WILD_FROM - 30 + (far > 0 ? -9 : 9))), size.h);
      c.globalAlpha = 1;
    }
    c.save();
    const jolt = this.shake > 0 ? [(Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake] : [0, 0];
    // On whole screen pixels, or thin lines show between the pieces of ground.
    const whole = (n: number) => Math.round(n * size.k) / size.k;
    c.translate(whole(size.w / 2 - this.camera + jolt[0]), whole(up + jolt[1]));
    this.ground(low - up + 12);
    this.drawNest(v);
    for (const f of a.f) draw(c, foodFrame(f[3]), f[1], f[2] + this.wade(f[1]) + Math.sin((this.tick + f[0] * 11) * 0.1) * 1.2);
    for (const r of this.runners) draw(c, frameOf(r.kind, 'move', this.tick * 1.6), r.x, r.y, r.dir < 0, false);
    for (const d of a.d) this.beast(d, b.d.find((o) => o[0] === d[0]), k);
    for (const s of a.s) {
      const t = b.s.find((o) => o[0] === s[0]) ?? s;
      draw(c, frameOf('spit', 'idle', this.tick), mix(s[1], t[1], k), s[2], s[3] < 0);
    }
    const order: (0 | 1)[] = this.seat ? [0, 1] : [1, 0];
    for (const s of order) this.rex(s, at[s], s === this.seat && own ? v : a, s === this.seat && own, v);
    this.water();
    this.drawEffects();
    c.restore();
    this.pointers(v, at[this.seat ? 0 : 1], up);
  }
  /** How big the baby is now (0 the egg). */
  private stageOf(v: EggView) {
    const age = v.k < 0 ? 0 : NESTS[v.k].baby;
    return v.z === 2 ? [1, 2, 4][age] : age === 2 && v.g[0] * 2 >= v.g[1] ? 3 : age;
  }
  private drawNest(v: EggView) {
    const c = this.c;
    const hurt = this.sad > 0;
    draw(c, frameOf('nest', hurt ? 'hurt' : 'idle', this.tick), 0, G + 2);
    const stage = this.stageOf(v);
    const won = v.p === 'done' && v.z === 2;
    const lost = v.p === 'done' && v.z !== 2;
    const hop = won || this.ate > 0 ? Math.abs(Math.sin(this.tick * 0.2)) * 7 : hurt ? Math.sin(this.tick) * 1.2 : 0;
    draw(c, frameOf(`baby${stage}`, hurt || lost ? 'hurt' : this.ate > 0 || won ? 'attack' : 'idle', this.tick), hurt ? hop : 0, G - 3 - (hurt ? 0 : hop), false, hurt && this.tick % 6 < 3);
    if (lost && this.tick % 20 === 0) this.burst(0, G - 18, 2, ['#9fdcff'], 2, 1.4, 20);
    if (!won && !lost && v.h > 0 && v.h < 40 && this.tick % 40 < 28) this.text('!', 0, G - 34 - stage * 4, 16, '#ffe858');
  }
  private beast(d: EggView['d'][number], next: EggView['d'][number] | undefined, k: number) {
    const [id, kindNo, x0, y0, bits, hp] = d;
    const kind = KINDS[kindNo];
    const def = DINOS[kind];
    const c = this.c;
    const x = next ? mix(x0, next[2], k) : x0;
    const y = (next ? mix(y0, next[3], k) : y0) + (def.air ? 0 : this.wade(x));
    if (bits & BEAST_BITS.hidden) {
      draw(c, frameOf('bush', 'idle', this.tick), x, G + 1);
      if (this.tick % 90 > 8) {
        this.rect(x - 3, G - 8, 2, 2, '#f8e050');
        this.rect(x + 2, G - 8, 2, 2, '#f8e050');
      }
      return;
    }
    const st = (bits >> 1) & 3;
    const pose = (bits >> 3) & 3;
    const lead = !!(bits & BEAST_BITS.lead);
    draw(c, frameOf(kind, ANIMS[st], this.tick + id * 5, st === 2 ? pose : -1), x, y, !!(bits & 1), !!(bits & BEAST_BITS.hurt) && this.tick % 4 < 2);
    const top = y - def.h - (lead ? 4 : 0);
    if (bits & BEAST_BITS.warn && this.tick % 8 < 6) this.text('!', x, top - 9, lead ? 20 : 16, lead ? '#ff6a4a' : '#ffe858');
    if (bits & BEAST_BITS.dizzy) this.dizzy(x, top - 7);
    if (hp < 100 || lead) {
      const w = lead ? 40 : 20;
      this.rect(x - w / 2 - 1, top - 6, w + 2, 5, '#0c0a16');
      this.rect(x - w / 2, top - 5, Math.max(1, (w * hp) / 100), 3, bits & BEAST_BITS.open ? '#fff27a' : lead ? '#d07a4a' : '#8fe06a');
      if (bits & BEAST_BITS.open && this.tick % 30 < 22) this.text('Chomp now!', x, top - 11, 9, '#fff27a');
    }
  }
  private dizzy(x: number, y: number) {
    for (let i = 0; i < 3; i++) {
      const a = this.tick * 0.12 + i * 2.1;
      this.rect(x + Math.cos(a) * 11 - 1, y + Math.sin(a) * 3, 3, 3, i ? '#ffe858' : '#ffffff');
    }
  }
  /** My team-mate has picked the same T-rex: theirs is shown in other colours. */
  private twin(s: 0 | 1) {
    return s !== this.seat && !!this.picks && this.picks[0].rex === this.picks[1].rex;
  }
  private rex(s: 0 | 1, at: { x: number; y: number }, from: EggView, own: boolean, now: EggView) {
    const r = from.r[s];
    const bits = r[3];
    const c = this.c;
    const pick = this.picks?.[s];
    const name = `rex_${pick?.rex ?? 'rex'}`;
    const hat = pick?.hat ?? 'none';
    const left = own ? this.body.face < 0 : !!(bits & REX_BITS.left);
    const speed = own ? Math.abs(this.body.vx) : Math.abs(r[2]) / 10;
    const won = now.p === 'done' && now.z === 2;
    let y = at.y + this.wade(at.x);
    if (bits & REX_BITS.down) {
      c.save();
      c.translate(at.x, G);
      c.rotate(left ? -Math.PI / 2 : Math.PI / 2);
      c.globalAlpha = 0.8;
      draw(c, frameOf(name, 'hurt', 0, 0, hat, this.twin(s)), left ? 12 : -12, 8, left);
      c.restore();
      this.dizzy(at.x, G - 24);
      return this.tag(s, at.x, G - 34, now);
    }
    if (won) y = Math.min(y, G - Math.abs(Math.sin(this.tick * 0.16 + s)) * 16);
    if (!own && bits & REX_BITS.bite && !this.mateBite) this.mateBite = REX.bite;
    const biting = own ? this.biteT : this.mateBite;
    const pose = biting > 0 ? (biting > 11 ? 0 : biting > 7 ? 1 : biting > 3 ? 2 : 3) : -1;
    const roaring = !!(bits & REX_BITS.roar);
    const anim: Anim = roaring || pose >= 0 ? 'attack' : bits & REX_BITS.stun ? 'hurt' : speed > 0.3 && now.p === 'play' ? 'move' : 'idle';
    draw(c, frameOf(name, anim, this.tick, roaring ? 1 : pose, hat, this.twin(s)), at.x, y, left, !!(bits & REX_BITS.safe) && this.tick % 8 < 2);
    if (r[5] >= 0) draw(c, foodFrame(r[5]), at.x + (left ? -20 : 20), y - 15);
    if (bits & REX_BITS.stun) this.dizzy(at.x, y - 42);
    if (bits & REX_BITS.slow) for (let i = 0; i < 3; i++) this.rect(at.x - 10 + i * 9, y - 8 + ((this.tick + i * 9) % 24) / 3, 2, 3, '#7fe04a');
    if (r[6] > 0) {
      c.beginPath();
      c.ellipse(at.x, y - 18, 28, 26, 0, 0, Math.PI * 2);
      c.fillStyle = 'rgb(200 236 255 / 9%)';
      c.fill();
      c.lineWidth = 1 + r[6] * 0.5;
      c.strokeStyle = 'rgb(214 244 255 / 90%)';
      c.stroke();
      this.rect(at.x - 15, y - 33, 5, 3, 'rgb(255 255 255 / 85%)');
    }
    this.tag(s, at.x, y - 48, now);
  }
  private tag(s: 0 | 1, x: number, y: number, v: EggView) {
    const mine = s === this.seat;
    const hp = v.r[s][4];
    if (hp < 100) {
      this.rect(x - 14, y + 4, 28, 5, '#0c0a16');
      this.rect(x - 13, y + 5, (26 * hp) / 100, 3, hp < 35 ? '#ff8a4a' : '#7fe04a');
    }
    if (mine) {
      const c = this.c;
      const bob = Math.sin(this.tick * 0.1) * 1.5;
      c.beginPath();
      c.moveTo(x - 6, y - 8 + bob);
      c.lineTo(x + 6, y - 8 + bob);
      c.lineTo(x, y + bob);
      c.closePath();
      c.fillStyle = '#ffe858';
      c.strokeStyle = '#0c0a16';
      c.lineWidth = 2;
      c.stroke();
      c.fill();
    } else this.text(this.names[s].slice(0, 14), x, y - (Math.abs(x - this.body.x) < 44 ? 14 : 0), 9, '#bfe6ff');
  }
  private drawEffects() {
    const c = this.c;
    for (const r of this.rings) {
      c.beginPath();
      c.ellipse(r.x, r.y, r.r, r.r * 0.5, 0, 0, Math.PI * 2);
      c.globalAlpha = clamp((1 - r.r / r.most) * 2, 0, 1);
      c.strokeStyle = r.col;
      c.lineWidth = 3;
      c.stroke();
    }
    c.globalAlpha = 1;
    for (const a of this.arcs) for (let i = -3; i <= 3; i++) this.rect(a.x + a.dir * (4 - Math.abs(i) + 10 - a.life), a.y + i * 3, 2, 3, a.col);
    for (const p of this.bits) {
      if (p.heart) {
        this.rect(p.x - 3, p.y, 2, 2, p.col);
        this.rect(p.x + 1, p.y, 2, 2, p.col);
        this.rect(p.x - 3, p.y + 1, 6, 2, p.col);
        this.rect(p.x - 2, p.y + 3, 4, 1, p.col);
        this.rect(p.x - 1, p.y + 4, 2, 1, p.col);
      } else this.rect(p.x, p.y, p.size, p.size, p.col);
    }
    for (const w of this.words) {
      c.globalAlpha = clamp(w.life / 20, 0, 1);
      this.text(w.words, w.x, w.y, 11, w.col);
    }
    c.globalAlpha = 1;
  }
  /** Signs at the sides for what is out of sight: raiders, the nest and the team-mate. */
  private pointers(v: EggView, mate: { x: number; y: number }, up: number) {
    if (v.p !== 'play' && v.p !== 'count') return;
    const { size, camera } = this;
    const sideOf = (x: number) => (x < camera - size.w / 2 + 4 ? -1 : x > camera + size.w / 2 - 4 ? 1 : 0);
    const spot = (side: number, row: number, col: string, pic: () => void) => {
      const x = side < 0 ? 24 : size.w - 24;
      const y = up + G - 74 - row * 40;
      const c = this.c;
      const push = Math.sin(this.tick * 0.12) * 2 * side;
      c.beginPath();
      c.moveTo(x + side * 21 + push, y);
      c.lineTo(x + side * 11 + push, y - 9);
      c.lineTo(x + side * 11 + push, y + 9);
      c.closePath();
      c.fillStyle = col;
      c.fill();
      c.beginPath();
      c.arc(x - side * 3, y, 15, 0, Math.PI * 2);
      c.fillStyle = 'rgb(18 16 30 / 78%)';
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = col;
      c.stroke();
      c.save();
      c.translate(x - side * 3, y);
      pic();
      c.restore();
    };
    for (const side of [-1, 1]) {
      const coming = v.d.filter((d) => d[4] & BEAST_BITS.raid && sideOf(d[2]) === side).length;
      if (coming || (v.a === side && this.tick % 20 < 14)) spot(side, 0, '#ff7a4a', () => this.text(coming > 1 ? String(coming) : '!', 0, 5, 15, '#ffe858'));
    }
    const nest = sideOf(0);
    if (nest) spot(nest, 1, v.h < 50 ? '#ff7a4a' : '#ffe858', () => { this.c.scale(0.8, 0.8); draw(this.c, frameOf(`baby${this.stageOf(v)}`, 'idle', this.tick), 0, 9, false, v.h < 50 && this.tick % 20 < 10); });
    const m = sideOf(mate.x);
    const pick = this.picks?.[this.seat ? 0 : 1];
    if (m) spot(m, 2, '#9fdcff', () => { this.c.scale(0.55, 0.55); draw(this.c, frameOf(`rex_${(pick?.rex ?? 'rex') as RexId}`, 'idle', this.tick, -1, pick?.hat, this.twin(this.seat ? 0 : 1)), 0, 18, m < 0); });
  }
}
