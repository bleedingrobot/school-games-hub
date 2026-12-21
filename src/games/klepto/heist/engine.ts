/**
 * One mansion of KleptoKitty, played a frame at a time (60 frames a second), with the same rules as the original
 * (github.com/eoinmcg/kleptokitty, MIT, Eoin McGrath; it ran on LittleJS physics, these are the same numbers in plain code):
 *   - the cat slides half a tile a frame until a wall stops it; a new direction is taken only when it has stopped
 *     (one press made while sliding is kept for the stop);
 *   - loot is picked up on the way (10 each); the key stops the cat on the tile before it; the way out lets the cat
 *     through only with the key (without it the cat slides straight over, "LOCKED");
 *   - guard dogs patrol their row at a tenth of a tile a frame and turn at walls; each looks 8 tiles ahead (walls block the
 *     look) and, once it sees the cat, chases it diagonally; touching a dog is "Caught";
 *   - security cameras sweep a 6-tile laser round (0.01 turns of a radian a frame), cut short by walls: "Zapped";
 *   - floor spikes rise together (up while sin(time) > 0.5): "Spiked";
 *   - 30 seconds on the clock: "Time up".
 * New here (the maths moments, docs/KLEPTO-PLAN.md): `secondChance()` puts the cat back where its last slide started, the
 * dogs back on patrol and gives 2 seconds of safety; `addTime()` adds seconds to the clock.
 *
 * Rows are as in levels.ts: row 0 at the bottom, so "up" is row + 1. Nothing here touches the page.
 */
import { LEVEL_SECONDS } from '../../../../shared/klepto/config';

export const FPS = 60;
const CAT_SPEED = 0.5;
const CAT_SIZE = 0.5;
const DOG_SPEED = 0.1;
const DOG_SIZE = 0.9;
const DOG_SIGHT = 8;
const CAMERA_TURN = 0.01;
const CAMERA_REACH = 6;
const SAFE_FRAMES = 2 * FPS;

export type Dir = 'up' | 'down' | 'left' | 'right';
export type Death = 'caught' | 'zapped' | 'spiked' | 'time';
export const DEATH_WORDS: Record<Death, string> = { caught: 'Caught!', zapped: 'Zapped!', spiked: 'Spiked!', time: 'Time up!' };

const STEP: Record<Dir, [number, number]> = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] };

export interface Vec {
  x: number;
  y: number;
}

export interface Loot {
  x: number;
  y: number;
  /** Which painted treasure it is (0..3), and its tint in the drawn stand-in. */
  kind: number;
  taken: boolean;
}

export interface Dog {
  start: Vec;
  pos: Vec;
  /** Patrol direction: 1 right, -1 left. */
  dir: number;
  facing: number;
  chasing: boolean;
  /** Where its look ends (a wall or 8 tiles). */
  sight: Vec;
}

export interface Camera {
  pos: Vec;
  angle: number;
  /** The laser's end this frame. */
  end: Vec;
  hitWall: boolean;
}

export interface Spike {
  x: number;
  y: number;
}

export interface Results {
  /** Whole seconds taken (the clock shown counts down from 30 plus any extra time). */
  seconds: number;
  loot: number;
  levelLoot: number;
  moves: number;
}

export class Mansion {
  readonly width: number;
  readonly height: number;
  readonly walls: boolean[][];
  readonly loot: Loot[] = [];
  readonly dogs: Dog[] = [];
  readonly cameras: Camera[] = [];
  readonly spikes: Spike[] = [];
  readonly key: Vec;
  readonly exit: Vec;
  readonly start: Vec;

  /** The cat's tile, and how far (0..1) it has slid towards the next one. */
  cat: Vec;
  dir: Dir | null = null;
  progress = 0;
  facingLeft = false;
  /** The tile its last slide started from (a second chance puts it back here). */
  lastStop: Vec;
  hasKey = false;
  /** Frames since the key was taken (it flies off for 50). */
  keyFlight = 0;
  lockedOut = 0;
  moves = 0;
  taken = 0;
  /** Frames played, and the clock's length in frames. */
  frame = 0;
  limit = LEVEL_SECONDS * FPS;
  safeFrames = 0;
  dead: Death | null = null;
  out = false;
  /** One press kept from while the cat was sliding. */
  private queued: Dir | null = null;
  /** Sounds this frame, for the game to play. */
  sounds: string[] = [];

