/**
 * Draws Maze Duel's maze on a canvas (docs/MAZEDUEL-PLAN.md "The picture"): walls with a front face so they stand up, the
 * things lying about, both explorers, ghosts, and the dark of Firefly Forest. Walls are drawn once and copied each frame.
 */
import { SIGHT, WORLDS, type World } from '../../../shared/mazeduel/config';
import { pickupKind, type MazeView } from '../../../shared/mazeduel/duo';
import { bestRoute, makeMaze, type Ground, type Maze } from '../../../shared/mazeduel/maze';
import type { Seat } from '../../../shared/duo/types';
import { drawCritter } from './critters';
import { between, type OwnRunner } from './predict';

interface Theme {
  floor: [string, string];
  top: string;
  light: string;
  front: string;
  foot: string;
  bits: string[];
  kind: 'leaf' | 'shell' | 'gem' | 'glow' | 'brick' | 'lamp';
}
export const THEMES: Record<string, Theme> = {
  garden: { floor: ['#f3dfa8', '#ecd596'], top: '#58b947', light: '#7fd566', front: '#2f7d36', foot: '#246229', bits: ['#ff7fa8', '#ffffff', '#ffd447'], kind: 'leaf' },
  beach: { floor: ['#8fdcf0', '#80d2ea'], top: '#f6d58d', light: '#ffe9b8', front: '#d09a4d', foot: '#a87432', bits: ['#ff9d8a', '#ffffff', '#ffc9de'], kind: 'shell' },
  ice: { floor: ['#dff3ff', '#d0eafc'], top: '#7eb6f2', light: '#b9dcff', front: '#4a78c9', foot: '#345aa6', bits: ['#d7c4ff', '#ffffff', '#9df0ff'], kind: 'gem' },
  night: { floor: ['#5d7f86', '#547680'], top: '#2c6157', light: '#3f8270', front: '#173d3c', foot: '#0f2c2d', bits: ['#ffe97a', '#c8ff8a', '#ffd35c'], kind: 'glow' },
  manor: { floor: ['#d9b98f', '#cfae82'], top: '#8d6bc2', light: '#ab8bdc', front: '#573a8c', foot: '#3f2869', bits: ['#ffb347', '#c6a8f5', '#ff8fb8'], kind: 'brick' },
  space: { floor: ['#3b4470', '#353d66'], top: '#aab8dc', light: '#dbe5ff', front: '#6675a8', foot: '#4a5786', bits: ['#5ff0d8', '#ff7ab8', '#ffe066'], kind: 'lamp' },
};
export const MINE = '#1f8fff';
export const THEIRS = '#ff7a1a';
const EMOJI = '"Apple Color Emoji", "Noto Color Emoji", "Segoe UI Emoji", sans-serif';

export interface Scene {
  view: MazeView;
  /** When the view came (performance.now()). */
  at: number;
  me: Seat;
  looks: [string, string];
  own: OwnRunner;
}

interface Pop {
  x: number;
  y: number;
  born: number;
  words: string;
  colour: string;
}

export const groundOf = (v: MazeView): Ground => {
  const maze = makeMaze(v.seed, WORLDS[v.world]);
  return { maze, dug: v.dug, shut: maze.doors.flatMap((d, i) => (v.doors[i] === 1 ? [d.at] : [])) };
};

export class Board {
  private c: CanvasRenderingContext2D;
  private base = document.createElement('canvas');
  private walls = document.createElement('canvas');
  private dark = document.createElement('canvas');
  private baseKey = '';
  private tile = 20;
  /** Room above the first row for the walls' height. */
  private lift = 8;
  private seen: Float32Array = new Float32Array(0);
  private spots: [number, number][] = [[0, 0], [0, 0]];
  private ghostSpots: [number, number][] = [];
  private pops: Pop[] = [];
  private bits: { x: number; y: number; vx: number; vy: number; born: number; colour: string }[] = [];
  private seedNow = -1;
  private hint: number[] = [];

