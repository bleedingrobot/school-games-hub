/**
 * The pupil's own explorer, run in the page so a press shows at once however slow the wifi is (docs/MAZEDUEL-PLAN.md "Slow
 * wifi"). It uses the same running rules as the room (shared/mazeduel/maze.ts). Each picture from the room is checked
 * against the way run here: if the room is simply a little behind on the same path, all is well; if it went another way,
 * the page follows the room.
 */
import type { MazeView, RunnerView } from '../../../shared/mazeduel/duo';
import { press, runOn, standing, type Dir, type Ground, type Runner } from '../../../shared/mazeduel/maze';

export class OwnRunner {
  r: Runner = standing(0);
  /** Tiles left behind, newest last. */
  private trail: number[] = [];
  private keys = 0;
  /** Until when a difference with the room may just be a press still on its way. */
  private trust = 0;
  /** Since when the room has had it somewhere else altogether (0: it doesn't). */
  private apart = 0;
  private pressed: { d: Dir; at: number } | null = null;
  private speed = 0;
  private ground: Ground | null = null;
  private pull = 1;

  /** `send` puts a turn on the wire. */
  constructor(private send: (d: Dir, at?: number) => void, private lag: () => number) {}

  begin(at: number) {
    this.r = standing(at);
    this.trail = [];
    this.keys = 0;
    this.trust = 0;
    this.pressed = null;
    this.pull = 1;
  }

  press(g: Ground, d: Dir, now: number) {
    const was = { ...this.r };
    press(g, this.r, d, this.keys === 7);
    const turned = this.r.to !== was.to || this.r.at !== was.at;
    this.trust = now + Math.min(1500, this.lag() + 350);
    this.pressed = turned ? null : { d, at: now };
    // Say which corner it is for, in case the room is past it or not there yet (turning round: the one it was running to).
    this.send(d, turned || was.to === -1 ? this.r.at : was.to);
  }

  frame(g: Ground, dt: number, now: number, keysOf: readonly number[]) {
    this.ground = g;
    const steps = this.speed * this.pull * (dt / 1000);
    if (steps <= 0) return;
    let from = this.r.at;
    runOn(g, this.r, steps, () => this.keys === 7, (tile) => {
      this.trail.push(from);
      if (this.trail.length > 24) this.trail.shift();
      from = tile;
      const swirl = g.maze.warps.indexOf(tile);
      if (swirl >= 0) {
        this.trail.push(tile);
        from = g.maze.warps[1 - swirl];
      }
      const key = keysOf.indexOf(tile);
      if (key >= 0) this.keys |= 1 << key;
      return tile !== g.maze.exit;
    });
    // The corner a press was waiting for: tell the room which one it was.
    if (this.pressed && this.r.dir === this.pressed.d) {
      if (now - this.pressed.at < 3000 && this.r.to !== -1) this.send(this.pressed.d, this.r.at);
      this.trust = Math.max(this.trust, now + Math.min(1500, this.lag() + 350));
      this.pressed = null;
    }
  }

  /** A new picture from the room. */
  check(v: RunnerView, phase: MazeView['ph'], now: number) {
    this.speed = v.v;
    if (phase !== 'run') return this.follow(v);
    this.keys |= v.k;
    const path = [...this.trail, this.r.at];
    const i = path.lastIndexOf(v.a);
    const mine = path[i + 1] ?? this.r.to;
    const ahead = i < 0 ? 0 : path.length - 1 - i + this.r.p - v.p;
    // On another way, turned another way from a tile I left, standing where I ran on, or left far behind.
    const lost = i < 0 || (v.t !== mine && mine !== -1 && v.t !== path[i - 1]) || ahead > (v.v * this.lag()) / 1000 + 3;
    if (!lost) {
      this.apart = 0;
      this.pull = Math.max(0.7, Math.min(1.35, 1 - (ahead - (v.v * this.lag()) / 1000) * 0.15));
      return;
    }
    if (this.reaches(v.a)) {
      // Ahead of me on my own way: only timing.
      this.apart = 0;
      this.pull = 1.5;
      return;
    }
    // A press still on its way may explain it; but however many are, the two never stay apart for long.
    this.apart ||= now;
    if (now > this.trust || now - this.apart > this.lag() + 500) this.follow(v);
  }

  /** Is this tile just ahead, on the way I'm running? */
  private reaches(tile: number): boolean {
    if (!this.ground || this.r.to === -1) return false;
    let found = false;
    let far = 0;
    runOn(this.ground, { ...this.r }, 4, () => this.keys === 7, (t) => {
      const swirl = this.ground?.maze.warps.indexOf(t) ?? -1;
      found ||= t === tile || (swirl >= 0 && this.ground?.maze.warps[1 - swirl] === tile);
      return !found && ++far < 4;
    });
    return found;
  }

  private follow(v: RunnerView) {
    this.r = { at: v.a, to: v.t, p: v.p, dir: v.d as Runner['dir'], want: v.w as Runner['want'] };
    this.keys = v.k;
    this.trail = [];
    this.pressed = null;
    this.pull = 1;
    this.apart = 0;
  }

  /** Where to draw it, in tiles. */
  place(size: number): [number, number] {
    return between(this.r.at, this.r.to, this.r.p, size);
  }
}

export function between(at: number, to: number, p: number, size: number): [number, number] {
  const x = at % size;
  const y = Math.floor(at / size);
  if (to < 0) return [x, y];
  return [x + ((to % size) - x) * p, y + (Math.floor(to / size) - y) * p];
}