  constructor(rows: readonly string[]) {
    this.height = rows.length;
    this.width = rows[0].length;
    this.walls = rows.map((r) => [...r].map((c) => c === '1'));
    let key: Vec | null = null;
    let exit: Vec | null = null;
    let start: Vec | null = null;
    let lootCount = 0;
    rows.forEach((r, y) =>
      [...r].forEach((c, x) => {
        if (c === 'P') start = { x, y };
        else if (c === 'K') key = { x, y };
        else if (c === 'E') exit = { x, y };
        else if (c === 'L') this.loot.push({ x, y, kind: (x * 7 + y * 3 + lootCount++) % 4, taken: false });
        else if (c === 'D') this.dogs.push(newDog(x, y));
        else if (c === 'S') this.spikes.push({ x, y });
        else if (c === 'C') this.cameras.push({ pos: { x: x + 0.5, y: y + 0.5 }, angle: 0, end: { x: x + 0.5, y: y + 0.5 }, hitWall: false });
      }),
    );
    if (!start || !key || !exit) throw new Error('A mansion needs a cat, a key and a way out.');
    this.start = start;
    this.key = key;
    this.exit = exit;
    this.cat = { ...this.start };
    this.lastStop = { ...this.start };
  }

  get levelLoot(): number {
    return this.loot.length;
  }

  /** Seconds left on the clock (whole, as shown). */
  get secondsLeft(): number {
    return Math.max(0, Math.ceil((this.limit - this.frame) / FPS));
  }

  get playing(): boolean {
    return !this.dead && !this.out;
  }

  get moving(): boolean {
    return this.dir !== null;
  }

  /** The cat's middle, where it is drawn and what dogs and lasers touch. */
  catPos(): Vec {
    const [dx, dy] = this.dir ? STEP[this.dir] : [0, 0];
    return { x: this.cat.x + 0.5 + dx * this.progress, y: this.cat.y + 0.5 + dy * this.progress };
  }

  isWall(x: number, y: number): boolean {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return true;
    return this.walls[y][x];
  }

  results(): Results {
    return { seconds: Math.floor(this.frame / FPS), loot: this.taken, levelLoot: this.levelLoot, moves: this.moves };
  }

  /** A swipe, key or tap. Taken now if the cat is still, else kept for when it stops. */
  press(d: Dir): void {
    if (!this.playing) return;
    if (this.dir) this.queued = d;
    else this.go(d);
  }

  private go(d: Dir): void {
    const [dx, dy] = STEP[d];
    if (this.isWall(this.cat.x + dx, this.cat.y + dy)) return;
    // The key stops the cat on the tile before it, as the original's key does.
    if (!this.hasKey && this.cat.x + dx === this.key.x && this.cat.y + dy === this.key.y) {
      this.takeKey();
      return;
    }
    if (d !== this.dir) this.moves += 1;
    this.lastStop = { ...this.cat };
    this.dir = d;
    this.progress = 0;
    if (dx) this.facingLeft = dx < 0;
  }

  private takeKey(): void {
    this.hasKey = true;
    this.sounds.push('key');
  }

  /** One frame (1/60 s). */
  step(): void {
    this.sounds = [];
    if (!this.playing) return;
    this.frame += 1;
    if (this.safeFrames > 0) this.safeFrames -= 1;
    if (this.hasKey) this.keyFlight += 1;
    if (this.lockedOut > 0) this.lockedOut -= 1;
    this.moveCat();
    if (!this.playing) return;
    for (const dog of this.dogs) this.moveDog(dog);
    for (const cam of this.cameras) this.turnCamera(cam);
    this.checkDanger();
    if (this.playing && this.frame >= this.limit) this.die('time');
  }

  private moveCat(): void {
    if (!this.dir) {
      if (this.queued) {
        const q = this.queued;
        this.queued = null;
        this.go(q);
      }
      return;
    }
    this.progress += CAT_SPEED;
    if (this.progress < 1) return;
    const [dx, dy] = STEP[this.dir];
    this.cat = { x: this.cat.x + dx, y: this.cat.y + dy };
    this.progress = 0;
    if (this.frame % 6 === 0) this.sounds.push('step');
    this.enterTile();
    if (!this.playing) return;
    const nx = this.cat.x + dx;
    const ny = this.cat.y + dy;
    if (this.isWall(nx, ny)) return this.stop();
    if (!this.hasKey && nx === this.key.x && ny === this.key.y) {
      this.takeKey();
      this.stop();
    }
  }

