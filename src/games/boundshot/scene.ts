/**
 * The battlefield picture (docs/BOUNDSHOT-PLAN.md). The room sends where things stand; a volley it sends only once, as it leaves,
 * and this plays it out with the same rules (shared/boundshot/field.ts), so shots fly smoothly on any wifi. My own tank rolls and
 * aims here at once, and the room checks it.
 */
import { AIM_MS, FIELD_H, FIELD_W, PAINTS, PLACES, TANKS, TANK_FOOT } from '../../../shared/boundshot/config';
import { biggerAt, type BoundView } from '../../../shared/boundshot/duo';
import { groundY, path, rollTo, unpackGround, Volley, type Happening, type Two } from '../../../shared/boundshot/field';
import { cloud, drawGround, drawPlace, drawTank } from './draw';
import { sounds } from './sounds';

interface Bit { x: number; y: number; vx: number; vy: number; life: number; most: number; size: number; colour: string }
interface Words { x: number; y: number; text: string; colour: string; size: number; life: number }
interface Boom { x: number; y: number; r: number; life: number; heap: boolean }
interface Flight { v: Volley; ms: number; rest: number; key: string }

/** One swing of the power bar from empty to full, ms. */
const SWING_MS = 1500;
const ROLL_SPEED = 130;

export class Scene {
  /** The newest picture on show: what the buttons and bars go by. */
  shown: BoundView | null = null;
  seat: 0 | 1 = 0;
  /** Mine, moved at once here. */
  x = 0;
  angle = 50;
  roll: -1 | 0 | 1 = 0;
  turn: -1 | 0 | 1 = 0;
  slot: 0 | 1 | 2 = 0;
  /** The power bar while FIRE is held, and my last shot's power. */
  power: number | null = null;
  last: number | null = null;
  locked = false;
  /** The dotted line shows this many frames of the shot. */
  dots = 72;
  hp: Two<number> = [0, 0];
  private place = -1;
  private ground: number[] = [];
  private packed = '';
  private key = '';
  private flown = '';
  private flight: Flight | null = null;
  private waiting: BoundView | null = null;
  private at: Two<{ x: number; y: number; angle: number }> = [{ x: 0, y: 0, angle: 50 }, { x: 0, y: 0, angle: 130 }];
  private flash: Two<number> = [0, 0];
  private bits: Bit[] = [];
  private words: Words[] = [];
  private booms: Boom[] = [];
  private trails: { x: number; y: number; life: number; colour: string }[] = [];
  private shake = 0;
  private time = 0;
  private wait = 0;
  private swing = 0;
  private sentAt = 0;
  private sent = '';
  private back: HTMLCanvasElement = document.createElement('canvas');
  private dirt: HTMLCanvasElement = document.createElement('canvas');
  private stale = true;
  private size = { w: 0, h: 0, k: 1, left: 0, top: 0 };
  private calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private canvas: HTMLCanvasElement, private o: { send: (move: unknown) => void; changed: (v: BoundView) => void; ticked: () => void }) {}

  /** A new round, or a new match. */
  reset() {
    this.shown = this.waiting = null;
    this.flight = null;
    this.flown = this.key = this.packed = this.sent = '';
    this.place = -1;
    this.bits = [];
    this.words = [];
    this.booms = [];
    this.trails = [];
    this.last = null;
    this.slot = 0;
    this.letGo();
  }

  see(v: BoundView, seat: 0 | 1) {
    this.seat = seat;
    const key = `${v.k ?? 0}:${v.n}`;
    if (v.ph === 'fly') {
      if (this.flown === key) return;
      this.flown = key;
      if (this.waiting) this.show(this.waiting);
      this.waiting = null;
      this.show(v);
      this.letGo();
      const f = (v.f ?? [0, 0]).map((a) => (a ? { x: a[0], y: a[1], vx: a[2], vy: a[3], tank: a[4], slot: a[5] as 0 | 1 | 2 } : null)) as Two<{ x: number; y: number; vx: number; vy: number; tank: number; slot: 0 | 1 | 2 } | null>;
      const flight: Flight = {
        key, ms: 0, rest: 0,
        v: new Volley({ ground: this.ground, wind: v.w, gravity: PLACES[v.pl].gravity, x: [v.t[0][2], v.t[1][2]], hp: [v.t[0][3], v.t[1][3]], size: [v.t[0][7] / 10, v.t[1][7] / 10], fired: f, bigger: biggerAt(v.n) }),
      };
      // Back in the middle of a flight: catch up without a sound.
      for (let i = 0; i < v.s * 60 && !flight.v.done; i++) flight.v.step();
      if (v.s > 1) this.setGround(flight.v.ground, v.pl);
      this.flight = flight;
      return;
    }
    if (this.flight) this.waiting = v;
    else this.show(v);
  }

  /** Puts the room's picture on show. */
  private show(v: BoundView) {
    const was = this.shown;
    this.shown = v;
    if (v.g !== this.packed || v.pl !== this.place) {
      this.packed = v.g;
      this.setGround(unpackGround(v.g), v.pl);
    }
    this.hp = [v.t[0][3], v.t[1][3]];
    const key = `${v.k ?? 0}:${v.n}:${v.ph}`;
    const mine = v.t[this.seat];
    if (key !== this.key) {
      this.key = key;
      if (v.ph === 'aim' || !was) {
        this.x = mine[2];
        this.angle = mine[5];
        this.locked = mine[6] === 1;
        this.sent = '';
      }
      if (v.ph === 'aim' && was?.ph === 'ask' && v.c > was.c) sounds.power_up();
    }
    if (was && (v.k ?? 0) > (was.k ?? 0)) {
      this.at[1] = { x: v.t[1][2], y: 0, angle: v.t[1][5] };
      this.say(v.t[1][2], groundY(this.ground, v.t[1][2]) - 90, `Here comes ${v.r}!`, '#fff3a6', 30);
    }
    if (!was) this.at = v.t.map((t) => ({ x: t[2], y: groundY(this.ground, t[2]) - TANK_FOOT, angle: t[5] })) as Two<{ x: number; y: number; angle: number }>;
    if (was && v.ph === 'aim') for (const i of [0, 1] as const) if (v.t[i][3] > was.t[i][3] && was.ph === 'aim') {
      this.say(this.at[i].x, this.at[i].y - 50, `+${v.t[i][3] - was.t[i][3]}`, '#7dff9a', 26);
      sounds.patch();
    }
    this.o.changed(v);
  }

  private setGround(g: number[], place: number) {
    this.ground = [...g];
    if (place !== this.place) this.size.w = 0;
    this.place = place;
    this.stale = true;
  }

  // ---------------------------------------------------------------- my controls

  get aiming(): boolean {
    return this.shown?.ph === 'aim' && !this.flight;
  }
  private get free(): boolean {
    return this.aiming && !this.locked;
  }

  /** Points the barrel at a spot on the screen. */
  aimAt(px: number, py: number) {
    if (!this.free) return;
    const { k, left, top } = this.size;
    const r = this.canvas.getBoundingClientRect();
    const dx = (px - r.left) / k + left - this.x;
    const dy = groundY(this.ground, this.x) - TANK_FOOT - 8 - ((py - r.top) / k + top);
    if (dx * dx + dy * dy < 300) return;
    let a = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (a < -90) a += 360;
    this.angle = Math.round(Math.max(-20, Math.min(200, a)));
  }

  /** FIRE pressed: the bar starts to swing. */
  hold() {
    if (!this.free || this.power !== null) return;
    this.power = 0;
    this.swing = 0;
  }
  /** FIRE let go: my shot is ready. */
  fire() {
    const p = this.power;
    this.letGo();
    if (p === null || !this.free || p < 3) return;
    this.last = Math.round(p);
    this.locked = true;
    sounds.ready();
    this.sendShot();
  }
  letGo() {
    this.power = null;
    this.roll = 0;
    this.turn = 0;
  }
  /** Think again, while the other player is still aiming. */
  change() {
    if (!this.aiming || !this.locked) return;
    this.locked = false;
    this.o.send({ u: 1 });
  }
  private sendShot() {
    this.sentAt = this.time;
    this.o.send({ x: this.x, a: Math.round(this.angle), f: this.last, s: this.slot });
  }

  // ---------------------------------------------------------------- each frame

  private say(x: number, y: number, text: string, colour: string, size: number) {
    this.words.push({ x: Math.max(90, Math.min(FIELD_W - 90, x)), y: Math.max(90, y), text, colour, size, life: 1.7 });
  }
  private spray(x: number, y: number, n: number, colours: string[], speed: number) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.3 + Math.random());
      const life = 0.5 + Math.random() * 0.6;
      this.bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - speed * 0.7, life, most: life, size: 3 + Math.random() * 6, colour: colours[i % colours.length] });
    }
  }

  private happen(h: Happening) {
    const place = PLACES[this.place];
    if (h.what === 'fire') {
      sounds.fire();
      this.spray(h.x, h.y, 8, ['#fff', '#ffe066'], 110);
    } else if (h.what === 'skip') {
      sounds.skip();
      this.spray(h.x, h.y, 6, [place.grass, '#fff'], 120);
    } else if (h.what === 'clash') {
      sounds.clash();
      this.spray(h.x, h.y, 26, ['#fff', '#ffe066', '#7de8ff', '#ff9ad5'], 240);
      this.say(h.x, h.y - 20, 'SKY CLASH!', '#7de8ff', 40);
    } else {
      sounds.boom(h.r);
      this.booms.push({ x: h.x, y: h.y, r: h.r, life: 0, heap: h.heap });
      this.spray(h.x, h.y, 22, [place.dirt[0], place.dirt[1], place.grass], 200 + h.r * 1.5);
      if (!this.calm) this.shake = Math.min(14, this.shake + h.r / 9);
      const v = (this.flight as Flight).v;
      this.setGround(v.ground, this.place);
      for (const i of [0, 1] as const) {
        if (!h.hurt[i]) continue;
        this.flash[i] = 0.18;
        this.hp[i] = v.hp[i];
        this.say(v.x[i] + (Math.random() - 0.5) * 50, v.y(i) - 46, `-${h.hurt[i]}`, i === this.seat ? '#ffb3a6' : '#fff3a6', 24 + h.hurt[i] / 22);
        if (v.hp[i] <= 0) this.spray(v.x[i], v.y(i), 30, ['#888', '#bbb', '#ffe066'], 220);
      }
      if (h.hurt[0] || h.hurt[1]) sounds.hurt();
      if (h.direct) {
        sounds.bullseye();
        this.say(h.x, h.y - 88, 'BULLSEYE!', '#ffd23f', 38);
      }
      this.o.ticked();
    }
  }

  /** Runs on by `ms` and draws. */
  frame(ms: number) {
    const dt = Math.min(0.1, ms / 1000);
    this.time += dt;
    const f = this.flight;
    if (f) {
      f.ms += dt * 1000;
      while (f.ms >= 1000 / 60 && !f.v.done) {
        f.ms -= 1000 / 60;
        for (const h of f.v.step()) this.happen(h);
        if (f.v.frame % 2 === 0) for (const b of f.v.balls) if (!b.done && b.wait === 0) this.trails.push({ x: b.x, y: b.y, life: 0.7, colour: b.seat === this.seat ? '#fff3a6' : '#ffc2b8' });
      }
      if (f.v.done) f.rest += dt;
      const out = f.v.hp[0] <= 0 || f.v.hp[1] <= 0;
      if (f.v.done && this.waiting && f.rest > (out ? 1.8 : 0.7)) {
        const v = this.waiting;
        this.waiting = this.flight = null;
        this.show(v);
      }
    }
    if (this.free && this.shown) {
      if (this.roll) {
        const from = this.shown.t[this.seat][8];
        this.x = rollTo(this.ground, this.seat, from, this.x + this.roll * Math.max(1, ROLL_SPEED * dt), TANKS[this.shown.t[this.seat][0]].roll);
      }
      if (this.turn) this.angle = Math.max(-20, Math.min(200, this.angle + this.turn * 45 * dt));
      if (this.power !== null) {
        this.swing += (dt * 1000) / SWING_MS;
        const was = this.power;
        const s = this.swing % 2;
        this.power = Math.max(this.swing < 1 ? 0 : 3, Math.round((s < 1 ? s : 2 - s) * 100));
        if (Math.floor(was / 8) !== Math.floor(this.power / 8)) sounds.power(this.power);
      }
      // Tell the room where I am and point, a few times a second at most.
      const say = `${this.x},${Math.round(this.angle)}`;
      if (say !== this.sent && this.time - this.wait > 0.12) {
        this.sent = say;
        this.wait = this.time;
        this.o.send({ x: this.x, a: Math.round(this.angle) });
      }
    } else if (this.aiming && this.locked && this.shown?.t[this.seat][6] === 0 && this.time - this.sentAt > 1.5) this.sendShot(); // It got lost on the way.
    this.draw(dt);
  }

  private fit() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return false;
    if (this.size.w !== w || this.size.h !== h) {
      const k = Math.min(w / FIELD_W, h / 560);
      // The bottom of the field sits under the buttons; a tall screen gets more sky and more dirt.
      const spare = h / k - FIELD_H;
      const top = spare > 0 ? -spare * 0.55 : -spare;
      this.size = { w, h, k, left: (FIELD_W - w / k) / 2, top };
      for (const c of [this.canvas, this.back, this.dirt]) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      const b = this.back.getContext('2d') as CanvasRenderingContext2D;
      this.space(b, dpr);
      drawPlace(b, this.place, this.size.left - 20, this.size.left + w / k + 20, top - 20);
      this.stale = true;
    }
    return dpr;
  }
  private space(c: CanvasRenderingContext2D, dpr: number) {
    const { k, left, top } = this.size;
    c.setTransform(k * dpr, 0, 0, k * dpr, -left * k * dpr, -top * k * dpr);
  }

  private draw(dt: number) {
    const c = this.canvas.getContext('2d');
    if (!c || this.place < 0 || !this.shown) return;
    const dpr = this.fit();
    if (!dpr) return;
    const v = this.shown;
    const { w, h, k, left, top } = this.size;
    if (this.stale) {
      this.stale = false;
      const d = this.dirt.getContext('2d') as CanvasRenderingContext2D;
      d.setTransform(1, 0, 0, 1, 0, 0);
      d.clearRect(0, 0, this.dirt.width, this.dirt.height);
      this.space(d, dpr);
      drawGround(d, this.place, this.ground, left - 20, left + w / k + 20, top + h / k + 20);
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(this.back, 0, 0);
    this.shake = Math.max(0, this.shake - dt * 30);
    this.space(c, dpr);
    c.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    if (PLACES[this.place].id !== 'moon') {
      c.fillStyle = 'rgba(255,255,255,.8)';
      const wide = w / k + 300;
      for (let i = 0; i < 6; i++) cloud(c, left - 150 + ((((i * 290 + this.time * v.w * (3 + i)) % wide) + wide) % wide), Math.max(top + 90, 60) + (i % 3) * 46, 26 + (i % 3) * 9);
    }
    // Wind you can see.
    c.strokeStyle = 'rgba(255,255,255,.5)';
    c.lineWidth = 2.5;
    c.lineCap = 'round';
    for (let i = 0; i < Math.abs(v.w) * 2; i++) {
      const wide = w / k + 200;
      const x = left - 100 + ((((i * 173 + this.time * v.w * 45) % wide) + wide) % wide);
      const y = 130 + ((i * 67) % 250);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x - v.w * 6, y);
      c.stroke();
    }
    for (const t of this.trails) {
      t.life -= dt;
      c.globalAlpha = Math.max(0, t.life);
      c.fillStyle = t.colour;
      c.beginPath();
      c.arc(t.x, t.y, 2 + t.life * 3, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    this.trails = this.trails.filter((t) => t.life > 0);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(this.dirt, 0, 0);
    c.restore();
    this.drawTanks(c, dt);
    if (this.free) this.drawAim(c);
    const f = this.flight;
    if (f) for (const b of f.v.balls) {
      if (b.done || b.wait > 0 || b.age < 1) continue;
      const r = 6 + b.shot.blast / 16;
      const y = Math.max(b.y, top + 74 / k);
      if (y !== b.y) {
        // Above the screen: an arrow shows where it is.
        c.fillStyle = b.seat === this.seat ? '#fff3a6' : '#ff9d8a';
        c.beginPath();
        c.moveTo(b.x, y - 16);
        c.lineTo(b.x + 12, y + 6);
        c.lineTo(b.x - 12, y + 6);
        c.fill();
        continue;
      }
      c.beginPath();
      c.arc(b.x, b.y, r, 0, Math.PI * 2);
      c.fillStyle = b.seat === this.seat ? '#ffd23f' : '#ff7a5c';
      c.fill();
      c.lineWidth = 3;
      c.strokeStyle = '#26222e';
      c.stroke();
      c.beginPath();
      c.arc(b.x - r * 0.3, b.y - r * 0.35, r * 0.3, 0, Math.PI * 2);
      c.fillStyle = 'rgba(255,255,255,.85)';
      c.fill();
    }
    for (const b of this.booms) {
      b.life += dt * 1.9;
      const r = b.r * (0.5 + Math.min(1, b.life * 2) * 0.75);
      const g = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, r);
      const [one, two] = b.heap ? ['#ffe9c4', '#a9793f'] : ['#ffd23f', '#ff7a3c'];
      g.addColorStop(0, '#fff');
      g.addColorStop(0.4, one);
      g.addColorStop(0.8, two);
      g.addColorStop(1, 'rgba(255,120,60,0)');
      c.globalAlpha = Math.max(0, 1 - b.life);
      c.fillStyle = g;
      c.beginPath();
      c.arc(b.x, b.y, r, 0, Math.PI * 2);
      c.fill();
    }
    this.booms = this.booms.filter((b) => b.life < 1);
    for (const b of this.bits) {
      b.life -= dt;
      b.vy += 620 * dt * PLACES[this.place].gravity;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      c.globalAlpha = Math.max(0, b.life / b.most);
      c.fillStyle = b.colour;
      c.fillRect(b.x - b.size / 2, b.y - b.size / 2, b.size, b.size);
    }
    this.bits = this.bits.filter((b) => b.life > 0);
    c.textAlign = 'center';
    for (const t of this.words) {
      t.life -= dt;
      t.y -= dt * 34;
      c.globalAlpha = Math.max(0, Math.min(1, t.life * 1.6));
      this.text(c, t.text, t.x, t.y, t.size, t.colour);
    }
    c.globalAlpha = 1;
    this.words = this.words.filter((t) => t.life > 0);
  }

  /** Outlined words, never too small on a phone. */
  private text(c: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, colour: string) {
    const s = Math.max(size, 12 / this.size.k);
    c.font = `800 ${s}px system-ui, sans-serif`;
    c.lineJoin = 'round';
    c.lineWidth = s * 0.24;
    c.strokeStyle = 'rgba(30,24,40,.85)';
    c.strokeText(text, x, y);
    c.fillStyle = colour;
    c.fillText(text, x, y);
  }

  private drawTanks(c: CanvasRenderingContext2D, dt: number) {
    const v = this.shown as BoundView;
    const f = this.flight?.v;
    const ease = 1 - Math.exp(-dt * 14);
    for (const i of [0, 1] as const) {
      const at = this.at[i];
      const mine = i === this.seat && this.aiming;
      const [tank, paint, vx, , , va, ready, size] = v.t[i];
      // Two tanks just the same: the other one wears the next paint, so nobody mixes them up.
      const twin = i !== this.seat && tank === v.t[this.seat][0] && paint === v.t[this.seat][1];
      const coat = twin ? (paint + 3) % PAINTS.length : paint;
      const x = f ? f.x[i] : mine ? this.x : vx;
      const angle = mine ? this.angle : va;
      const was = at.x;
      at.x += (x - at.x) * (mine ? 1 : ease);
      at.y += (groundY(this.ground, at.x) - TANK_FOOT - at.y) * (Math.abs(at.y) < 1 ? 1 : Math.min(1, ease * 1.4));
      at.angle += (angle - at.angle) * (mine ? 1 : ease);
      const slope = Math.atan2(groundY(this.ground, at.x + 18) - groundY(this.ground, at.x - 18), 36);
      this.flash[i] = Math.max(0, this.flash[i] - dt);
      c.save();
      c.translate(at.x, at.y + TANK_FOOT);
      c.rotate(slope * 0.8);
      c.translate(0, -TANK_FOOT);
      drawTank(c, { tank, paint: coat, angle: at.angle + (slope * 0.8 * 180) / Math.PI, size: size / 10, out: this.hp[i] <= 0, flash: this.flash[i] > 0, time: this.time, rolling: Math.abs(at.x - was) > 0.3 });
      c.restore();
      const up = at.y - 40 * (size / 10);
      if (i === this.seat && this.aiming && v.n === 1 && !v.k) this.text(c, 'YOU', at.x, up - 30 + Math.sin(this.time * 5) * 4, 20, '#fff3a6');
      if ((i === this.seat ? this.locked : ready === 1) && this.aiming) this.text(c, 'READY!', at.x, up - 4, 20, '#9dffb0');
    }
  }

  /** The dotted line: where the shot will start to go. */
  private drawAim(c: CanvasRenderingContext2D) {
    const v = this.shown as BoundView;
    const p = this.power ?? this.last ?? 60;
    const dots = path(this.ground, this.x, Math.round(this.angle), Math.max(3, p), v.w, PLACES[v.pl].gravity, this.dots);
    c.fillStyle = this.power === null ? 'rgba(255,255,255,.75)' : '#ffd23f';
    c.strokeStyle = 'rgba(30,24,40,.55)';
    c.lineWidth = 1.5;
    for (let i = 3; i < dots.length; i += 4) {
      c.globalAlpha = 1 - (i / Math.max(this.dots, 1)) * 0.6;
      c.beginPath();
      c.arc(dots[i].x, dots[i].y, this.power === null ? 3.6 : 5, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  /** Seconds left to aim, 0 to 1, for the clock's ring. */
  get clock(): number {
    return this.shown?.ph === 'aim' ? Math.min(1, this.shown.s / (AIM_MS / 1000)) : 0;
  }
}
