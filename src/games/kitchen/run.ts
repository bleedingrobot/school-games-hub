/**
 * The pupil's own chef on this device: it walks at once when they tap or press a key, and tells the room where it is and which bench
 * it used (docs/game-guide/12-two-player-live.md "The device owns its own body"). Everything it picks up is the room's to say.
 */
import { speedOf, type KitchenView } from '../../../shared/kitchen/duo';
import { cellAt, cellX, cellY, floorOf, follow, inFront, isBench, slide, tideIn, wayTo, type Floor } from '../../../shared/kitchen/floor';

export interface Move { x: number; y: number }
export type Told = 'tide';

const SEND_MS = 80;
export class Runner {
  view: KitchenView | null = null;
  seat: 0 | 1 = 0;
  f: Floor | null = null;
  me = { x: 6.5, y: 3.5, d: 2 };
  /** My mate, eased towards the last place they were said to be. */
  mate = { x: 6.5, y: 3.5, d: 2 };
  walking: [boolean, boolean] = [false, false];
  steps: [number, number] = [0, 0];
  /** The bench I am on my way to. */
  target = -1;
  /** My wifi is away: the computer has my chef. */
  away = false;
  stopped = false;
  /** Seconds of play, kept in step with the room's. */
  t = 0;
  private way: number[] = [];
  private ep = 0;
  private sent = '';
  private sentAt = 0;
  constructor(private o: { send: (m: unknown) => void; tell: (what: Told) => void }) {}

  heard(v: KitchenView, seat: 0 | 1) {
    const fresh = this.view?.lv !== v.lv || !this.f;
    this.view = v;
    this.seat = seat;
    if (fresh) this.f = floorOf(v.lv);
    const mine = v.s[seat];
    const theirs = v.s[seat ? 0 : 1];
    if (fresh) this.mate = { x: theirs[0] / 100, y: theirs[1] / 100, d: theirs[2] };
    if (fresh || mine[7] !== this.ep || this.away) {
      this.ep = mine[7];
      this.me = { x: mine[0] / 100, y: mine[1] / 100, d: mine[2] };
      this.halt();
    }
    if (Math.abs(this.t - v.t / 10) > 0.4 || v.q) this.t = v.t / 10;
  }
  halt() {
    this.way = [];
    this.target = -1;
  }
  get wet() {
    return !!this.f && tideIn(this.f, this.t * 1000);
  }
  /** Standing still at a bench with a job going (chopping, washing). */
  get busy() {
    return !!this.view && this.view.s[this.seat][4] >= 0;
  }
  tap(cell: number) {
    if (!this.f || this.stopped || this.away) return;
    if (!isBench(this.f, cell) && this.f.at[cell] === 'X') return;
    const way = wayTo(this.f, this.me.x, this.me.y, cell, this.wet);
    if (!way) return this.o.tell('tide');
    this.way = way;
    this.target = isBench(this.f, cell) ? cell : -1;
    // Already standing at it.
    if (this.target >= 0 && way.length === 1 && way[0] === cellAt(this.me.x, this.me.y) && Math.hypot(cellX(way[0]) - this.me.x, cellY(way[0]) - this.me.y) < 0.45) this.way = [];
  }
  use() {
    if (!this.f || this.stopped || this.away) return;
    this.way = [];
    const cell = inFront(this.f, this.me);
    if (cell >= 0) this.reach(cell);
  }
  zest() {
    if (!this.stopped && !this.away) this.tell({ z: 1 });
  }
  /** What the keys would use now. */
  front() {
    return this.f ? inFront(this.f, this.me) : -1;
  }
  private reach(cell: number) {
    const dx = cellX(cell) - this.me.x;
    const dy = cellY(cell) - this.me.y;
    this.me.d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0;
    this.target = -1;
    this.tell({ u: cell });
  }
  private tell(more: object) {
    const at = { p: [Math.round(this.me.x * 100), Math.round(this.me.y * 100)], d: this.me.d };
    this.sent = JSON.stringify(at);
    this.sentAt = performance.now();
    this.o.send({ n: this.ep, ...at, ...more });
  }
  frame(ms: number, keys: Move) {
    const v = this.view;
    if (!v || !this.f) return;
    const playing = !v.q && !v.end;
    if (playing && !this.away) this.t += ms / 1000;
    const mine = v.s[this.seat];
    const free = playing && !this.stopped && !this.away;
    const dist = (speedOf(mine[9], mine[6] > 0) * Math.min(ms, 100)) / 1000;
    const was = { ...this.me };
    if (!free) this.halt();
    else if (keys.x || keys.y) {
      this.halt();
      slide(this.f, this.me, keys.x, keys.y, dist, this.wet);
    } else if (this.way.length || this.target >= 0) {
      if (follow(this.me, this.way, dist) && this.target >= 0) this.reach(this.target);
    }
    this.walks(this.seat, Math.hypot(this.me.x - was.x, this.me.y - was.y), ms);
    if (free) {
      const now = performance.now();
      const at = JSON.stringify({ p: [Math.round(this.me.x * 100), Math.round(this.me.y * 100)], d: this.me.d });
      if (at !== this.sent && now - this.sentAt >= SEND_MS) this.tell({});
    }
    // My mate: straight there if far (a new place), else at a walking pace, a little quicker when behind.
    const their = v.s[this.seat ? 0 : 1];
    const dx = their[0] / 100 - this.mate.x;
    const dy = their[1] / 100 - this.mate.y;
    const far = Math.hypot(dx, dy);
    const can = ((speedOf(their[9], their[6] > 0) * ms) / 1000) * (far > 0.6 ? 1.5 : 1);
    const go = far > 3 ? 1 : far < 0.01 ? 0 : Math.min(1, can / far);
    this.mate.x += dx * go;
    this.mate.y += dy * go;
    this.mate.d = far > 0.15 ? (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0) : their[2];
    this.walks(this.seat ? 0 : 1, far > 3 ? 0 : far * go, ms);
  }
  private quiet: [number, number] = [0, 0];
  private walks(seat: 0 | 1, dist: number, ms: number) {
    this.quiet[seat] = dist > 0.001 ? 0 : this.quiet[seat] + ms;
    this.walking[seat] = this.quiet[seat] < 90;
    this.steps[seat] += dist * 0.9;
  }
}