  private stop(): void {
    this.dir = null;
    this.progress = 0;
    if (this.queued) {
      const q = this.queued;
      this.queued = null;
      this.go(q);
    }
  }

  private enterTile(): void {
    const { x, y } = this.cat;
    for (const l of this.loot) {
      if (!l.taken && l.x === x && l.y === y) {
        l.taken = true;
        this.taken += 1;
        this.sounds.push('pickup');
      }
    }
    if (x === this.exit.x && y === this.exit.y) {
      if (this.hasKey) {
        this.out = true;
        this.dir = null;
        this.sounds.push('open');
      } else {
        this.lockedOut = FPS;
      }
    }
  }

  private dogBlocked(x: number, y: number): boolean {
    const h = DOG_SIZE / 2;
    const left = Math.floor(x - h);
    const right = Math.floor(x + h - 1e-6);
    const bottom = Math.floor(y - h);
    const top = Math.floor(y + h - 1e-6);
    for (let ty = bottom; ty <= top; ty++) for (let tx = left; tx <= right; tx++) if (this.isWall(tx, ty)) return true;
    return false;
  }

  private moveDog(dog: Dog): void {
    if (dog.chasing) {
      const c = this.catPos();
      const vx = c.x >= dog.pos.x ? DOG_SPEED : -DOG_SPEED;
      const vy = c.y >= dog.pos.y ? DOG_SPEED : -DOG_SPEED;
      if (!this.dogBlocked(dog.pos.x + vx, dog.pos.y)) dog.pos.x += vx;
      if (!this.dogBlocked(dog.pos.x, dog.pos.y + vy)) dog.pos.y += vy;
      dog.facing = dog.pos.x >= c.x ? -1 : 1;
      return;
    }
    const nx = dog.pos.x + DOG_SPEED * dog.dir;
    if (this.dogBlocked(nx, dog.pos.y)) dog.dir *= -1;
    else dog.pos.x = nx;
    dog.facing = dog.dir;
    if (this.frame < 5) return;
    // The look: along its row, up to 8 tiles, stopped by a wall.
    let reach = DOG_SIGHT;
    for (let d = 0.25; d <= DOG_SIGHT; d += 0.25) {
      if (this.isWall(Math.floor(dog.pos.x + d * dog.facing), Math.floor(dog.pos.y))) {
        reach = d;
        break;
      }
    }
    dog.sight = { x: dog.pos.x + reach * dog.facing, y: dog.pos.y };
    if (this.safeFrames > 0) return;
    const c = this.catPos();
    const ahead = (c.x - dog.pos.x) * dog.facing;
    if (Math.abs(c.y - dog.pos.y) < CAT_SIZE / 2 && ahead > -CAT_SIZE / 2 && ahead < reach + CAT_SIZE / 2) {
      dog.chasing = true;
      this.sounds.push('spotted');
    }
  }

  private turnCamera(cam: Camera): void {
    cam.angle += CAMERA_TURN;
    const dx = Math.cos(cam.angle);
    const dy = Math.sin(cam.angle);
    let reach = CAMERA_REACH;
    cam.hitWall = false;
    for (let d = 0.05; d <= CAMERA_REACH; d += 0.05) {
      if (this.isWall(Math.floor(cam.pos.x + dx * d), Math.floor(cam.pos.y + dy * d))) {
        reach = Math.max(0, d - 0.2);
        cam.hitWall = true;
        break;
      }
    }
    cam.end = { x: cam.pos.x + dx * reach, y: cam.pos.y + dy * reach };
  }

  /** Are the spikes up this frame? (All together, as in the original.) */
  spikesUp(): boolean {
    return Math.sin(this.frame / FPS) > 0.5;
  }

  /** How high the spikes stand (-1..1), for drawing. */
  spikeWave(): number {
    return Math.sin(this.frame / FPS);
  }

