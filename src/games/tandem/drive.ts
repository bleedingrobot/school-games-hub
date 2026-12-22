/**
 * The car on a pupil's own screen (docs/TANDEM-PLAN.md). The room has the real car (shared/tandem/duo.ts); its pictures come
 * a little late. So this runs the same car on from the newest picture to now, with what this pupil has pressed since and what
 * the partner was last holding: a turn of my wheel shows at once, and any difference is eased away. Nothing is drawn here.
 */
import type { Seat } from '../../../shared/duo/types';
import { newCar, step, STEP_MS, type Car, type Controls, type Did } from '../../../shared/tandem/car';
import type { Course } from '../../../shared/tandem/course';
import { carOf, courseOf, together, unheld, type TandemView } from '../../../shared/tandem/duo';

const SEND_MS = 66;
const HERE_MS = 250;
/** Never guess further ahead than this. */
const AHEAD_MS = 650;

export interface Shown { x: number; y: number; z: number; h: number }

export class Driver {
  c: Course | null = null;
  v: TandemView | null = null;
  seat: Seat = 0;
  /** A new one for every go, so the stage lays it out afresh. */
  key = '';
  private goes = 0;
  car: Car = newCar({ x: 0, y: 0, z: 0, h: 0 }, 0);
  /** The course's clock at the car on the screen, ms. */
  t = 0;
  /** What is left of the difference from the last picture. */
  private off: Shown = { x: 0, y: 0, z: 0, h: 0 };
  /** The course's clock less the page's. */
  private slip: number | null = null;
  private log: { n: number; at: number; u: Controls }[] = [];
  private n = 0;
  private sentAt = 0;
  private sent = '';
  /** What the car is being told, for the drawing. */
  now: Controls = { steer: 0, gas: 0, brake: 0, drift: 0 };
  /** My wifi has dropped: the computer has my half. */
  away = false;
  /** I am answering a question for a turbo, so the computer has my half for a moment. */
  thinking = false;

  think(on: boolean) {
    this.thinking = on;
    this.sent = '';
    this.o.send({ k: 'think', on: on ? 1 : 0 });
  }

  constructor(private o: { send: (m: unknown) => void; did: (what: Did, hard: number) => void }) {}

  /** Nothing moves: a pit stop or the end. */
  get still() {
    return !this.v || !!this.v.q || !!this.v.end;
  }
  get out() {
    return !!this.v?.out;
  }

  view(v: TandemView, seat: Seat, at: number) {
    const old = this.v;
    const fresh = !old || v.lv !== old.lv || v.sd !== old.sd || v.t < old.t - 1500;
    // The car on the screen, brought up to this moment, so the two are compared at the same time.
    if (!fresh && old && this.slip !== null && !this.still && !old.out) this.run(Math.min(at + this.slip, old.t + AHEAD_MS), true);
    this.v = v;
    this.seat = seat;
    if (fresh) {
      this.key = `${v.lv}:${v.sd}:${++this.goes}`;
      this.c = courseOf(v.lv, v.sd);
      this.slip = null;
      this.sent = '';
    }
    const jump = fresh || !old || v.sp !== old.sp;
    if (this.still || v.out) {
      this.slip = null;
      if (this.still || jump) {
        this.car = carOf(v.c);
        this.t = v.t;
        this.off = { x: 0, y: 0, z: 0, h: 0 };
      }
      return;
    }
    // Which moment of mine the room had got to: the message it used last, and for how long.
    const mine = this.log.find((e) => e.n === v.n[seat]);
    const slip = mine ? v.t - (mine.at + v.a[seat]) : v.t - at;
    if (this.slip === null || jump || Math.abs(slip - this.slip) > 600) this.slip = slip;
    else this.slip += (slip - this.slip) * 0.08;
    const was = { x: this.car.x + this.off.x, y: this.car.y + this.off.y, z: this.car.z + this.off.z, h: this.car.h + this.off.h };
    this.car = carOf(v.c);
    this.t = v.t;
    this.run(Math.max(v.t, Math.min(at + this.slip, v.t + AHEAD_MS)), false);
    const c = this.car;
    if (jump || Math.hypot(was.x - c.x, was.z - c.z) > 14) this.off = { x: 0, y: 0, z: 0, h: 0 };
    else this.off = { x: was.x - c.x, y: was.y - c.y, z: was.z - c.z, h: Math.atan2(Math.sin(was.h - c.h), Math.cos(was.h - c.h)) };
  }

  /** What I was holding at a moment of the page's clock. */
  private held(at: number): Controls {
    for (let i = this.log.length - 1; i >= 0; i--) if (this.log[i].at <= at) return this.log[i].u;
    return this.log[0]?.u ?? this.now;
  }

  private run(to: number, loud: boolean) {
    const v = this.v as TandemView;
    const c = this.c as Course;
    const them = unheld(v.u[this.seat ? 0 : 1]);
    const bot = unheld(v.u[this.seat]);
    while (this.t + STEP_MS <= to) {
      const me = this.away || this.thinking ? bot : this.held(this.t - (this.slip ?? 0));
      this.now = together(this.seat ? [them, me] : [me, them], v.w);
      this.t += STEP_MS;
      step(c, this.car, this.now, this.t, STEP_MS, v.h, loud ? this.o.did : undefined);
    }
  }

  /** Runs the time that has gone by. `at`: the page's clock; `u`: what I am holding. */
  frame(ms: number, at: number, u: Controls) {
    if (!this.v || !this.c) return;
    if (!this.away && !this.thinking) this.tell(at, u);
    const k = Math.exp(-ms / 150);
    this.off.x *= k;
    this.off.y *= k;
    this.off.z *= k;
    this.off.h *= k;
    if (this.still) return;
    if (this.v.out) {
      // Splash: it sinks until the room puts it back.
      this.car.y -= (ms / 1000) * 7;
      return;
    }
    const to = Math.min(at + (this.slip ?? 0), this.v.t + AHEAD_MS);
    this.run(to, true);
  }

  /** Where to draw the car: between its small steps too, so it is smooth on any screen. */
  shown(at: number): Shown {
    const c = this.car;
    const rest = this.still || this.v?.out || this.slip === null ? 0 : Math.max(0, Math.min(STEP_MS, at + this.slip - this.t)) / 1000;
    return { x: c.x + this.off.x + c.vx * rest, y: c.y + this.off.y + (c.air ? c.vy * rest : 0), z: c.z + this.off.z + c.vz * rest, h: c.h + this.off.h + c.yr * rest };
  }

  private tell(at: number, u: Controls) {
    const m = { s: Math.round(u.steer * 100), g: u.gas, b: u.brake, d: u.drift };
    const text = JSON.stringify(m);
    // A key is sent the moment it changes, a sliding thumb 15 times a second, and "still holding it" 4 times.
    const gap = text === this.sent ? HERE_MS : Math.abs(u.steer) > 0 && Math.abs(u.steer) < 1 ? SEND_MS : 25;
    if (at - this.sentAt < gap) return;
    this.sent = text;
    this.sentAt = at;
    this.n = Math.max(this.n, this.v?.n[this.seat] ?? 0) + 1;
    this.log.push({ n: this.n, at, u: { ...u } });
    if (this.log.length > 90) this.log.shift();
    this.o.send({ n: this.n, ...m });
  }
}