  constructor(private canvas: HTMLCanvasElement, private calm: boolean) {
    this.c = canvas.getContext('2d') as CanvasRenderingContext2D;
  }

  pop(tile: number, size: number, words: string, colour: string) {
    this.pops.push({ x: tile % size, y: Math.floor(tile / size), born: performance.now(), words, colour });
    if (this.calm) return;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      this.bits.push({ x: (tile % size) + 0.5, y: Math.floor(tile / size) + 0.4, vx: Math.cos(a) * 2.4, vy: Math.sin(a) * 2.4 - 1, born: performance.now(), colour });
    }
  }

  private fit(maze: Maze, world: World, dug: readonly number[]) {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const wide = Math.round(this.canvas.clientWidth * ratio);
    const tall = Math.round(this.canvas.clientHeight * ratio);
    if (this.canvas.width !== wide || this.canvas.height !== tall) [this.canvas.width, this.canvas.height] = [wide, tall];
    const tile = Math.max(4, Math.floor(Math.min(wide / maze.size, tall / (maze.size + 0.4))));
    const key = `${tile}:${world.id}:${this.seedNow}:${dug.length}`;
    if (key === this.baseKey) return;
    this.baseKey = key;
    this.tile = tile;
    this.lift = Math.round(tile * 0.4);
    this.paintWalls(maze, THEMES[world.id], dug);
  }

  private paintWalls(maze: Maze, th: Theme, dug: readonly number[]) {
    const { tile: T, lift: h } = this;
    const { size } = maze;
    for (const k of [this.base, this.walls]) [k.width, k.height] = [size * T, size * T + h];
    const f = this.base.getContext('2d') as CanvasRenderingContext2D;
    const w = this.walls.getContext('2d') as CanvasRenderingContext2D;
    const isWall = (x: number, y: number) => x >= 0 && y >= 0 && x < size && y < size && maze.cells[y * size + x] !== 1 && !dug.includes(y * size + x);
    const chance = (x: number, y: number, n: number) => ((Math.imul(x * 73 + 11, y * 151 + 7 + n * 31) >>> 3) % 100) / 100;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const top = y * T + h;
        f.fillStyle = th.floor[(x + y) % 2];
        f.fillRect(x * T, top, T, T);
        if (dug.includes(y * size + x)) {
          f.fillStyle = th.foot;
          for (let i = 0; i < 6; i++) {
            f.beginPath();
            f.arc((x + chance(x, y, i)) * T, top + chance(x, y, i + 9) * T, T * 0.09, 0, 7);
            f.fill();
          }
        }
        if (!isWall(x, y) && isWall(x, y - 1)) {
          f.fillStyle = 'rgb(20 20 50 / 16%)';
          f.fillRect(x * T, top, T, T * 0.22);
        }
        if (!isWall(x, y)) continue;
        // The top, lifted, and the front where nothing stands before it.
        w.fillStyle = th.top;
        w.fillRect(x * T, top - h, T, T);
        w.fillStyle = th.light;
        if (!isWall(x, y - 1)) w.fillRect(x * T, top - h, T, Math.max(1, T * 0.12));
        if (!isWall(x - 1, y)) w.fillRect(x * T, top - h, Math.max(1, T * 0.1), T);
        if (!isWall(x, y + 1)) {
          w.fillStyle = th.front;
          w.fillRect(x * T, top + T - h, T, h);
          w.fillStyle = th.foot;
          w.fillRect(x * T, top + T - Math.max(1, h * 0.25), T, Math.max(1, h * 0.25));
          if (th.kind === 'brick' || th.kind === 'lamp') {
            w.fillStyle = th.kind === 'lamp' ? th.bits[(x + y) % 3] : th.foot;
            w.fillRect((x + (y % 2 ? 0.2 : 0.55)) * T, top + T - h * 0.75, T * (th.kind === 'lamp' ? 0.22 : 0.06), h * (th.kind === 'lamp' ? 0.22 : 0.5));
          }
        }
        this.decorate(w, th, x, top - h, chance(x, y, 1), chance(x, y, 2), chance(x, y, 3));
      }
    }
  }

  private decorate(w: CanvasRenderingContext2D, th: Theme, x: number, top: number, a: number, b: number, c: number) {
    const T = this.tile;
    const px = (x + 0.25 + a * 0.5) * T;
    const py = top + (0.3 + b * 0.4) * T;
    const spot = (dx: number, dy: number, r: number, fill: string) => {
      w.fillStyle = fill;
      w.beginPath();
      w.arc(px + dx * T, py + dy * T, r * T, 0, 7);
      w.fill();
    };
    if (th.kind === 'leaf' || th.kind === 'glow') {
      spot(0.12, 0.08, 0.16, th.light);
      spot(-0.14, -0.02, 0.12, th.light);
      spot(0.02, 0.2, 0.1, th.front);
    }
    if (c > 0.3) return;
    const colour = th.bits[Math.floor(c * 10) % 3];
    if (th.kind === 'leaf') {
      for (let i = 0; i < 5; i++) spot(Math.cos(i * 1.257) * 0.11, Math.sin(i * 1.257) * 0.11, 0.08, colour);
      spot(0, 0, 0.06, '#ffb52e');
    } else if (th.kind === 'gem' || th.kind === 'shell') {
      w.fillStyle = colour;
      w.beginPath();
      w.moveTo(px, py - 0.22 * T);
      w.lineTo(px + 0.15 * T, py);
      w.lineTo(px, py + 0.18 * T);
      w.lineTo(px - 0.15 * T, py);
      w.fill();
    } else if (th.kind === 'glow') spot(0, 0, 0.09, colour);
    else {
      w.strokeStyle = th.light;
      w.lineWidth = Math.max(1, T * 0.05);
      w.strokeRect(px - 0.2 * T, py - 0.14 * T, 0.4 * T, 0.28 * T);
    }
  }

  draw(s: Scene, now: number, dt: number) {
    const { view: v, me } = s;
    const world = WORLDS[v.world];
    const maze = makeMaze(v.seed, world);
    const { size } = maze;
    const fresh = this.seedNow !== v.seed;
    if (fresh) {
      this.seedNow = v.seed;
      this.seen = new Float32Array(size * size);
      this.pops = [];
      this.bits = [];
      this.hint = [];
    }
    this.fit(maze, world, v.dug);
    const { c, tile: T, lift: h } = this;
    const t = this.calm ? 0 : now / 1000;
    const left = Math.round((this.canvas.width - size * T) / 2);
    const top = Math.round((this.canvas.height - size * T - h) / 2);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    c.setTransform(1, 0, 0, 1, left, top);
    c.drawImage(this.base, 0, 0);

    // Where everyone is: mine from the page's own run, the others eased towards the room's newest picture.
    const since = (now - s.at) / 1000;
    const ease = (spot: [number, number], to: [number, number], speed: number): [number, number] => {
      const far = Math.abs(spot[0] - to[0]) + Math.abs(spot[1] - to[1]);
      if (far > 3 || fresh) return to;
      const k = 1 - Math.exp(-dt * speed);
      return [spot[0] + (to[0] - spot[0]) * k, spot[1] + (to[1] - spot[1]) * k];
    };
    for (const seat of [0, 1] as const) {
      const r = v.r[seat];
      const to = seat === me ? s.own.place(size) : between(r.a, r.t, Math.min(1, r.p + (v.ph === 'run' ? r.v * Math.min(since, 0.3) : 0)), size);
      this.spots[seat] = ease(this.spots[seat], to, seat === me ? 30 : 14);
    }
    this.ghostSpots = v.ghosts.map((g, i) => ease(this.ghostSpots[i] ?? [-9, -9], between(g[0], g[1], g[2], size), 10));
    const mine = this.spots[me];
    const owl = (v.r[me].e & 8) > 0;
    const lit = this.light(world, maze, mine, owl, dt, v.ph);
    const shown = (x: number, y: number) => !world.dark || lit[Math.round(y) * size + Math.round(x)] > 0.75;

    const mid = (i: number): [number, number] => [((i % size) + 0.5) * T, (Math.floor(i / size) + 0.5) * T + h];
    const emoji = (e: string, i: number, scale: number, up = 0) => {
      const [x, y] = mid(i);
      c.font = `${Math.round(T * scale)}px ${EMOJI}`;
      c.fillText(e, x, y - up * T);
    };
    c.textAlign = 'center';
    c.textBaseline = 'middle';

    this.gate(maze, v.r[me].k === 7 && v.ph === 'run', t);
    for (const [i, w] of maze.warps.entries()) this.swirl(mid(w), t, i);
    maze.starts.forEach((i, seat) => {
      const [x, y] = mid(i);
      c.strokeStyle = seat === me ? MINE : THEIRS;
      c.globalAlpha = 0.6;
      c.lineWidth = T * 0.08;
      c.strokeRect(x - T * 0.38, y - T * 0.38, T * 0.76, T * 0.76);
      c.globalAlpha = 1;
    });
    for (const [at, by] of v.jams) {
      const [x, y] = mid(at);
      c.fillStyle = '#c2184b';
      c.beginPath();
      c.ellipse(x, y + T * 0.12, T * 0.42, T * 0.3, 0, 0, 7);
      c.fill();
      c.strokeStyle = by === me ? MINE : THEIRS;
      c.lineWidth = Math.max(1, T * 0.06);
      c.stroke();
      emoji('🍓', at, 0.42, 0.06);
    }
    c.drawImage(this.walls, 0, 0);
    // Everything to find is drawn over the walls, so a lifted hedge in front never hides half a key.
    maze.doors.forEach((d, i) => this.door(mid(d.at), mid(d.lever), v.doors[i], T));
    maze.pickups.forEach((at, i) => {
      if (v.taken.includes(i)) return;
      const [x, y] = mid(at);
      c.fillStyle = 'rgb(255 255 255 / 78%)';
      c.beginPath();
      c.arc(x, y, T * 0.42, 0, 7);
      c.fill();
      emoji(ICON[pickupKind(v.seed, world, i)], at, 0.56, Math.sin(t * 3 + i) * 0.04);
    });
    if (!v.gems[me]) emoji('💎', maze.gems[me], 0.72, 0.05 + Math.sin(t * 4) * 0.05);
    for (const seat of [me === 0 ? 1 : 0, me] as Seat[]) {
      maze.keys[seat].forEach((at, i) => {
        if (v.r[seat].k & (1 << i)) return;
        this.key(mid(at), seat === me, t + i);
      });
    }
    this.route(s, maze, dt, mid);

    // Explorers are never tucked behind a wall: seeing them matters more than depth.
    const people = ([0, 1] as const).map((seat) => ({ seat, x: this.spots[seat][0], y: this.spots[seat][1], ghost: false }));
    const all = [...people, ...this.ghostSpots.map(([x, y]) => ({ seat: 0 as Seat, x, y, ghost: true }))].sort((a, b) => a.y - b.y || (a.seat === me ? 1 : -1));
    const together = Math.hypot(people[0].x - people[1].x, people[0].y - people[1].y) < 0.5;
    for (const p of all) {
      if ((p.ghost || p.seat !== me) && !shown(p.x, p.y)) continue;
      const x = (p.x + 0.5 + (together && !p.ghost ? (p.seat === me ? -0.16 : 0.16) : 0)) * T;
      const y = (p.y + 0.38) * T + h;
      if (p.ghost) this.spook(x, y, t);
      else {
        const r = v.r[p.seat];
        const own = p.seat === me;
        const moving = v.ph === 'run' && (own ? s.own.r.to !== -1 : r.t !== -1) && r.v > 0;
        if (r.e & 1 && moving && !this.calm) {
          c.fillStyle = 'rgb(255 214 64 / 45%)';
          for (let i = 1; i < 4; i++) {
            const d = own ? s.own.r.dir : r.d;
            c.beginPath();
            c.arc(x - (d === 1 ? 1 : d === 3 ? -1 : 0) * i * T * 0.26, y - (d === 2 ? 1 : d === 0 ? -1 : 0) * i * T * 0.26, T * (0.34 - i * 0.07), 0, 7);
            c.fill();
          }
        }
        drawCritter(c, s.looks[p.seat], x, y, T * 0.5, { dir: moving ? (own ? s.own.r.dir : r.d) : -1, moving, t: t + p.seat, dizzy: (r.e & 16) > 0, ring: own ? MINE : THEIRS });
        if (r.e & 4) {
          c.strokeStyle = 'rgb(120 220 255 / 90%)';
          c.fillStyle = 'rgb(160 230 255 / 25%)';
          c.lineWidth = Math.max(1.5, T * 0.07);
          c.beginPath();
          c.arc(x, y, T * (0.74 + Math.sin(t * 5) * 0.03), 0, 7);
          c.fill();
          c.stroke();
        }
      }
    }
    if (world.dark) this.night(lit, size);
    this.fly(now, dt, T, h);
    if (v.ph === 'look') this.point(v.r, me, maze, t, mid);
  }

  private light(world: World, maze: Maze, [mx, my]: [number, number], owl: boolean, dt: number, ph: MazeView['ph']): Float32Array {
    if (!world.dark) return this.seen;
    const { size } = maze;
    const gate = maze.exit;
    for (let i = 0; i < this.seen.length; i++) {
      const x = i % size;
      const y = Math.floor(i / size);
      const d = Math.hypot(x - mx, y - my);
      const near = Math.max(0, Math.min(1, (SIGHT + 0.8 - d) / 1.4));
      const g = Math.hypot(x - (gate % size), y - Math.floor(gate / size)) < 1.6 ? 0.8 : 0;
      const want = owl || ph === 'done' || ph === 'end' ? 1 : Math.max(near, g, this.seen[i] > 0.3 ? 0.4 : 0);
      this.seen[i] += (want - this.seen[i]) * Math.min(1, dt * (want > this.seen[i] ? 9 : 2.5));
    }
    return this.seen;
  }

  private night(lit: Float32Array, size: number) {
    const d = this.dark;
    if (d.width !== size) [d.width, d.height] = [size, size];
    const k = d.getContext('2d') as CanvasRenderingContext2D;
    const image = k.createImageData(size, size);
    for (let i = 0; i < lit.length; i++) {
      image.data[i * 4] = 6;
      image.data[i * 4 + 1] = 14;
      image.data[i * 4 + 2] = 34;
      image.data[i * 4 + 3] = Math.round(246 * (1 - Math.min(1, lit[i])));
    }
    k.putImageData(image, 0, 0);
    this.c.imageSmoothingEnabled = true;
    this.c.drawImage(d, 0, 0, size * this.tile, size * this.tile + this.lift);
  }

  private gate(maze: Maze, open: boolean, t: number) {
    const { c, tile: T, lift: h } = this;
    const x = ((maze.exit % maze.size) + 0.5) * T;
    const y = (Math.floor(maze.exit / maze.size) + 0.5) * T + h;
    if (open) {
      const g = c.createRadialGradient(x, y, 0, x, y, T * (1.5 + Math.sin(t * 5) * 0.2));
      g.addColorStop(0, 'rgb(255 240 130 / 95%)');
      g.addColorStop(1, 'rgb(255 240 130 / 0%)');
      c.fillStyle = g;
      c.fillRect(x - 2 * T, y - 2 * T, 4 * T, 4 * T);
    }
    c.fillStyle = open ? '#fff6c2' : '#4b3a78';
    c.strokeStyle = '#ffc629';
    c.lineWidth = Math.max(2, T * 0.13);
    c.beginPath();
    c.moveTo(x - T * 0.38, y + T * 0.42);
    c.lineTo(x - T * 0.38, y - T * 0.05);
    c.arc(x, y - T * 0.05, T * 0.38, Math.PI, 0);
    c.lineTo(x + T * 0.38, y + T * 0.42);
    c.closePath();
    c.fill();
    c.stroke();
    if (!open) {
      c.font = `${Math.round(T * 0.44)}px ${EMOJI}`;
      c.fillText('🔒', x, y + T * 0.04);
    }
  }

  private swirl([x, y]: [number, number], t: number, i: number) {
    const { c, tile: T } = this;
    c.fillStyle = '#6a3df0';
    c.beginPath();
    c.arc(x, y, T * 0.46, 0, 7);
    c.fill();
    c.strokeStyle = '#d9c8ff';
    c.lineWidth = Math.max(1.5, T * 0.09);
    c.beginPath();
    for (let a = 0; a < 11; a += 0.4) c.lineTo(x + Math.cos(a + t * 4 + i) * a * T * 0.036, y + Math.sin(a + t * 4 + i) * a * T * 0.036);
    c.stroke();
  }

  private door([x, y]: [number, number], [lx, ly]: [number, number], state: number, T: number) {
    const { c } = this;
    const colour = state === 1 ? '#e5344b' : state === 2 ? '#8d93a8' : '#2fae63';
    c.fillStyle = colour;
    if (state === 1) {
      c.beginPath();
      c.roundRect(x - T * 0.46, y - T * 0.62, T * 0.92, T * 1.08, T * 0.12);
      c.fill();
      c.fillStyle = '#ffd6dc';
      for (const dx of [-0.24, 0, 0.24]) c.fillRect(x + (dx - 0.04) * T, y - T * 0.5, T * 0.08, T * 0.84);
    } else for (const dx of [-0.42, 0.28]) c.fillRect(x + dx * T, y - T * 0.42, T * 0.14, T * 0.84);
    // Its lever, joined to it by a dotted line.
    c.strokeStyle = colour;
    c.lineWidth = Math.max(1, T * 0.05);
    c.setLineDash([T * 0.12, T * 0.16]);
    c.beginPath();
    c.moveTo(lx, ly);
    c.lineTo(x, y);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = '#3b3f55';
    c.beginPath();
    c.ellipse(lx, ly + T * 0.22, T * 0.32, T * 0.17, 0, 0, 7);
    c.fill();
    c.strokeStyle = '#e9ecf5';
    c.lineWidth = Math.max(1.5, T * 0.1);
    c.beginPath();
    c.moveTo(lx, ly + T * 0.2);
    c.lineTo(lx + (state === 0 ? -0.2 : 0.2) * T, ly - T * 0.24);
    c.stroke();
    c.fillStyle = colour;
    c.beginPath();
    c.arc(lx + (state === 0 ? -0.2 : 0.2) * T, ly - T * 0.26, T * 0.15, 0, 7);
    c.fill();
  }

  private key([x, y]: [number, number], mine: boolean, t: number) {
    const { c, tile: T } = this;
    const k = mine ? 1 : 0.7;
    const up = mine ? Math.sin(t * 3.2) * 0.07 * T : 0;
    c.save();
    c.translate(x, y - up);
    c.globalAlpha = mine ? 1 : 0.55;
    if (mine) {
      c.fillStyle = 'rgb(31 143 255 / 26%)';
      c.beginPath();
      c.arc(0, 0, T * (0.62 + Math.sin(t * 3.2) * 0.05), 0, 7);
      c.fill();
    }
    c.rotate(-0.6);
    for (const [colour, wide] of [['#ffffff', 0.27], [mine ? '#0b63d6' : '#d95a00', 0.17], [mine ? '#38a4ff' : '#ff9a4a', 0.07]] as const) {
      c.strokeStyle = colour;
      c.lineWidth = T * wide * k;
      c.lineCap = 'round';
      c.beginPath();
      c.arc(-0.2 * T * k, 0, 0.17 * T * k, 0, 7);
      c.moveTo(-0.02 * T * k, 0);
      c.lineTo(0.42 * T * k, 0);
      c.moveTo(0.4 * T * k, 0);
      c.lineTo(0.4 * T * k, 0.17 * T * k);
      c.moveTo(0.24 * T * k, 0);
      c.lineTo(0.24 * T * k, 0.14 * T * k);
      c.stroke();
    }
    c.restore();
  }

  /** Little dots along a good way, for a pupil who has stood still a while (only in Maze Road's first mazes). */
  helpAfter = 0;
  private stood = 0;
  private route(s: Scene, maze: Maze, dt: number, mid: (i: number) => [number, number]) {
    const { view: v, me } = s;
    if (!this.helpAfter || v.ph !== 'run') return;
    this.stood = s.own.r.to === -1 ? this.stood + dt : 0;
    if (this.stood < this.helpAfter) {
      this.hint = [];
      return;
    }
    if (!this.hint.length) {
      const g = groundOf(v);
      let at = s.own.r.at;
      const left = maze.keys[me].filter((_, i) => !(v.r[me].k & (1 << i)));
      for (let i = 0; i < 9; i++) {
        const { first } = bestRoute(g, at, left);
        if (first === -1 || left.includes(at)) break;
        at += [-maze.size, 1, maze.size, -1][first];
        this.hint.push(at);
      }
    }
    this.c.fillStyle = MINE;
    for (const i of this.hint) {
      const [x, y] = mid(i);
      this.c.beginPath();
      this.c.arc(x, y, this.tile * 0.14, 0, 7);
      this.c.fill();
    }
  }

  private spook(x: number, y: number, t: number) {
    drawCritter(this.c, 'ghost', x, y + Math.sin(t * 3) * this.tile * 0.08, this.tile * 0.5, { dir: Math.floor(t) % 2 ? 1 : 3, moving: false, t });
  }

  /** Before the run: which one is me. */
  private point(r: MazeView['r'], me: Seat, maze: Maze, t: number, mid: (i: number) => [number, number]) {
    const { c, tile: T } = this;
    const [x, y] = mid(r[me].a);
    const up = Math.floor(r[me].a / maze.size) > 2;
    const words = 'You!';
    c.font = `800 ${Math.round(Math.max(T * 0.8, 15 * (window.devicePixelRatio || 1)))}px system-ui, sans-serif`;
    const half = c.measureText(words).width / 2 + T * 0.3;
    const cx = Math.max(half, Math.min(maze.size * T - half, x));
    const cy = y + (up ? -1 : 1) * T * (1.7 + Math.abs(Math.sin(t * 4)) * 0.2);
    c.fillStyle = MINE;
    c.beginPath();
    c.roundRect(cx - half, cy - T * 0.62, half * 2, T * 1.24, T * 0.4);
    c.fill();
    c.fillStyle = '#ffffff';
    c.fillText(words, cx, cy);
  }

  private fly(now: number, dt: number, T: number, h: number) {
    const { c } = this;
    this.bits = this.bits.filter((b) => now - b.born < 700);
    for (const b of this.bits) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += 6 * dt;
      c.globalAlpha = 1 - (now - b.born) / 700;
      c.fillStyle = b.colour;
      c.fillRect(b.x * T, b.y * T + h, T * 0.16, T * 0.16);
    }
    this.pops = this.pops.filter((p) => now - p.born < 1300);
    const size = Math.round(Math.max(T * 0.72, 13 * (window.devicePixelRatio || 1)));
    c.font = `800 ${size}px system-ui, sans-serif`;
    c.lineJoin = 'round';
    for (const p of this.pops) {
      const k = (now - p.born) / 1300;
      c.globalAlpha = Math.min(1, (1 - k) * 2);
      const half = c.measureText(p.words).width / 2 + 4;
      const x = Math.max(half, Math.min(this.base.width - half, (p.x + 0.5) * T));
      const y = Math.max(size, (p.y - 0.4 - k * 0.9) * T + h);
      c.strokeStyle = '#ffffff';
      c.lineWidth = size * 0.28;
      c.strokeText(p.words, x, y);
      c.fillStyle = p.colour;
      c.fillText(p.words, x, y);
    }
    c.globalAlpha = 1;
  }
}

const ICON = { zoom: '⚡', shield: '🫧', jam: '🍓', dig: '⛏️', owl: '🦉' } as const;