  private checkDanger(): void {
    if (this.safeFrames > 0) return;
    const c = this.catPos();
    const touch = (CAT_SIZE + DOG_SIZE) / 2;
    for (const dog of this.dogs) {
      if (Math.abs(dog.pos.x - c.x) < touch && Math.abs(dog.pos.y - c.y) < touch) return this.die('caught');
    }
    for (const cam of this.cameras) {
      if (segmentHitsBox(cam.pos, cam.end, c, CAT_SIZE / 2)) return this.die('zapped');
    }
    if (this.spikesUp()) {
      for (const s of this.spikes) {
        if (Math.abs(s.x + 0.5 - c.x) < 0.6 && Math.abs(s.y + 0.5 - c.y) < 0.6) return this.die('spiked');
      }
    }
  }

  private die(why: Death): void {
    this.dead = why;
    this.dir = null;
    this.queued = null;
    this.sounds.push(why === 'time' ? 'siren' : 'hit');
    if (why === 'caught') this.sounds.push('siren');
  }

  /** A right "Nine lives" answer: back to the last stop, dogs back on patrol, two seconds safe. */
  secondChance(): void {
    if (!this.dead || this.dead === 'time') return;
    this.dead = null;
    this.cat = { ...this.lastStop };
    this.dir = null;
    this.progress = 0;
    for (const dog of this.dogs) Object.assign(dog, newDog(dog.start.x - 0.5, dog.start.y - 0.5));
    this.safeFrames = SAFE_FRAMES;
  }

  /** A right "Extra time" answer. */
  addTime(seconds: number): void {
    if (this.dead !== 'time') return;
    this.dead = null;
    this.limit = this.frame + seconds * FPS;
  }
}

function newDog(x: number, y: number): Dog {
  const pos = { x: x + 0.5, y: y + 0.5 };
  return { start: { ...pos }, pos: { ...pos }, dir: 1, facing: 1, chasing: false, sight: { ...pos } };
}

/** Does the line from a to b pass through the square of half-size h round c? */
export function segmentHitsBox(a: Vec, b: Vec, c: Vec, h: number): boolean {
  let t0 = 0;
  let t1 = 1;
  const d = { x: b.x - a.x, y: b.y - a.y };
  for (const [p, q] of [
    [-d.x, a.x - (c.x - h)],
    [d.x, c.x + h - a.x],
    [-d.y, a.y - (c.y - h)],
    [d.y, c.y + h - a.y],
  ] as const) {
    if (p === 0) {
      if (q < 0) return false;
      continue;
    }
    const r = q / p;
    if (p < 0) {
      if (r > t1) return false;
      if (r > t0) t0 = r;
    } else {
      if (r < t0) return false;
      if (r < t1) t1 = r;
    }
  }
  return true;
}

/** Every tile the cat can stop on and pass over from its start, with and without the key: used to check made-up mansions. */
export function canEscape(rows: readonly string[]): boolean {
  const m = new Mansion(rows);
  const seen = new Set<string>();
  const queue: { x: number; y: number; key: boolean }[] = [{ ...m.start, key: false }];
  while (queue.length) {
    const s = queue.shift() as { x: number; y: number; key: boolean };
    const id = `${s.x},${s.y},${s.key}`;
    if (seen.has(id)) continue;
    seen.add(id);
    for (const [dx, dy] of Object.values(STEP)) {
      let { x, y } = s;
      let key = s.key;
      for (;;) {
        const nx = x + dx;
        const ny = y + dy;
        if (m.isWall(nx, ny)) break;
        if (!key && nx === m.key.x && ny === m.key.y) {
          key = true;
          break;
        }
        x = nx;
        y = ny;
        if (key && x === m.exit.x && y === m.exit.y) return true;
      }
      if (x !== s.x || y !== s.y || key !== s.key) queue.push({ x, y, key });
    }
  }
  return false;
}

/** Tiles the cat can pass over (any slide, with or without the key): where made-up loot may go. */
export function passable(rows: readonly string[]): Set<string> {
  const m = new Mansion(rows);
  const seen = new Set<string>();
  const over = new Set<string>();
  const queue: { x: number; y: number; key: boolean }[] = [{ ...m.start, key: false }];
  while (queue.length) {
    const s = queue.shift() as { x: number; y: number; key: boolean };
    const id = `${s.x},${s.y},${s.key}`;
    if (seen.has(id)) continue;
    seen.add(id);
    for (const [dx, dy] of Object.values(STEP)) {
      let { x, y } = s;
      let key = s.key;
      for (;;) {
        const nx = x + dx;
        const ny = y + dy;
        if (m.isWall(nx, ny)) break;
        if (!key && nx === m.key.x && ny === m.key.y) {
          key = true;
          break;
        }
        x = nx;
        y = ny;
        over.add(`${x},${y}`);
      }
      if (x !== s.x || y !== s.y || key !== s.key) queue.push({ x, y, key });
    }
  }
  return over;
}

