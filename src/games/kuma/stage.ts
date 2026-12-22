/**
 * Draws Kuma & Tora on a flat canvas: the painted or drawn world behind, the level's blocks, switches and dangers, the two
 * animals and the sparkles. It reads the Runner (run.ts) and decides nothing; it also says what was heard (sound.ts).
 */
import { F } from '../../../shared/kuma/duo';
import { mulberry } from '../../../shared/kuma/build';
import { actAt, blank, CRATE, dropAt, rectAt, rollerAt, SIZE, waterAt, type Happened } from '../../../shared/kuma/physics';
import { KUMA, TORA, type Block, type Level, type Who } from '../../../shared/kuma/types';
import { animal, COLOURS, face } from './animals';
import { WORLD_LOOKS, type World } from './looks';
import type { Place, Runner } from './run';

export type Heard = Happened | 'pad' | 'lever' | 'open' | 'lamp' | 'flag' | 'mate' | 'drum' | 'wrong' | 'crumble' | 'finish';
type C = CanvasRenderingContext2D;
interface Bit { x: number; y: number; vx: number; vy: number; life: number; full: number; r: number; color: string; g: number }
interface Decor { x: number; y: number; kind: 'tree' | 'bush' | 'tuft' | 'flower' | 'stone' | 'post'; s: number; hue: number }
interface Drawn { step: number; squash: number; wasGround: boolean; x: number; y: number; vx: number; vy: number }

const WORLD_FILES = ['hill', 'forest', 'cliffs', 'frost', 'river'];
const BACKS = import.meta.glob<string>('./art/worlds/*.webp', { eager: true, query: '?url', import: 'default' });
/** How much of the world shows: this tall, or this wide if the screen is narrow. */
const TALL = 640;
const WIDE = 900;
const BANNER = '#ffd54a';
const DRUM_LOOKS = ['#e8503a', '#2f78e0', '#f3b21b', '#3fa35a', '#a457e0'];

