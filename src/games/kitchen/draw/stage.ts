/** The kitchen on a canvas: floor, benches, everything on them, the two chefs, and what pops up. Redrawn every frame. */
import { isPlate } from '../../../../shared/kitchen/food';
import { cellX, cellY, TIDE_IN_MS, TIDE_MS, type Floor } from '../../../../shared/kitchen/floor';
import { COLS, ROWS } from '../../../../shared/kitchen/levels';
import type { Runner } from '../run';
import { CHEFS, drawChef } from './chef';
import { blob, box, put, shape, stroke, type Ctx } from './food';
import { lookOf, type Look } from './looks';

/** How far a bench's top is lifted above the floor, and the room left above the top row. */
const UP = 0.24;
const HEAD = 0.45;
interface Pop { text: string; x: number; y: number; at: number; colour: string; big: boolean }
interface Bit { x: number; y: number; vx: number; vy: number; at: number; life: number; colour: string; size: number }

export class Stage {
  hats: [number, number] = [0, 0];
  names: [string, string] = ['', ''];
  /** The square a finger or a mouse is over, and whether the keys are in use. */
  hover = -1;
  keys = false;
  private c: Ctx;
  private sharp = 1;
  private size = 50;
  private left = 0;
  private top = 0;
  private wide = 0;
  private high = 0;
  private back: HTMLCanvasElement | null = null;
  private backKey = '';
  private pops: Pop[] = [];
  private bits: Bit[] = [];
  private happy: [number, number] = [0, 0];
  private tapAt = { x: 0, y: 0, at: -9 };
  private now = 0;

  constructor(private canvas: HTMLCanvasElement, private run: Runner, private calm: boolean) {
    const c = canvas.getContext('2d');
    if (!c) throw new Error('no canvas');
    this.c = c;
  }
  /** Fits the board in `room` (what the tickets leave free), in page pixels of the canvas. */
  fit(width: number, height: number, room: { left: number; top: number; right: number; bottom: number }) {
    const sharp = Math.min(2, window.devicePixelRatio || 1);
    if (this.canvas.width !== Math.round(width * sharp) || this.canvas.height !== Math.round(height * sharp)) {
      this.canvas.width = Math.round(width * sharp);
      this.canvas.height = Math.round(height * sharp);
    }
    this.sharp = sharp;
    this.wide = width;
    this.high = height;
    const w = room.right - room.left;
    const h = room.bottom - room.top;
    this.size = Math.floor(Math.max(16, Math.min(w / (COLS + 0.1), h / (ROWS + HEAD))));
    this.left = Math.round(room.left + (w - this.size * COLS) / 2);
    this.top = Math.round(room.top + (h - this.size * (ROWS + HEAD)) * 0.35 + this.size * HEAD);
  }
  /** The square under a point on the canvas, or -1. Bench tops are lifted, so the bottom of a bench still counts as it. */
  cellAt(px: number, py: number): number {
    const f = this.run.f;
    const x = (px - this.left) / this.size;
    const y = (py - this.top) / this.size;
    if (!f || x < 0 || x >= COLS || y < -HEAD || y >= ROWS) return -1;
    const cell = Math.floor(Math.max(0, y)) * COLS + Math.floor(x);
    const below = Math.floor(y + UP) * COLS + Math.floor(x);
    return y + UP < ROWS && f.at[cell] === '.' && f.at[below] !== '.' && f.at[below] !== '~' ? below : cell;
  }
  tapped(px: number, py: number) {
    this.tapAt = { x: px, y: py, at: this.now };
  }
  /** Where a square is on the page, for tests and pointing hands. */
  spot(cell: number) {
    return { x: this.left + cellX(cell) * this.size, y: this.top + cellY(cell) * this.size };
  }
  pop(text: string, cell: number, colour = '#fff', big = false) {
    const at = cell >= 0 ? { x: cellX(cell), y: cellY(cell) - 0.5 } : { x: COLS / 2, y: 2 };
    this.pops.push({ text, ...at, at: this.now, colour, big });
  }
  cheer(seat: 0 | 1, cell: number) {
    this.happy[seat] = this.now + 1.2;
    if (this.calm) return;
    for (let i = 0; i < 16; i++) this.bits.push({ x: cellX(cell), y: cellY(cell) - 0.3, vx: Math.cos(i) * (1 + (i % 4) * 0.5), vy: -2.2 - (i % 5) * 0.4, at: this.now, life: 0.9, colour: ['#ffd23f', '#ff7ab0', '#7fd6ff', '#9be36a'][i % 4], size: 0.07 });
  }