/**
 * Can one run take every piece of loot and still get out? (James, 21 Dec 2026: some mansions had loot in rooms the cat
 * could slide into but never leave, or past the way out, so "all the loot" could not be done.)
 * Every stop the cat can reach (tile, key or not) is a point and every slide a line carrying the loot it passes; points that
 * can all reach each other are one group (any loot inside a group can be taken, as often as wanted), groups lead one way to
 * other groups, and a slide into the way out with the key ends the run. Yes if some walk through the groups to the way out
 * passes every piece of loot.
 */
export function canTakeAllLoot(rows: readonly string[]): boolean {
  const m = new Mansion(rows);
  const lootAt = new Map(m.loot.map((l, i) => [`${l.x},${l.y}`, 1n << BigInt(i)] as const));
  const all = (1n << BigInt(m.loot.length)) - 1n;
  const ids = new Map<string, number>();
  const stops: { x: number; y: number; key: boolean }[] = [];
  const slides: { to: number; loot: bigint }[][] = [];
  const ways: bigint[][] = [];
  const stopId = (x: number, y: number, key: boolean): number => {
    const id = `${x},${y},${key}`;
    let n = ids.get(id);
    if (n === undefined) {
      n = stops.length;
      ids.set(id, n);
      stops.push({ x, y, key });
      slides.push([]);
      ways.push([]);
    }
    return n;
  };
  stopId(m.start.x, m.start.y, false);
  for (let i = 0; i < stops.length; i++) {
    const s = stops[i];
    for (const [dx, dy] of Object.values(STEP)) {
      let { x, y, key } = s;
      let loot = 0n;
      let out = false;
      for (;;) {
        const nx = x + dx;
        const ny = y + dy;
        if (m.isWall(nx, ny)) break;
        if (!key && nx === m.key.x && ny === m.key.y) {
          key = true;
          break;
        }
        x = nx;
        y = ny;
        loot |= lootAt.get(`${x},${y}`) ?? 0n;
        if (key && x === m.exit.x && y === m.exit.y) {
          out = true;
          break;
        }
      }
      if (out) ways[i].push(loot);
      else if (x !== s.x || y !== s.y || key !== s.key) slides[i].push({ to: stopId(x, y, key), loot });
    }
  }
  // Groups (Tarjan's strongly connected components).
  const order = new Array<number>(stops.length).fill(-1);
  const low = new Array<number>(stops.length).fill(0);
  const group = new Array<number>(stops.length).fill(-1);
  const onStack = new Array<boolean>(stops.length).fill(false);
  const stack: number[] = [];
  let count = 0;
  let groups = 0;
  const visit = (v: number): void => {
    order[v] = low[v] = count++;
    stack.push(v);
    onStack[v] = true;
    for (const { to } of slides[v]) {
      if (order[to] < 0) {
        visit(to);
        low[v] = Math.min(low[v], low[to]);
      } else if (onStack[to]) low[v] = Math.min(low[v], order[to]);
    }
    if (low[v] === order[v]) {
      let w: number;
      do {
        w = stack.pop() as number;
        onStack[w] = false;
        group[w] = groups;
      } while (w !== v);
      groups++;
    }
  };
  visit(0);
  const inside = new Array<bigint>(groups).fill(0n);
  const onward: { to: number; loot: bigint }[][] = Array.from({ length: groups }, () => []);
  const outs: bigint[][] = Array.from({ length: groups }, () => []);
  stops.forEach((_, v) => {
    for (const s of slides[v]) {
      if (group[s.to] === group[v]) inside[group[v]] |= s.loot;
      else onward[group[v]].push({ to: group[s.to], loot: s.loot });
    }
    outs[group[v]].push(...ways[v]);
  });
  const tried = new Set<string>();
  const walk = (g: number, had: bigint): boolean => {
    const loot = had | inside[g];
    const id = `${g},${loot}`;
    if (tried.has(id)) return false;
    tried.add(id);
    if (outs[g].some((l) => (loot | l) === all)) return true;
    return onward[g].some((s) => walk(s.to, loot | s.loot));
  };
  return walk(group[0], 0n);
}