const box = (g: C, x: number, y: number, w: number, h: number, r: number | number[], fill: string | CanvasPattern) => {
  g.fillStyle = fill;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
const dot = (g: C, x: number, y: number, r: number, fill: string) => {
  g.fillStyle = fill;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
};
const line = (g: C, pts: number[], w: number, color: string) => {
  g.strokeStyle = color;
  g.lineWidth = w;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.stroke();
};
/** The shape on a drum, so nobody needs to tell colours apart. */
function mark(g: C, n: number, x: number, y: number, r: number, fill: string) {
  g.fillStyle = fill;
  g.beginPath();
  if (n === 0) g.arc(x, y, r, 0, 7);
  else {
    const points = [0, 10, 3, 4, 6][n] ?? 5;
    for (let i = 0; i < points; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / points + (n === 3 ? Math.PI / 4 : 0);
      const rr = r * (n === 1 ? (i % 2 ? 0.5 : 1.25) : n === 2 ? 1.2 : 1.1);
      g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    g.closePath();
  }
  g.fill();
}

export class Stage {
  hats: [number, number] = [0, 0];
  private g: C;
  private key = '';
  private l: Level | null = null;
  private w: World = WORLD_LOOKS[0];
  private soil: CanvasPattern | null = null;
  private rock: CanvasPattern | null = null;
  private back: HTMLImageElement | null = null;
  private cam = { x: 0, y: 0, scale: 1 };
  private vw = 1;
  private vh = 1;
  private decor: Decor[] = [];
  private bits: Bit[] = [];
  /** Blocks that carry straight on from, or into, the next one: no edge there. */
  private joins: [boolean, boolean][] = [];
  /** The block a bell stands on, by signal. */
  private under = new Map<number, number>();
  private air: { x: number; y: number; s: number }[] = [];
  private drawn: [Drawn, Drawn];
  private old: { sig: number[]; acts: number[]; k: number; flags: [number, number]; o: string; end: boolean; crumbles: number[] } | null = null;
  private shake = 0;
  private time = 0;
  private r = blank();

  constructor(private o: { canvas: HTMLCanvasElement; run: Runner; heard: (h: Heard) => void; where: HTMLElement | null; calm: boolean }) {
    this.g = o.canvas.getContext('2d', { alpha: false }) as C;
    const d = (): Drawn => ({ step: 0, squash: 0, wasGround: true, x: 0, y: 0, vx: 0, vy: 0 });
    this.drawn = [d(), d()];
  }

  close() {
    this.back = null;
  }

  private tile(base: string, dark: string, light: string, bricks: boolean): CanvasPattern | null {
    const el = document.createElement('canvas');
    el.width = el.height = 256;
    const g = el.getContext('2d') as C;
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    const rnd = mulberry(bricks ? 7 : 3);
    for (let i = 0; i < (bricks ? 26 : 34); i++) {
      const x = 20 + rnd() * 216;
      const y = 20 + rnd() * 216;
      g.globalAlpha = 0.35 + rnd() * 0.3;
      g.fillStyle = rnd() < 0.5 ? dark : light;
      g.beginPath();
      if (bricks) g.roundRect(x - 18, y - 9, 20 + rnd() * 22, 10 + rnd() * 9, 6);
      else g.ellipse(x, y, 4 + rnd() * 10, 3 + rnd() * 5, 0, 0, 7);
      g.fill();
    }
    return this.g.createPattern(el, 'repeat');
  }

  private build(l: Level) {
    this.l = l;
    this.w = WORLD_LOOKS[l.world] ?? WORLD_LOOKS[0];
    const w = this.w;
    this.soil = this.tile(w.soil, w.soilDark, w.soilLight, false);
    this.rock = this.tile(w.rock, w.rockDark, w.rockLight, true);
    this.back = null;
    const url = BACKS[`./art/worlds/${WORLD_FILES[l.world]}.webp`] ?? BACKS[`./art/worlds/${WORLD_FILES[l.world]}-800.webp`];
    if (url) {
      const im = new Image();
      im.onload = () => (this.back = im);
      im.src = url;
    }
    const rnd = mulberry(l.world * 97 + l.blocks.length);
    this.decor = [];
    for (const b of l.blocks) {
      if (b.thin || b.move || b.solid !== undefined || b.gone !== undefined || b.crumble !== undefined || b.crate !== undefined || !(b.look === 'ground' || b.look === 'ice' || b.look === 'rock')) continue;
      if (b.y1 - b.y0 < 500 || b.x0 < 0) continue;
      for (let x = b.x0 + 26; x < b.x1 - 24; x += 34 + rnd() * 60) {
        if (l.waters.some((z) => x > z.x0 - 20 && x < z.x1 + 20) || l.signals.some((s) => 'x0' in s && x > s.x0 - 34 && x < s.x1 + 34)) continue;
        const roof = l.blocks.some((k) => k !== b && x > k.x0 - 60 && x < k.x1 + 60 && k.y0 > b.y1 - 5 && k.y0 < b.y1 + 230);
        const u = rnd();
        const kind: Decor['kind'] = !roof && u < 0.13 ? 'tree' : u < 0.26 && !roof ? 'bush' : u < 0.7 ? 'tuft' : u < 0.9 ? 'flower' : 'stone';
        this.decor.push({ x, y: b.y1, kind, s: 0.8 + rnd() * 0.5, hue: rnd() });
      }
    }
    const still = (b: Block) => !b.thin && !b.move && !b.slide && b.solid === undefined && b.gone === undefined && b.crumble === undefined && b.crate === undefined;
    const meets = (b: Block, x: number, end: 'x0' | 'x1') => l.blocks.some((k) => k !== b && still(k) && Math.abs(k[end] - x) < 1 && k.y1 >= b.y1 && k.y0 < b.y1 - 20);
    this.joins = l.blocks.map((b) => [still(b) && meets(b, b.x0, 'x1'), still(b) && meets(b, b.x1, 'x0')]);
    this.under.clear();
    l.signals.forEach((q, i) => {
      if (q.kind !== 'lever') return;
      const at = l.blocks.findIndex((b) => b.move && q.x > b.x0 && q.x < b.x1 && Math.abs(b.y1 - q.y) < 2);
      if (at >= 0) this.under.set(i, at);
    });
    this.bits = [];
    this.air = Array.from({ length: this.o.calm ? 0 : 34 }, () => ({ x: rnd() * 1400, y: rnd() * 800, s: 0.5 + rnd() }));
    this.old = null;
    this.drawn.forEach((d) => Object.assign(d, { step: 0, squash: 0, wasGround: true }));
    this.cam.x = NaN;
  }

  /** Something my own animal did. */
  did(h: Happened) {
    const b = this.o.run.body;
    if (h === 'stomp') {
      this.shake = this.o.calm ? 0 : 1;
      this.burst(b.x, b.y, 14, '#fff3cf', 260, 6);
    } else if (h === 'land') this.burst(b.x, b.y, 5, '#ffffff', 90, 4);
    else if (h === 'jump2') this.burst(b.x, b.y, 7, '#ffe9a8', 120, 4);
    else if (h === 'dash') this.burst(b.x, b.y + 20, 9, '#bfe2ff', 150, 5);
    else if (h === 'launch') this.burst(b.x, b.y, 16, '#ffd54a', 240, 6);
    else if (h === 'gone') this.burst(b.x, b.y + 20, 16, this.w.water, 240, 6);
  }

  private burst(x: number, y: number, n: number, color: string, speed: number, r: number, grav = 500) {
    if (this.o.calm) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.6);
      const life = 0.4 + Math.random() * 0.4;
      this.bits.push({ x, y: y + 4, vx: Math.cos(a) * v, vy: Math.abs(Math.sin(a)) * v, life, full: life, r: r * (0.6 + Math.random() * 0.7), color, g: grav });
    }
    if (this.bits.length > 260) this.bits.splice(0, this.bits.length - 260);
  }

  /** What changed since the last picture that is worth a sound or a sparkle. */
  private notice() {
    const { run } = this.o;
    const v = run.v;
    const l = this.l;
    if (!v || !l) return;
    const now = {
      sig: [...run.sig], acts: run.now.acts.map((a) => a[0]), k: v.k, flags: [v.s[0][5], v.s[1][5]] as [number, number], o: JSON.stringify(v.o ?? []), end: !!v.end, crumbles: [...run.now.crumbles],
    };
    const old = this.old;
    this.old = now;
    if (!old) return;
    const near = (x: number) => Math.abs(x - run.body.x) < 900;
    now.sig.forEach((on, i) => {
      if (!on || old.sig[i]) return;
      const s = l.signals[i];
      if (s.kind === 'pad' && near(s.x0)) this.o.heard(l.orders.some((o) => o.pads.includes(i)) ? 'drum' : 'pad');
      if (s.kind === 'crate' && near(s.x0)) this.o.heard('pad');
      if (s.kind === 'lever' && near(s.x)) {
        this.o.heard('lever');
        this.burst(s.x, s.y + 26, 16, '#ffd54a', 200, 5);
      }
    });
    now.acts.forEach((on, i) => {
      if (on && !old.acts[i] && l.blocks.some((b) => (b.act === i || b.solid === i) && near(b.x0))) this.o.heard('open');
    });
    if (now.o !== old.o && now.o.length <= old.o.length && /[1-9]/.test(old.o) && (JSON.parse(now.o) as number[]).some((n, i) => n < (JSON.parse(old.o) as number[])[i])) this.o.heard('wrong');
    l.lamps.forEach(([x, y], i) => {
      if (((now.k >> i) & 1) && !((old.k >> i) & 1)) {
        this.o.heard('lamp');
        this.burst(x, y, 26, '#ffcf4a', 260, 6, 120);
      }
    });
    if (now.flags[run.seat] > old.flags[run.seat]) {
      const f = l.flags[now.flags[run.seat]];
      this.o.heard('flag');
      this.burst(f.x, f.y + 150, 22, BANNER, 230, 6, 200);
    } else if (now.flags[run.mateSeat] > old.flags[run.mateSeat]) this.o.heard('mate');
    if (now.end && !old.end) this.o.heard('finish');
    now.crumbles.forEach((at, i) => {
      if (at >= 0 && old.crumbles[i] < 0 && l.blocks.some((b) => b.crumble === i && near(b.x0))) this.o.heard('crumble');
    });
  }

  draw(dt: number) {
    const { run, canvas } = this.o;
    const g = this.g;
    this.time += dt;
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    if (!cw || !ch) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(2_200_000 / (cw * ch)));
    if (canvas.width !== Math.round(cw * ratio) || canvas.height !== Math.round(ch * ratio)) {
      canvas.width = Math.round(cw * ratio);
      canvas.height = Math.round(ch * ratio);
    }
    if (run.g && run.key !== this.key) {
      this.key = run.key;
      this.build(run.g.l);
    }
    const l = this.l;
    if (!l || !run.v) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#8fd0ff';
      g.fillRect(0, 0, canvas.width, canvas.height);
      return;
    }
    this.notice();

    // ---- where to look
    const scale = Math.min(ch / TALL, cw / WIDE);
    this.vw = cw / scale;
    this.vh = ch / scale;
    const me = run.body;
    const mate = run.mate();
    const mine: Place = run.out ? this.floating() : { x: me.x, y: me.y, face: me.face, f: 0 };
    let tx = mine.x + 60;
    if (mate && Math.abs(mate.x - mine.x) < this.vw * 0.8) tx = mine.x + (mate.x - mine.x) * 0.3 + 30;
    let ty = mine.y + this.vh * 0.16;
    if (mate && Math.abs(mate.x - mine.x) < this.vw * 0.6) ty += Math.max(-90, Math.min(110, (mate.y - mine.y) * 0.3));
    const cam = this.cam;
    if (Number.isNaN(cam.x) || Math.abs(cam.x - tx) > 2500) [cam.x, cam.y] = [tx, ty];
    const k = 1 - Math.exp(-dt * 5);
    cam.x += (tx - cam.x) * k;
    cam.y += (ty - cam.y) * (1 - Math.exp(-dt * 4));
    const last = l.blocks[l.blocks.length - 1];
    cam.x = Math.max(this.vw / 2 - 180, Math.min(last.x0 + 180 - this.vw / 2, cam.x));
    this.shake = Math.max(0, this.shake - dt * 4);
    const sy = Math.sin(this.time * 70) * this.shake * 6;

    this.sky(cw, ch, ratio);
    const s = scale * ratio;
    // World places with y up; everything is drawn at (x, -y).
    g.setTransform(s, 0, 0, s, canvas.width / 2 - cam.x * s, canvas.height / 2 + (cam.y + sy) * s);
    const x0 = cam.x - this.vw / 2 - 80;
    const x1 = cam.x + this.vw / 2 + 80;

    for (const w of l.winds) if (w.x1 > x0 && w.x0 < x1) this.wind(w);
    for (const d of this.decor) if (d.x > x0 - 60 && d.x < x1 + 60) this.grow(d);
    l.flags.forEach((f, i) => { if (f.x > x0 - 200 && f.x < x1 + 200) this.flag(f.x, f.y, i); });
    for (const o of l.orders) if (o.sign[0] > x0 - 200 && o.sign[0] < x1 + 200) this.sign(o, run.v.o?.[l.orders.indexOf(o)] ?? 0);
    // Pillars and gates sink behind the ground, bells and all.
    for (const sinks of [true, false]) {
      l.blocks.forEach((b, i) => {
        if ((!!b.move && (b.look === 'pillar' || b.look === 'gate' || b.look === 'rock')) !== sinks) return;
        const r = rectAt(l, run.now, b, run.now.t, this.r);
        if (r.x1 > x0 && r.x0 < x1) this.block(b, i, r.x0, r.x1, r.y0, r.y1, r.there);
      });
      if (sinks) for (const i of this.under.keys()) this.signal(i, x0, x1);
    }
    for (const t of l.thorns) if (t.x1 > x0 && t.x0 < x1) this.thorns(t);
    l.signals.forEach((_, i) => { if (!this.under.has(i)) this.signal(i, x0, x1); });
    l.lamps.forEach(([x, y], i) => { if (x > x0 && x < x1) this.lantern(x, y, ((run.v?.k ?? 0) >> i) & 1); });
    for (const d of l.drops) if (d.x > x0 && d.x < x1) this.drop(d);
    for (const o of l.rollers) this.roller(o);

    // ---- the animals, Kuma behind
    const order: [Place, Who, boolean][] = [];
    if (mate) order.push([mate, run.who === KUMA ? TORA : KUMA, false]);
    order.push([mine, run.who, true]);
    order.sort((a, b) => a[1] - b[1]);
    for (const [p, who, own] of order) this.body(p, who, own, dt);

    for (const w of l.waters) if (w.x1 > x0 && w.x0 < x1) this.water(w);
    this.sparkles(dt);
    this.weather(dt, ratio);
    this.tag(mate, scale, cw, ch);
  }

  /** My place while a paper lantern brings me back. */
  private floating(): Place {
    const { run } = this.o;
    const d = this.drawn[run.who];
    const at = run.v?.at ?? [0, 0];
    return { x: d.x + (at[0] - d.x) * 0.08, y: d.y + (at[1] + 60 - d.y) * 0.08, face: 1, f: F.out };
  }

  private sky(cw: number, ch: number, ratio: number) {
    const g = this.g;
    const w = this.w;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (this.back) {
      const im = this.back;
      const h = ch * 1.12;
      const wide = (im.width / im.height) * h;
      const drift = this.cam.x * 0.12;
      const y = -ch * 0.06 + Math.max(-ch * 0.05, Math.min(ch * 0.05, this.cam.y * 0.03));
      // Every second one is mirrored, so the edges meet.
      for (let i = Math.floor(drift / wide); i * wide - drift < cw; i++) {
        g.save();
        g.translate(i * wide - drift, y);
        if (i & 1) {
          g.translate(wide, 0);
          g.scale(-1, 1);
        }
        g.drawImage(im, 0, 0, wide + 1, h);
        g.restore();
      }
      g.fillStyle = w.veil;
      g.fillRect(0, 0, cw, ch);
      return;
    }
    const paint = g.createLinearGradient(0, 0, 0, ch);
    paint.addColorStop(0, w.sky[0]);
    paint.addColorStop(1, w.sky[1]);
    g.fillStyle = paint;
    g.fillRect(0, 0, cw, ch);
    dot(g, cw * 0.78, ch * 0.2, ch * 0.075, w.air === 'fireflies' ? '#f4efd2' : '#fff6cf');
    w.hills.forEach((color, i) => {
      const far = [0.06, 0.13, 0.24][i];
      const base = ch * [0.62, 0.72, 0.84][i] + Math.max(-40, Math.min(60, this.cam.y * far * 0.3));
      const size = [300, 230, 170][i];
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(0, ch);
      for (let x = 0; x <= cw + 16; x += 16) {
        const u = (x + this.cam.x * far) / size;
        g.lineTo(x, base - (Math.sin(u) * 0.5 + Math.sin(u * 2.3 + i * 2) * 0.28) * ch * 0.13);
      }
      g.lineTo(cw, ch);
      g.fill();
    });
  }

  private grow(d: Decor) {
    const g = this.g;
    const w = this.w;
    const sway = this.o.calm ? 0 : Math.sin(this.time * 1.3 + d.x) * 0.02;
    g.save();
    g.translate(d.x, -d.y);
    g.scale(d.s, d.s);
    if (d.kind === 'tree') {
      line(g, [0, 4, 0, -62], 11, w.woodDark);
      g.rotate(sway);
      if (w.pine) {
        for (let i = 0; i < 3; i++) {
          g.fillStyle = w.tree[i % 2];
          g.beginPath();
          g.moveTo(-42 + i * 9, -40 - i * 34);
          g.lineTo(42 - i * 9, -40 - i * 34);
          g.lineTo(0, -98 - i * 34);
          g.fill();
          if (w.air === 'snow') {
            g.fillStyle = '#ffffff';
            g.beginPath();
            g.moveTo(-14 + i * 2, -78 - i * 34);
            g.lineTo(14 - i * 2, -78 - i * 34);
            g.lineTo(0, -98 - i * 34);
            g.fill();
          }
        }
      } else {
        for (const [x, y, r] of [[-24, -78, 26], [24, -80, 27], [0, -104, 32]]) dot(g, x, y, r, w.tree[1]);
        for (const [x, y, r] of [[-22, -84, 20], [20, -87, 20], [-2, -110, 24]]) dot(g, x, y, r, w.tree[0]);
      }
    } else if (d.kind === 'bush') {
      for (const [x, r] of [[-16, 13], [15, 14], [0, 19]]) dot(g, x, -r * 0.7, r, w.air === 'snow' ? w.topDark : w.topDark);
      dot(g, -3, -17, 12, w.top);
    } else if (d.kind === 'tuft') {
      for (const x of [-6, 0, 6]) line(g, [x, 2, x + x * 0.5 + sway * 60, -11 + Math.abs(x) * 0.5], 3.4, w.topDark);
    } else if (d.kind === 'flower') {
      line(g, [0, 2, sway * 60, -14], 2.6, w.topDark);
      const c = ['#ff8fb3', '#ffd54a', '#ffffff', '#b79bff'][Math.floor(d.hue * 4)];
      for (let i = 0; i < 5; i++) dot(g, sway * 60 + Math.cos(i * 1.257) * 4.4, -16 + Math.sin(i * 1.257) * 4.4, 3.4, c);
      dot(g, sway * 60, -16, 2.6, '#f7a11b');
    } else dot(g, 0, -3, 8, w.rockLight);
    g.restore();
  }

  private flag(x: number, y: number, i: number) {
    const { run } = this.o;
    const v = run.v;
    const l = this.l as Level;
    if (!v) return;
    const g = this.g;
    const both = Math.min(v.s[0][5], v.s[1][5]) >= i;
    const one = Math.max(v.s[0][5], v.s[1][5]) >= i;
    g.save();
    g.translate(x, -y);
    if (l.fires.includes(i)) {
      line(g, [-20, -3, 20, -11], 9, this.w.woodDark);
      line(g, [-20, -11, 20, -3], 9, this.w.wood);
      const t = this.time * 9;
      for (const [c, r] of [['#ff8a1f', 1], ['#ffc53a', 0.66], ['#fff3c2', 0.34]] as const) {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(-17 * r, -10);
        g.quadraticCurveTo(-20 * r, -30 * r - 8, Math.sin(t) * 4 * r, -54 * r - 8 - Math.sin(t * 1.7) * 5);
        g.quadraticCurveTo(20 * r, -30 * r - 8, 17 * r, -10);
        g.fill();
      }
      g.globalAlpha = 0.16;
      dot(g, 0, -26, 74 + Math.sin(t) * 3, '#ffb84a');
      g.globalAlpha = 1;
    }
    const last = i === l.flags.length - 1;
    const px = last ? 0 : 84;
    if (last) {
      // Home: a big lantern gate.
      for (const s of [-1, 1]) line(g, [s * 92, 0, s * 84, -190], 15, '#c2453a');
      line(g, [-128, -196, 0, -188, 128, -196], 19, '#a5332c');
      line(g, [-104, -158, 104, -158], 11, '#c2453a');
      for (const s of [-1, 0, 1]) this.lantern(s * 54, 118 + Math.abs(s) * 4, both ? 1 : 0, true);
    } else if (i > 0) {
      line(g, [px, 0, px, -150], 7, this.w.woodDark);
      const flap = Math.sin(this.time * 4) * 4;
      const c = both ? BANNER : one ? '#ffffff' : '#c9d2e4';
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(px, -148);
      g.lineTo(px + 62, -138 + flap);
      g.lineTo(px + 48, -120 + flap);
      g.lineTo(px + 62, -102 + flap);
      g.lineTo(px, -96);
      g.fill();
      // A paw.
      g.fillStyle = both ? '#a5561a' : '#7b88a6';
      dot(g, px + 24, -117 + flap * 0.4, 8, g.fillStyle);
      for (const [a, b] of [[-11, -8], [-4, -13], [4, -13], [11, -8]]) dot(g, px + 24 + a, -117 + b + flap * 0.4, 3.6, g.fillStyle);
    }
    g.restore();
  }

  private block(b: Block, i: number, x0: number, x1: number, y0: number, y1: number, there: boolean) {
    const g = this.g;
    const w = this.w;
    const width = x1 - x0;
    const top = -y1;
    const { run } = this.o;
    if (!there) {
      // Where a bridge will be.
      if (b.solid !== undefined) {
        g.strokeStyle = 'rgba(255,255,255,.75)';
        g.lineWidth = 3;
        g.setLineDash([12, 12]);
        g.strokeRect(x0 + 4, top + 2, width - 8, 10);
        g.setLineDash([]);
      }
      return;
    }
    const deep = Math.min(y1 - y0, 900);
    switch (b.look) {
      case 'ground': case 'ice': case 'stone': case 'rock': {
        const stony = b.look === 'rock' || b.look === 'stone';
        const small = deep < 480;
        const [left, right] = this.joins[i];
        g.fillStyle = (stony ? this.rock : this.soil) ?? w.soil;
        g.beginPath();
        g.roundRect(x0 - (left ? 1 : 0), top, width + (left ? 1 : 0) + (right ? 1 : 0), deep, stony && small ? 12 : 0);
        g.fill();
        if (b.look === 'stone' || (stony && small && y0 > y1 - 480 && b.look === 'rock')) {
          box(g, x0 + (left ? 0 : 2), top, width - (left ? 0 : 2) - (right ? 0 : 2), 9, small ? 5 : 0, w.rockLight);
          if (small) box(g, x0, top + deep - 10, width, 10, [0, 0, 12, 12], 'rgba(0,0,0,.18)');
        } else {
          const c = b.look === 'ice' ? ['#d6f1ff', '#8cc9f2'] : [w.top, w.topDark];
          const x = x0 - (left ? 1 : 4);
          const wide = x1 + (right ? 1 : 4) - x;
          box(g, x, top - 1, wide, 19, [left ? 0 : 8, right ? 0 : 8, right ? 0 : 8, left ? 0 : 8], c[1]);
          box(g, x, top - 2, wide, 13, [left ? 0 : 7, right ? 0 : 7, right ? 0 : 7, left ? 0 : 7], c[0]);
          if (b.look === 'ice') for (let q = x0 + 30; q < x1 - 40; q += 90) line(g, [q, top + 4, q + 22, top + 4], 3, '#ffffff');
        }
        break;
      }
      case 'wood': case 'deck': case 'roof': {
        box(g, x0, top, width, deep, 6, w.woodDark);
        box(g, x0, top, width, Math.min(11, deep - 3), 5, w.wood);
        for (let x = x0 + 34; x < x1 - 10; x += 40) line(g, [x, top + 3, x, top + 9], 2, w.woodDark);
        if (b.look === 'wood') for (const x of [x0 + 12, x1 - 12]) line(g, [x, top + deep, x, top + deep + 13], 5, w.woodDark);
        break;
      }
      case 'gate': {
        box(g, x0, top, width, deep, 6, '#7a4a2a');
        for (let y = top + 8; y < top + deep - 16; y += 34) box(g, x0 + 3, y, width - 6, 26, 5, '#c98a4c');
        line(g, [x0 + width / 2, top + 6, x0 + width / 2, top + deep - 8], 4, '#e5b56e');
        break;
      }
      case 'pillar': {
        g.fillStyle = this.rock ?? w.rock;
        g.beginPath();
        g.roundRect(x0 + 5, top, width - 10, deep, 8);
        g.fill();
        g.strokeStyle = w.rockDark;
        g.lineWidth = 3;
        for (let y = top + 56; y < top + deep; y += 56) {
          g.beginPath();
          g.moveTo(x0 + 7, y);
          g.lineTo(x1 - 7, y);
          g.stroke();
        }
        box(g, x0, top, width, 15, 6, w.rockLight);
        break;
      }
      case 'bridge': {
        for (let x = x0; x < x1 - 6; x += 26) box(g, x + 1, top, Math.min(24, x1 - x - 1), 13, 4, (Math.round((x - x0) / 26) & 1) ? w.wood : '#e4b06c');
        line(g, [x0, top - 30, x0 + width / 2, top - 20, x1, top - 30], 3.5, w.woodDark);
        for (let x = x0 + 4; x < x1; x += 78) line(g, [x, top, x, top - 25], 3.5, w.woodDark);
        break;
      }
      case 'raft': case 'lift': {
        if (b.look === 'lift') for (const x of [x0 + 10, x1 - 10]) line(g, [x, top, x, top - 420], 3, 'rgba(90,60,40,.55)');
        for (let x = x0; x < x1 - 4; x += 25) box(g, x, top, 24, 15, 6, (Math.round((x - x0) / 25) & 1) ? w.wood : '#e6b878');
        line(g, [x0 + 4, top + 12, x1 - 4, top + 12], 5, w.woodDark);
        if (b.look === 'raft') {
          line(g, [x0 + 9, top, x0 + 9, top - 36], 4, w.woodDark);
          box(g, x0 + 9, top - 36, 24, 15, 3, BANNER);
        }
        break;
      }
      case 'plank': case 'lily': {
        const at = b.crumble === undefined ? -1 : run.now.crumbles[b.crumble];
        const t = run.now.t;
        const soon = at >= 0 && t < at;
        const jig = soon ? Math.sin(t / 22 + i) * 2 : 0;
        if (b.look === 'lily') {
          const dip = soon ? 7 : 0;
          g.save();
          g.translate(x0 + width / 2, top + 7 + dip);
          g.fillStyle = '#2f8c4c';
          g.beginPath();
          g.ellipse(0, 4, width / 2 + 6, 11, 0, 0, 7);
          g.fill();
          g.fillStyle = '#58bf63';
          g.beginPath();
          g.ellipse(0, 0, width / 2 + 4, 9, 0, 0, 7);
          g.fill();
          line(g, [0, 0, width / 2 - 4, -4], 3, '#2f8c4c');
          for (const a of [-0.9, 0, 0.9]) {
            g.fillStyle = a ? '#ffb3d1' : '#ffd9e8';
            g.beginPath();
            g.ellipse(-width / 2 + 16 + a * 8, -10, 6, 11, a * 0.6, 0, 7);
            g.fill();
          }
          g.restore();
        } else {
          box(g, x0 + 2, top + jig, width - 4, 14, 4, w.woodDark);
          box(g, x0 + 2, top + jig, width - 4, 9, 4, soon ? '#f0a15a' : '#e4b478');
          line(g, [x0 + width * 0.35, top + 2 + jig, x0 + width * 0.45, top + 11 + jig], 2, w.woodDark);
        }
        break;
      }
      case 'crate': {
        box(g, x0, top, CRATE, CRATE, 7, '#8c5627');
        box(g, x0 + 4, top + 4, CRATE - 8, CRATE - 8, 5, '#d9a05c');
        line(g, [x0 + 9, top + 9, x0 + CRATE - 9, top + CRATE - 9], 5, '#b57a3c');
        line(g, [x0 + CRATE - 9, top + 9, x0 + 9, top + CRATE - 9], 5, '#b57a3c');
        g.save();
        g.translate(x0 + CRATE / 2, top + CRATE / 2);
        dot(g, 0, 0, 17, '#fff4dc');
        g.translate(0, 2);
        face(g, KUMA, 11);
        g.restore();
        break;
      }
      case 'crack': {
        g.fillStyle = this.soil ?? w.soil;
        g.fillRect(x0, top, width, deep);
        box(g, x0, top - 1, width, 9, 4, '#e2c48c');
        for (let x = x0 + 12; x < x1 - 20; x += 40) line(g, [x, top + 1, x + 9, top + 10, x + 5, top + 17, x + 18, top + 25], 3, '#4a2d1b');
        break;
      }
      case 'log': {
        box(g, x0, top, width, 18, 9, w.woodDark);
        box(g, x0, top, width, 12, 7, '#b87c46');
        dot(g, x1 - 8, top + 9, 8, '#e8c08a');
        dot(g, x1 - 8, top + 9, 4, '#b87c46');
        break;
      }
      case 'stump': break;
      case 'curb': box(g, x0, top, width, deep, [6, 6, 0, 0], w.rockLight); break;
      case 'pan': {
        for (const x of [x0 + 6, x1 - 6]) line(g, [x, top, x0 + width / 2, top - 110], 2.5, '#8a6a2a');
        line(g, [x0 + width / 2, top - 110, x0 + width / 2, top - 520], 3, '#8a6a2a');
        box(g, x0, top, width, 15, [3, 3, 14, 14], '#e0b23c');
        break;
      }
      case 'saw': {
        const saw = this.l?.saws.find((s) => Math.abs(s.y - b.y1) < 1 && s.x0 < b.x1 && s.x1 > b.x0);
        let tilt = -1;
        if (saw) {
          const kumaAt = run.who === KUMA ? run.body : run.mate();
          if (kumaAt && Math.abs(kumaAt.y - saw.y) < 8 && kumaAt.x > saw.x0 && kumaAt.x < saw.x1) tilt = 0.6;
        }
        g.save();
        g.translate(x0 + width / 2, top + 10);
        g.fillStyle = '#c2453a';
        g.beginPath();
        g.moveTo(-26, 4);
        g.lineTo(26, 4);
        g.lineTo(0, -8);
        g.fill();
        g.rotate(tilt * -0.03);
        box(g, -width / 2, -12, width, 11, 5, '#e6b04e');
        box(g, -width / 2, -14, 86, 12, 5, COLOURS[KUMA].scarf);
        box(g, width / 2 - 86, -14, 86, 12, 5, COLOURS[TORA].scarf);
        g.restore();
        this.badge(x0 + 45, y1 + 125, KUMA);
        this.badge(x1 - 45, y1 + 125, TORA);
        break;
      }
    }
  }

  /** Whose it is: a small face on a sign of that animal's colour. */
  private badge(x: number, y: number, who: Who, down = false) {
    const g = this.g;
    const bob = this.o.calm ? 0 : Math.sin(this.time * 2.6) * 4;
    g.save();
    g.translate(x, -y + bob);
    g.globalAlpha = 0.95;
    g.fillStyle = COLOURS[who].scarf;
    g.beginPath();
    g.moveTo(-9, 19);
    g.lineTo(9, 19);
    g.lineTo(0, down ? 36 : 31);
    g.fill();
    dot(g, 0, 0, 23, COLOURS[who].scarf);
    dot(g, 0, 0, 19, '#fff8e8');
    g.translate(0, 3);
    face(g, who, 13);
    g.restore();
  }

  private signal(i: number, x0: number, x1: number) {
    const l = this.l as Level;
    const { run } = this.o;
    const s = l.signals[i];
    const on = run.sig[i] === 1;
    const g = this.g;
    if (s.kind === 'on' || s.kind === 'order') return;
    const x = s.kind === 'lever' ? s.x : (s.x0 + s.x1) / 2;
    if (x < x0 || x > x1) return;
    if (s.kind === 'pad') {
      const order = l.orders.find((o) => o.pads.includes(i));
      if (order) {
        const n = order.pads.indexOf(i);
        const press = on ? 6 : 0;
        const c = DRUM_LOOKS[n];
        box(g, s.x0, -s.y + press, s.x1 - s.x0, 66 - press, 9, this.w.woodDark);
        box(g, s.x0 + 3, -s.y + 14 + press, s.x1 - s.x0 - 6, 46 - press, 7, c);
        box(g, s.x0 - 3, -s.y - 3 + press, s.x1 - s.x0 + 6, 13, 6, '#fff4dc');
        mark(g, n, x, -s.y + 37 + press / 2, 12, '#ffffff');
        return;
      }
      const c = s.who === null ? '#f0b429' : COLOURS[s.who].scarf;
      box(g, s.x0, -s.y - (on ? 3 : 8), s.x1 - s.x0, on ? 4 : 9, [5, 5, 0, 0], on ? '#fff0a8' : c);
      box(g, s.x0 - 5, -s.y - 2, s.x1 - s.x0 + 10, 7, 3, '#5a4636');
      if (on) {
        g.globalAlpha = 0.25;
        g.fillStyle = '#fff0a8';
        g.fillRect(s.x0, -s.y - 60, s.x1 - s.x0, 58);
        g.globalAlpha = 1;
      } else if (s.who !== null) this.badge(x, s.y + 62, s.who);
      // Kuma's lamp by the drums.
      return;
    }
    if (s.kind === 'crate') {
      box(g, s.x0, -s.y - (on ? 3 : 7), s.x1 - s.x0, 8, [5, 5, 0, 0], on ? '#fff0a8' : '#f0b429');
      if (!on) {
        g.strokeStyle = 'rgba(255,236,170,.9)';
        g.lineWidth = 3;
        g.setLineDash([8, 7]);
        g.strokeRect(x - CRATE / 2, -s.y - CRATE, CRATE, CRATE);
        g.setLineDash([]);
      }
      return;
    }
    if (s.kind === 'stomp') {
      if (on) return;
      const open = l.acts.findIndex((a) => a.when.some((w) => w.includes(i)));
      if (l.blocks.some((b) => b.gone === open && b.look === 'crack')) return this.badge(x, s.y + 70, KUMA, true);
      box(g, s.x0 - 6, -s.y - 6, s.x1 - s.x0 + 12, 9, 4, '#5a4636');
      g.fillStyle = COLOURS[KUMA].scarf;
      g.beginPath();
      g.ellipse(x, -s.y - 6, (s.x1 - s.x0) / 2 - 2, 20, 0, Math.PI, 0);
      g.fill();
      line(g, [x - 24, -s.y - 15, x - 8, -s.y - 21], 4, 'rgba(255,255,255,.7)');
      this.badge(x, s.y + 84, KUMA, true);
      return;
    }
    // Tora's lever: a bell on a post, going down with what it stands on.
    if (s.kind !== 'lever') return;
    const base = this.under.get(i);
    const drop = base === undefined ? 0 : l.blocks[base].y1 - rectAt(l, run.now, l.blocks[base], run.now.t, this.r).y1;
    if (drop > 0) g.translate(0, drop);
    line(g, [x - 20, -s.y, x - 20, -s.y - 60, x + 4, -s.y - 60], 6, this.w.woodDark);
    g.save();
    g.translate(x + 4, -s.y - 58);
    g.rotate(on ? Math.sin(this.time * 3) * 0.05 : this.o.calm ? 0 : Math.sin(this.time * 5) * 0.12);
    g.fillStyle = on ? '#ffd54a' : COLOURS[TORA].scarf;
    g.beginPath();
    g.moveTo(-13, 30);
    g.quadraticCurveTo(-11, 2, 0, 2);
    g.quadraticCurveTo(11, 2, 13, 30);
    g.fill();
    box(g, -16, 27, 32, 6, 3, on ? '#e8a90c' : COLOURS[TORA].scarfDark);
    dot(g, 0, 36, 4.5, '#5a4636');
    g.restore();
    if (!on) this.badge(x + 4, s.y + 98, TORA);
    if (drop > 0) g.translate(0, -drop);
  }

  /** The tune on its board, seen while Kuma stands by the lamp. */
  private sign(o: Level['orders'][number], done: number) {
    const g = this.g;
    const { run } = this.o;
    const n = o.order.length;
    const lit = actAt(this.l as Level, run.now, o.see) > 0.5 || done >= n;
    const [x, y] = o.sign;
    const w = n * 50 + 26;
    for (const d of [-1, 1]) line(g, [x + d * (w / 2 - 16), -y, x + d * (w / 2 - 16), -y - 360], 3, 'rgba(90,60,40,.55)');
    box(g, x - w / 2, -y - 34, w, 74, 14, '#5b3a22');
    box(g, x - w / 2 + 6, -y - 28, w - 12, 62, 10, lit ? '#fff4cf' : '#2f2a3a');
    o.order.forEach((drum, i) => {
      const px = x + (i - (n - 1) / 2) * 50;
      if (!lit) {
        g.fillStyle = '#6d6680';
        g.font = '700 30px Fredoka, Nunito, sans-serif';
        g.textAlign = 'center';
        g.fillText('?', px, -y + 13);
        return;
      }
      g.globalAlpha = i < done ? 0.3 : 1;
      dot(g, px, -y + 3, 21, DRUM_LOOKS[drum]);
      mark(g, drum, px, -y + 3, 11, '#ffffff');
      g.globalAlpha = 1;
      if (i < done) line(g, [px - 10, -y + 3, px - 2, -y + 12, px + 13, -y - 8], 5, '#2b8a3e');
    });
  }

  private lantern(x: number, y: number, lit: number, small = false) {
    const g = this.g;
    const t = this.time;
    g.save();
    g.translate(x, -y);
    if (small) g.scale(0.8, 0.8);
    if (lit) {
      g.globalAlpha = 0.28 + Math.sin(t * 5 + x) * 0.05;
      dot(g, 0, 0, 44, '#ffcf4a');
      g.globalAlpha = 1;
    }
    g.rotate(this.o.calm ? 0 : Math.sin(t * 2 + x) * 0.07);
    line(g, [0, -19, 0, -32], 2.5, '#5a4636');
    g.fillStyle = lit ? '#ff9d2e' : '#f3ead8';
    g.beginPath();
    g.ellipse(0, 0, 17, 19, 0, 0, 7);
    g.fill();
    g.strokeStyle = lit ? '#ffe08a' : '#c5b594';
    g.lineWidth = 2;
    for (const r of [6, 12]) {
      g.beginPath();
      g.ellipse(0, 0, r, 18, 0, 0, 7);
      g.stroke();
    }
    box(g, -9, -22, 18, 6, 2, '#a5332c');
    box(g, -9, 16, 18, 6, 2, '#a5332c');
    if (lit) dot(g, 0, 0, 6, '#fff7d6');
    else {
      g.strokeStyle = '#ffffff';
      g.lineWidth = 3;
      g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 4);
      g.beginPath();
      g.arc(0, 0, 27, 0, 7);
      g.stroke();
      g.globalAlpha = 1;
    }
    g.restore();
  }

  private thorns(z: Level['thorns'][number]) {
    const g = this.g;
    const down = z.off === undefined ? 0 : actAt(this.l as Level, this.o.run.now, z.off);
    const h = 34 * (1 - down);
    if (h < 2) {
      for (let x = z.x0 + 14; x < z.x1 - 8; x += 26) dot(g, x, -z.y + 1, 3, '#5c4a6e');
      return;
    }
    g.save();
    g.beginPath();
    g.rect(z.x0, -z.y - 60, z.x1 - z.x0, 60);
    g.clip();
    for (let x = z.x0 + 2; x < z.x1; x += 24) {
      g.fillStyle = '#6a3f7e';
      g.beginPath();
      g.moveTo(x, -z.y + 2);
      g.lineTo(x + 12, -z.y - h);
      g.lineTo(x + 24, -z.y + 2);
      g.fill();
      g.fillStyle = '#e07bb0';
      g.beginPath();
      g.moveTo(x + 8, -z.y - h * 0.66);
      g.lineTo(x + 12, -z.y - h);
      g.lineTo(x + 16, -z.y - h * 0.66);
      g.fill();
    }
    g.restore();
  }

  private wind(z: Level['winds'][number]) {
    const g = this.g;
    const on = z.act === undefined ? 1 : actAt(this.l as Level, this.o.run.now, z.act);
    if (z.lift) {
      box(g, z.x0, -z.y0 - 12, z.x1 - z.x0, 7, 2, '#5a4636');
      for (let x = z.x0 + 12; x < z.x1 - 4; x += 16) line(g, [x, -z.y0 - 11, x, -z.y0 - 6], 3, '#c9d2e4');
    }
    if (on < 0.05) return;
    g.strokeStyle = '#ffffff';
    g.lineWidth = 4;
    g.lineCap = 'round';
    const w = z.x1 - z.x0;
    const h = z.y1 - z.y0;
    const n = z.lift ? 9 : 16;
    for (let i = 0; i < n; i++) {
      const u = (this.time * (z.lift ? 1.1 : 0.8) + i * 0.377) % 1;
      g.globalAlpha = Math.sin(u * Math.PI) * 0.6 * on;
      g.beginPath();
      if (z.lift) {
        const x = z.x0 + ((i * 0.618) % 1) * (w - 16) + 8;
        const y = -z.y0 - u * h;
        g.moveTo(x, y);
        g.quadraticCurveTo(x + 7, y - 20, x, y - 40);
      } else {
        const x = z.x1 - u * w;
        const y = -z.y0 - 30 - ((i * 0.618) % 1) * (h - 60);
        g.moveTo(x + 70, y);
        g.bezierCurveTo(x + 40, y - 12, x + 26, y + 10, x, y);
      }
      g.stroke();
    }
    g.globalAlpha = 1;
  }

  private water(z: Level['waters'][number]) {
    const g = this.g;
    const y = -waterAt(z, this.o.run.now.t);
    const bed = -z.bed;
    const grad = this.w.water;
    g.globalAlpha = 0.72;
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(z.x0, bed);
    for (let x = z.x0; x <= z.x1; x += 12) g.lineTo(Math.min(x, z.x1), y + Math.sin(x / 26 + this.time * 2.2) * 2.6);
    g.lineTo(z.x1, y);
    g.lineTo(z.x1, bed);
    g.fill();
    g.globalAlpha = 0.85;
    g.strokeStyle = '#ffffff';
    g.lineWidth = 3;
    g.beginPath();
    for (let x = z.x0; x <= z.x1; x += 12) g.lineTo(Math.min(x, z.x1), y + Math.sin(x / 26 + this.time * 2.2) * 2.6);
    g.stroke();
    g.globalAlpha = 1;
  }

  private drop(d: Level['drops'][number]) {
    const g = this.g;
    const at = dropAt(d, this.o.run.now.t);
    const w = d.w;
    // Where it will land.
    if (at.warn >= 0) {
      g.globalAlpha = 0.25 + 0.3 * at.warn;
      g.fillStyle = '#3a2416';
      g.beginPath();
      g.ellipse(d.x, -d.y + 2, (w / 2) * (0.5 + at.warn * 0.7), 6, 0, 0, 7);
      g.fill();
      g.globalAlpha = 1;
    }
    if (at.warn < 0) return;
    const jig = !at.falling ? Math.sin(this.time * 50) * 2.4 * at.warn : 0;
    g.save();
    g.translate(d.x + jig, -at.y);
    if (d.ice) {
      g.fillStyle = '#d9f3ff';
      g.beginPath();
      g.moveTo(-w / 2, -w * 1.5);
      g.lineTo(w / 2, -w * 1.5);
      g.lineTo(0, 0);
      g.fill();
      line(g, [-w * 0.2, -w * 1.35, -w * 0.02, -w * 0.4], 4, '#ffffff');
      line(g, [w * 0.4, -w * 1.4, 0, 0], 3, '#7fb8e6');
    } else {
      dot(g, 0, -w / 2, w / 2, this.w.rockDark);
      dot(g, -3, -w / 2 - 3, w / 2 - 6, this.w.rock);
      dot(g, -8, -w / 2 - 9, 6, this.w.rockLight);
    }
    if (!at.falling && at.warn > 0.2) for (const x of [-14, 4, 16]) dot(g, x, 10 + ((this.time * 90 + x * 9) % 40), 2.6, '#e9dcc6');
    g.restore();
  }

  private roller(o: Level['rollers'][number]) {
    const x = rollerAt(o, this.o.run.now.t);
    if (x === null) return;
    const g = this.g;
    g.save();
    g.translate(x, -o.y - o.r);
    g.rotate(x / o.r);
    dot(g, 0, 0, o.r + 1, '#a9c6e8');
    dot(g, 0, 0, o.r - 3, '#ffffff');
    g.strokeStyle = '#c4daf2';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(0, 0, o.r * 0.55, 0.3, 2.4);
    g.moveTo(-o.r * 0.6, 0);
    g.arc(0, 0, o.r * 0.6, Math.PI, Math.PI * 1.45);
    g.stroke();
    g.restore();
  }

  private body(p: Place, who: Who, own: boolean, dt: number) {
    const { run } = this.o;
    const g = this.g;
    const d = this.drawn[who];
    const b = run.body;
    const v = run.v;
    if (!v) return;
    const seat = own ? run.seat : run.mateSeat;
    const out = (p.f & F.out) > 0;
    let { x, y } = p;
    if (!own && out) {
      x = d.x + (p.x - d.x) * 0.06;
      y = d.y + 40 * dt;
    }
    const jumped = Math.hypot(x - d.x, y - d.y) > 260;
    const vx = own ? b.vx : dt > 0 && !jumped ? (x - d.x) / dt : 0;
    const vy = own ? b.vy : dt > 0 && !jumped ? (y - d.y) / dt : 0;
    d.vx += ((own ? vx : Math.max(-400, Math.min(400, vx))) - d.vx) * Math.min(1, dt * 14);
    d.vy += (vy - d.vy) * Math.min(1, dt * 14);
    d.step += jumped ? 0 : Math.abs(x - d.x);
    [d.x, d.y] = [x, y];
    const ground = own ? b.ground : (p.f & F.ground) > 0;
    if (ground && !d.wasGround) d.squash = 1;
    d.wasGround = ground;
    d.squash = Math.max(0, d.squash - dt * 6);
    const ride = own ? b.ride : (p.f & F.ride) > 0;
    const crate = who === KUMA && ground && Math.abs(d.vx) > 20 && run.now.crates.some(([cx, cy]) => Math.abs(cy - y) < 20 && Math.abs(cx - x - Math.sign(d.vx) * 59) < 8);
    g.save();
    if (ground && !ride) {
      g.fillStyle = 'rgba(30,20,20,.2)';
      g.beginPath();
      g.ellipse(x, -y + 1, SIZE[who].w * 0.55, 5, 0, 0, 7);
      g.fill();
    }
    g.translate(x, -y);
    if (out) {
      // Up and back under a paper lantern.
      const s = SIZE[who].h;
      line(g, [0, -s, 0, -s - 34], 3, '#5a4636');
      dot(g, 0, -s - 62, 30, '#ff9d2e');
      dot(g, -7, -s - 70, 11, '#ffd98a');
    }
    const still = Math.abs(d.vx) < 14;
    animal(g, who, {
      face: p.face, ground: ground && !out, vx: still ? 0 : d.vx, vy: out ? 40 : d.vy, ride, dash: own ? b.dash > 0 : (p.f & F.dash) > 0, stomp: own ? b.stomp : (p.f & F.stomp) > 0,
      push: crate, cheer: !!v.end, squash: d.squash, step: d.step, t: this.time,
    }, this.hats[seat]);
    if (own && !v.end) {
      // Which one is me.
      const top = -SIZE[who].h - (this.hats[seat] ? 44 : 22) + Math.sin(this.time * 4) * 3;
      g.fillStyle = '#ffffff';
      g.strokeStyle = '#1f2a44';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(-10, top - 10);
      g.lineTo(10, top - 10);
      g.lineTo(0, top + 3);
      g.closePath();
      g.stroke();
      g.fill();
    }
    g.restore();
  }

  private sparkles(dt: number) {
    const g = this.g;
    this.bits = this.bits.filter((b) => (b.life -= dt) > 0);
    for (const b of this.bits) {
      b.vy -= b.g * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      g.globalAlpha = Math.min(1, (b.life / b.full) * 1.6);
      dot(g, b.x, -b.y, b.r, b.color);
    }
    g.globalAlpha = 1;
  }

  private weather(dt: number, ratio: number) {
    const g = this.g;
    const kind = this.w.air;
    if (kind === 'none' || !this.air.length) return;
    const W = this.o.canvas.width / ratio;
    const H = this.o.canvas.height / ratio;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    const t = this.time;
    for (const a of this.air) {
      const fly = kind === 'fireflies';
      a.x += (fly ? Math.sin(t + a.s * 9) * 12 : -24 * a.s - (kind === 'leaves' ? 40 : 0)) * dt;
      a.y += (fly ? Math.cos(t * 0.8 + a.s * 7) * 10 : 26 * a.s) * dt;
      const x = (((a.x - this.cam.x * 0.4) % (W + 40)) + W + 40) % (W + 40) - 20;
      const y = (((a.y + this.cam.y * 0.3) % (H + 40)) + H + 40) % (H + 40) - 20;
      if (fly) {
        const glow = 0.5 + 0.5 * Math.sin(t * 2 + a.s * 20);
        g.globalAlpha = 0.2 * glow;
        dot(g, x, y, 9, '#ffef8a');
        g.globalAlpha = glow;
        dot(g, x, y, 2.4, '#fff7c2');
      } else if (kind === 'snow') {
        g.globalAlpha = 0.85;
        dot(g, x, y, 1.6 + a.s * 1.8, '#ffffff');
      } else {
        g.globalAlpha = 0.8;
        g.fillStyle = kind === 'leaves' ? '#e88a34' : '#ffc3d6';
        g.beginPath();
        g.ellipse(x, y, 5.5, 3, t * a.s + a.x * 0.05, 0, 7);
        g.fill();
      }
    }
    g.globalAlpha = 1;
  }

  /** My friend's name over their animal, or at the edge of the screen when they are out of sight. */
  private tag(mate: Place | null, scale: number, cw: number, ch: number) {
    const el = this.o.where;
    if (!el) return;
    if (!mate || this.o.run.body.ride) {
      el.hidden = true;
      return;
    }
    const who: Who = this.o.run.who === KUMA ? TORA : KUMA;
    const x = (mate.x - this.cam.x) * scale + cw / 2;
    const y = ch / 2 - (mate.y + SIZE[who].h + 34 - this.cam.y) * scale;
    el.hidden = false;
    const px = Math.max(62, Math.min(cw - 62, x));
    const py = Math.max(112, Math.min(ch - 30, y));
    el.style.left = `${px}px`;
    el.style.top = `${py}px`;
    el.dataset.off = x < 0 ? 'left' : x > cw ? 'right' : '';
  }
}