  draw(secs: number) {
    this.now += secs;
    const { c, run } = this;
    const v = run.view;
    c.setTransform(this.sharp, 0, 0, this.sharp, 0, 0);
    if (!v || !run.f) {
      c.fillStyle = '#7fc7b2';
      c.fillRect(0, 0, this.wide, this.high);
      return;
    }
    const f = run.f;
    const look = lookOf(v.lv);
    this.drawBack(f, look, v.lv);
    c.save();
    c.translate(this.left, this.top);
    c.scale(this.size, this.size);
    if (f.tide) this.drawTide(f, look);
    this.drawTarget(f);
    const on = new Map(v.i.map((x) => [x[0], x]));
    const pots = new Map(v.k.map((x) => [x[0], x]));
    const chefs = ([0, 1] as const).map((seat) => ({ seat, ...(seat === run.seat ? run.me : run.mate) })).sort((a, b) => a.y - b.y || a.seat - run.seat);
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const cell = row * COLS + col;
        if (f.at[cell] !== '.' && f.at[cell] !== '~') this.drawBench(f, look, cell, on.get(cell), pots.get(cell));
      }
      for (const chef of chefs) if (Math.floor(chef.y) === row) this.drawOne(chef.seat, chef);
    }
    this.drawHint(v.h);
    this.drawOver(v.k, v.i, f);
    this.drawPops(secs);
    c.restore();
    const since = this.now - this.tapAt.at;
    if (since < 0.35) {
      c.beginPath();
      c.arc(this.tapAt.x, this.tapAt.y, 8 + since * 60, 0, 7);
      c.lineWidth = 4;
      c.strokeStyle = `rgba(255,255,255,${0.9 - since * 2.5})`;
      c.stroke();
    }
  }

  /** Floor and bench sides never change in a kitchen, so they are drawn once. */
  private drawBack(f: Floor, look: Look, lv: number) {
    const key = [lv, this.wide, this.high, this.size, this.left, this.top, this.sharp].join();
    if (key !== this.backKey || !this.back) {
      this.backKey = key;
      const el = (this.back = document.createElement('canvas'));
      el.width = this.canvas.width;
      el.height = this.canvas.height;
      const c = el.getContext('2d') as Ctx;
      c.scale(this.sharp, this.sharp);
      c.fillStyle = look.round;
      c.fillRect(0, 0, this.wide, this.high);
      // Soft spots all round the kitchen.
      c.fillStyle = 'rgba(255,255,255,.13)';
      const gap = this.size * 0.9;
      for (let y = 0, r = 0; y < this.high + gap; y += gap, r++) for (let x = r % 2 ? gap / 2 : 0; x < this.wide + gap; x += gap) {
        c.beginPath();
        c.arc(x, y, gap * 0.13, 0, 7);
        c.fill();
      }
      c.translate(this.left, this.top);
      c.scale(this.size, this.size);
      c.shadowColor = 'rgba(20,20,40,.4)';
      c.shadowBlur = this.size * 0.4;
      box(c, COLS / 2, (ROWS - UP) / 2, COLS + 0.16, ROWS + UP + 0.16, 0.25, look.edge, null);
      c.shadowBlur = 0;
      c.shadowColor = 'transparent';
      for (let cell = 0; cell < COLS * ROWS; cell++) {
        const x = cell % COLS;
        const y = Math.floor(cell / COLS);
        c.fillStyle = look.floor[(x + y) % 2];
        c.fillRect(x, y, 1.01, 1.01);
        if (f.at[cell] === '~') {
          c.fillStyle = look.sand[0];
          c.fillRect(x, y, 1.01, 1.01);
          for (const [a, b] of [[0.2, 0.3], [0.6, 0.2], [0.75, 0.65], [0.35, 0.75]]) blob(c, x + a, y + b, 0.05, 0.03, look.sand[1], 0, null);
        }
      }
      // Shade under the back benches.
      c.fillStyle = 'rgba(40,20,20,.12)';
      for (let cell = COLS; cell < COLS * ROWS; cell++) if ('.~'.includes(f.at[cell]) && !'.~'.includes(f.at[cell - COLS])) c.fillRect(cell % COLS, Math.floor(cell / COLS), 1, 0.16);
    }
    this.c.drawImage(this.back, 0, 0, this.wide, this.high);
  }

  private drawTide(f: Floor, look: Look) {
    const at = (this.run.t * 1000) % TIDE_MS;
    // Comes up in the second before it blocks the way, and goes out in the second after.
    const deep = at < 1000 ? 1 - at / 1000 : at > TIDE_IN_MS - 1000 ? Math.min(1, (at - TIDE_IN_MS + 1000) / 1000) : 0;
    const { c } = this;
    const soon = at > TIDE_IN_MS - 3500 && at < TIDE_IN_MS && Math.floor(this.now * 5) % 2 === 0;
    for (const cell of f.find['~']) {
      const x = cell % COLS;
      const y = Math.floor(cell / COLS);
      if (soon) {
        c.globalAlpha = 0.28;
        c.fillStyle = look.tide;
        c.fillRect(x, y, 1, 1);
        c.globalAlpha = 1;
      }
      if (!deep) continue;
      c.globalAlpha = deep;
      c.fillStyle = look.tide;
      c.fillRect(x - 0.005, y, 1.01, 1);
      for (const row of [0.3, 0.7]) {
        c.beginPath();
        const s = Math.sin(this.now * 2 + x + row * 5) * 0.08;
        c.moveTo(x + 0.15, y + row + s);
        c.quadraticCurveTo(x + 0.35, y + row - 0.12 + s, x + 0.5, y + row + s);
        c.quadraticCurveTo(x + 0.68, y + row + 0.12 + s, x + 0.86, y + row + s);
        stroke(c, 'rgba(255,255,255,.75)', 0.05);
      }
      c.globalAlpha = 1;
    }
  }

  private drawTarget(f: Floor) {
    const { c, run } = this;
    const cell = run.target >= 0 ? run.target : this.keys && !run.stopped ? run.front() : this.hover;
    if (cell < 0 || f.at[cell] === 'X' || run.view?.q || run.view?.end) return;
    const floor = f.at[cell] === '.' || f.at[cell] === '~';
    if (floor) {
      box(c, cellX(cell), cellY(cell), 0.86, 0.86, 0.16, 'rgba(255,255,255,.22)', null);
      return;
    }
    this.lit = cell;
  }
  private lit = -1;

  private drawBench(f: Floor, look: Look, cell: number, on?: [number, string] | [number, string, number], pot?: [number, string, string, number]) {
    const { c, run } = this;
    const v = run.view;
    if (!v) return;
    const x = cellX(cell);
    const y = cellY(cell);
    const kind = f.at[cell];
    const under = f.at[cell + COLS];
    const open = under === '.' || under === '~' || under === undefined;
    const tool = 'SOVM'.includes(kind);
    if (open) {
      c.fillStyle = kind === 'V' ? '#b8472f' : look.front;
      c.fillRect(x - 0.5, y + 0.5 - UP - 0.02, 1, UP + 0.02);
      c.fillStyle = 'rgba(0,0,0,.16)';
      c.fillRect(x - 0.5, y + 0.44, 1, 0.06);
    }
    const ty = y - UP;
    const top = kind === 'X' ? look.wall : tool ? '#cfd8e6' : look.top;
    c.fillStyle = top;
    c.fillRect(x - 0.502, ty - 0.5, 1.004, 1);
    c.fillStyle = 'rgba(255,255,255,.2)';
    c.fillRect(x - 0.5, ty - 0.5, 1, 0.05);
    c.fillStyle = 'rgba(0,0,0,.09)';
    c.fillRect(x + 0.47, ty - 0.5, 0.03, 1);
    const px = this.size;
    const food = (item: string, dx = 0, dy = 0, size = 0.72) => put(c, item, x + dx, ty + dy, size, px * this.sharp);
    if (kind === 'X') this.drawPlant(x, ty, look, cell);
    else if (f.box[cell]) {
      box(c, x, ty + 0.05, 0.9, 0.8, 0.09, '#e9c184');
      box(c, x, ty + 0.02, 0.76, 0.62, 0.06, '#a8733d', null);
      food(f.box[cell], 0, -0.02, 0.76);
      box(c, x, ty + 0.4, 0.9, 0.13, 0.04, '#d9a862');
    } else if (kind === 'B') {
      box(c, x, ty + 0.02, 0.88, 0.76, 0.1, '#f6dfb4');
      box(c, x, ty + 0.02, 0.76, 0.64, 0.07, '#fcedcd', null);
      if (!on) food('chop', 0, 0, 0.58);
    } else if (kind === 'S' || kind === 'O') {
      box(c, x, ty, 0.92, 0.88, 0.1, '#aab7cd');
      for (let i = 0; i < 4; i++) blob(c, x + Math.cos(i * 1.57 + 0.78) * 0.34, ty + Math.sin(i * 1.57 + 0.78) * 0.3, 0.09, 0.07, pot?.[2] && pot[3] < 200 ? (Math.floor(this.now * 9 + i) % 2 ? '#ff9a2e' : '#ffcf3d') : '#6c7a96', 0, null);
      food(kind, kind === 'S' ? 0.04 : 0, 0, kind === 'S' ? 0.86 : 0.9);
    } else if (kind === 'V') food('V', 0, 0, 1.12);
    else if (kind === 'M') food('M', pot?.[2] && pot[3] < 100 && !this.calm ? Math.sin(this.now * 40) * 0.02 : 0, 0, 0.98);
    else if (kind === 'P') {
      for (let i = 0; i < Math.min(5, v.p[0]); i++) food('@', 0, 0.12 - i * 0.08, 0.84);
      if (!v.p[0]) blob(c, x, ty + 0.08, 0.36, 0.27, 'rgba(255,255,255,.28)', 0, 'rgba(255,255,255,.7)');
      this.badge(x + 0.32, ty + 0.32, String(v.p[0]), v.p[0] ? '#1657b8' : '#c4260a');
    } else if (kind === 'K') {
      box(c, x, ty + 0.03, 0.88, 0.72, 0.12, '#dfe8f2');
      box(c, x, ty + 0.06, 0.7, 0.52, 0.1, '#58b8e8', null);
      for (let i = 0; i < Math.min(3, v.p[1]); i++) food('@!', 0, 0.08 - i * 0.07, 0.62);
      if (v.p[1]) for (let i = 0; i < 4; i++) blob(c, x - 0.22 + i * 0.15, ty + 0.17 + Math.sin(this.now * 3 + i) * 0.02, 0.07, 0.07, 'rgba(255,255,255,.85)', 0, null);
      box(c, x, ty - 0.32, 0.09, 0.26, 0.04, '#8b9ab8');
      if (v.p[1]) this.badge(x + 0.32, ty + 0.32, String(v.p[1]), '#8a5a1c');
    } else if (kind === 'W') {
      box(c, x, ty, 0.94, 0.86, 0.08, '#fff6df');
      for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e8502c'; c.fillRect(x - 0.45 + i * 0.18, ty - 0.42, 0.181, 0.26); }
      blob(c, x, ty + 0.16, 0.22, 0.05, '#8a6a1c');
      shape(c, [[x - 0.19, ty + 0.14], [x - 0.18, ty - 0.08, x, ty - 0.08], [x + 0.18, ty - 0.08, x + 0.19, ty + 0.14]], '#ffc933');
      blob(c, x, ty - 0.08, 0.04, 0.04, '#8a6a1c', 0, null);
    } else if (kind === 'T') {
      shape(c, [[x - 0.3, ty - 0.16], [x + 0.3, ty - 0.16], [x + 0.23, ty + 0.38], [x - 0.23, ty + 0.38]], '#5d9b63');
      blob(c, x, ty - 0.16, 0.33, 0.14, '#2d4a34');
      for (const dx of [-0.1, 0.1]) { c.beginPath(); c.moveTo(x + dx, ty + 0.05); c.lineTo(x + dx * 0.9, ty + 0.28); stroke(c, '#3f7546', 0.04); }
    } else if ('><^v'.includes(kind)) {
      box(c, x, ty, 1, 0.9, 0.03, '#4a5168', null);
      const turn = { '>': 0, v: Math.PI / 2, '<': Math.PI, '^': -Math.PI / 2 }[kind] as number;
      c.save();
      c.beginPath();
      c.rect(x - 0.5, ty - 0.45, 1, 0.9);
      c.clip();
      c.translate(x, ty);
      c.rotate(turn);
      const slip = this.calm ? 0 : ((this.now / 0.7) % 1) * 0.5;
      for (const a of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(a + slip - 0.12, -0.16); c.lineTo(a + slip + 0.06, 0); c.lineTo(a + slip - 0.12, 0.16); stroke(c, '#ffd23f', 0.06); }
      c.restore();
    }
    if (pot) {
      const [, inside, out, far] = pot;
      if (out && far >= 100) {
        food(out, 0, kind === 'O' ? -0.16 : -0.04, kind === 'V' ? 0.66 : 0.62);
      } else if (inside) inside.split(',').forEach((t, i, all) => food(t, (i - (all.length - 1) / 2) * 0.27, -0.12, 0.42));
    }
    if (on) food(on[1], 0, isPlate(on[1]) ? 0 : 0.02, isPlate(on[1]) ? 0.94 : 0.74);
    if (this.lit === cell) {
      box(c, x, ty, 0.97, 0.97, 0.1, 'rgba(255,255,255,.12)', null);
      c.beginPath();
      c.roundRect(x - 0.47, ty - 0.47, 0.94, 0.94, 0.12);
      stroke(c, '#ffffff', 0.07);
      this.lit = -1;
    }
  }
  private badge(x: number, y: number, text: string, colour: string) {
    blob(this.c, x, y, 0.17, 0.17, colour, 0, '#fff');
    this.words(text, x, y, 0.24, '#fff');
  }
  private words(text: string, x: number, y: number, size: number, colour: string, edge?: string) {
    const { c } = this;
    // Tiny font sizes are rounded by some browsers, so draw it big and shrink it.
    c.save();
    c.translate(x, y);
    c.scale(size / 40, size / 40);
    c.font = '800 40px "Trebuchet MS", system-ui, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    if (edge) {
      c.lineWidth = 9;
      c.lineJoin = 'round';
      c.strokeStyle = edge;
      c.strokeText(text, 0, 2);
    }
    c.fillStyle = colour;
    c.fillText(text, 0, 2);
    c.restore();
  }
  private drawPlant(x: number, y: number, look: Look, cell: number) {
    const { c } = this;
    if (cell % 3 === 1) return;
    for (let i = 0; i < 5; i++) blob(c, x + Math.cos(i * 1.26) * 0.18, y - 0.06 + Math.sin(i * 1.26) * 0.14, 0.15, 0.13, look.plant);
    blob(c, x, y - 0.08, 0.13, 0.11, cell % 2 ? '#ff7ab0' : '#ffd23f');
  }

  private drawOne(seat: 0 | 1, at: { x: number; y: number; d: number }) {
    const { c, run } = this;
    const v = run.view;
    if (!v) return;
    const [, , , hold, work, , boost] = v.s[seat];
    const walking = run.walking[seat];
    c.save();
    c.translate(at.x, at.y + 0.26);
    if (boost) {
      for (let i = 0; i < 6; i++) {
        const a = this.now * 5 + i * 1.05;
        blob(c, Math.cos(a) * 0.5, -0.4 + Math.sin(a) * 0.32, 0.06, 0.06, i % 2 ? '#ffe14a' : '#9be36a', 0, null);
      }
    }
    if (seat === run.seat) {
      c.beginPath();
      c.ellipse(0, 0, 0.42, 0.17, 0, 0, 7);
      stroke(c, 'rgba(255,255,255,.95)', 0.05);
    }
    const food = (dx: number, dy: number) => hold && put(c, hold, dx, dy, isPlate(hold) ? 0.74 : 0.6, this.size * this.sharp);
    if (at.d === 0) food(0, -0.62);
    drawChef(c, { seat, hat: this.hats[seat], d: at.d, step: walking ? run.steps[seat] : null, hold: !!hold, busy: work >= 0 && !walking, t: this.now + seat, happy: this.now < this.happy[seat] });
    if (at.d !== 0) food(at.d === 1 ? 0.24 : at.d === 3 ? -0.24 : 0, -0.4 + (walking ? Math.sin(run.steps[seat] * 12) * 0.02 : 0));
    if (this.names[seat] && seat !== run.seat) this.words(this.names[seat], 0, 0.2, 0.22, '#fff', CHEFS[seat].limb);
    c.restore();
  }

  /** Bars over anything being chopped, washed, cooked or about to burn. */
  private drawOver(pots: [number, string, string, number][], on: ([number, string] | [number, string, number])[], f: Floor) {
    const { c, run } = this;
    const bar = (cell: number, part: number, colour: string) => {
      const x = cellX(cell);
      const y = cellY(cell) - UP - 0.6;
      box(c, x, y, 0.8, 0.17, 0.08, '#2a2433', null);
      if (part > 0.03) box(c, x - 0.37 + 0.37 * part, y, 0.74 * part, 0.11, 0.05, colour, null);
    };
    for (const it of on) if (it[2] !== undefined) bar(it[0], it[2] / 100, '#7fd6ff');
    const v = run.view;
    if (v?.p[2] && f.find.K) bar(f.find.K[0], v.p[2] / 100, '#7fd6ff');
    for (const [cell, , out, far] of pots) {
      if (!out) continue;
      const x = cellX(cell);
      const y = cellY(cell) - UP;
      if (far < 100) bar(cell, far / 100, '#9be36a');
      const smoke = out === 'xx' ? '#4a403c' : far > 150 ? '#8d8580' : '#ffffff';
      if (!this.calm || out === 'xx') for (let i = 0; i < 3; i++) {
        const up = (this.now * 0.6 + i / 3) % 1;
        c.globalAlpha = (1 - up) * 0.55;
        blob(c, x + Math.sin(up * 5 + i * 2) * 0.12, y - 0.3 - up * 0.6, 0.08 + up * 0.08, 0.08 + up * 0.08, smoke, 0, null);
        c.globalAlpha = 1;
      }
      if (far >= 100 && out !== 'xx') {
        const warn = far > 145;
        const hop = Math.abs(Math.sin(this.now * (warn ? 9 : 4))) * 0.06;
        blob(c, x + 0.34, y - 0.42 - hop, 0.17, 0.17, warn ? '#e8260a' : '#3f9b45', 0, '#fff');
        if (warn) this.words('!', x + 0.34, y - 0.42 - hop, 0.28, '#fff');
        else { c.beginPath(); c.moveTo(x + 0.26, y - 0.42 - hop); c.lineTo(x + 0.32, y - 0.35 - hop); c.lineTo(x + 0.43, y - 0.5 - hop); stroke(c, '#fff', 0.055); }
      }
    }
  }

  private drawHint(h?: [number, string, string]) {
    if (!h || this.run.stopped) return;
    const { c } = this;
    const x = cellX(h[0]);
    const y = cellY(h[0]) - UP;
    const pulse = 0.5 + Math.sin(this.now * 5) * 0.5;
    c.beginPath();
    c.roundRect(x - 0.5, y - 0.5, 1, 1, 0.14);
    stroke(c, `rgba(255,225,74,${0.6 + pulse * 0.4})`, 0.09 + pulse * 0.04);
    const down = h[0] < COLS ? 1 : -1;
    const hop = pulse * 0.12;
    const tip = y + down * (0.56 + hop);
    shape(c, [[x, tip], [x + 0.24, tip + down * 0.27], [x + 0.09, tip + down * 0.27], [x + 0.09, tip + down * 0.52], [x - 0.09, tip + down * 0.52], [x - 0.09, tip + down * 0.27], [x - 0.24, tip + down * 0.27]], '#ffe14a', '#5a3a00');
  }

  private drawPops(secs: number) {
    const { c } = this;
    this.bits = this.bits.filter((b) => this.now - b.at < b.life);
    for (const b of this.bits) {
      b.vy += 7 * secs;
      b.x += b.vx * secs;
      b.y += b.vy * secs;
      blob(c, b.x, b.y, b.size, b.size, b.colour, 0, null);
    }
    this.pops = this.pops.filter((p) => this.now - p.at < 1.6);
    for (const p of this.pops) {
      const age = this.now - p.at;
      c.globalAlpha = Math.min(1, (1.6 - age) * 2.5);
      const wide = p.text.length * 0.09;
      this.words(p.text, Math.max(wide, Math.min(COLS - wide, p.x)), Math.max(0, p.y - Math.min(0.5, age)), (p.big ? 0.62 : 0.36) * (age < 0.12 ? 0.6 + age * 3.4 : 1), p.colour, '#2a2433');
      c.globalAlpha = 1;
    }
  }
}
