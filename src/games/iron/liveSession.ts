/**
 * One device's side of a live Iron Thunder race (docs/IRON-PLAN.md, section 8): it drives its own car (and, as the host,
 * the computer cars and any car taken over), moves everyone else's cars with the shared engine from their last keys and
 * eases them toward each position check, and records what the server needs to replay its own car at the finish.
 *
 * No React or network here: the screen gives it each frame and a way to send, so the class-sized test runs it in Node.
 */
import { seeded } from '../../../shared/seededRandom';
import { applyEffects, arenaClaim, type ArenaState, type Claim } from '../../../shared/iron/arena';
import { botInput, makeBrain, type Brain } from '../../../shared/iron/bot';
import { DT } from '../../../shared/iron/config';
import { decodeInput, encodeLog, inputCode, makeRecorder, NEUTRAL } from '../../../shared/iron/inputs';
import {
  BLEND_STEPS, carOfRacer, CHECK_MS, liveRace, LOAD_KINDS, makeLive, PIT_QUESTIONS, PUSH_BUDGET, SEND_MS, softPush,
  type LiveArm, type Load, type LiveHit, type LivePush, type LiveRoll,
} from '../../../shared/iron/live';
import { WEAPONS } from '../../../shared/iron/items';
import { step, type RaceEvent, type World } from '../../../shared/iron/physics';
import { newRace, type Race, type RaceSetup } from '../../../shared/iron/race';
import { locate } from '../../../shared/iron/track';

export { liveRace };

/** Where another device's car is easing to: what's left to add each step. */
interface Blend { x: number; z: number; h: number; left: number }

const r2 = (n: number) => Math.round(n * 100) / 100;
const wrap = (a: number) => {
  let d = a;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
};

export interface LiveReport {
  steps: number;
  inputs: string;
  arms: LiveArm[];
  pushes: LivePush[];
  hits: LiveHit[];
  rolls: LiveRoll[];
  /** An arena game: the room's signed final order. */
  fin?: string;
}

export class LiveSession {
  readonly race: Race;
  readonly world: World;
  /** My car number. */
  readonly you: number;
  host: boolean;
  /** Cars the host drives because their racer went quiet. */
  taken = new Set<number>();
  /** My car was taken over (I lost the signal): I only watch now. */
  spectator = false;
  private brains: (Brain | null)[];
  /** Other devices' cars: their keys (step, code) still to come, and the keys now. */
  private keys: { at: number; code: number }[][];
  private code: number[];
  private blends: (Blend | null)[];
  private rec = makeRecorder();
  private sentCodes: number[];
  private out = { i: [] as number[][], a: [] as number[][] };
  private lastSend = -Infinity;
  private lastCheck = -Infinity;
  private pushTotal = 0;
  readonly arms: LiveArm[] = [];
  readonly pushes: LivePush[] = [];
  readonly hits: LiveHit[] = [];
  readonly rolls: LiveRoll[] = [];
  /** Messages this device sent (the class-sized test counts them). */
  sent = 0;
  /** An arena game: what the room's claims did since the last step (shouts), and its signed final order once over. */
  private arenaEv: RaceEvent[] = [];
  fin: string | null = null;
  private finWait: (() => void)[] = [];

  constructor(readonly setup: RaceSetup, readonly racer: number, host: boolean, private readonly loads: readonly Load[], private readonly send: (msg: string) => void) {
    this.race = newRace(setup);
    this.world = this.race.world;
    this.you = carOfRacer(setup, racer);
    this.host = host;
    this.brains = this.race.brains.slice();
    const n = this.world.cars.length;
    this.keys = Array.from({ length: n }, () => []);
    this.code = Array.from({ length: n }, () => NEUTRAL);
    this.sentCodes = Array.from({ length: n }, () => -1);
    this.blends = Array.from({ length: n }, () => null);
    const live = makeLive(this.race, this.drivenList(), Math.max(0, this.you));
    live.onEffect = (car, s, e) => {
      if (car === this.you && !this.spectator) this.hits.push([s, ...e] as LiveHit);
    };
    live.onRoll = (car, crate, item, count) => {
      if (car === this.you && !this.spectator) this.rolls.push([crate, item, count]);
      if (this.drives(car)) this.out.a.push([car, item, count]);
    };
  }

  /** Do I drive car k now? */
  drives(k: number): boolean {
    if (k === this.you) return !this.spectator && !this.taken.has(k);
    return this.host && (this.setup.cars[k].racer === undefined || this.taken.has(k));
  }

  private drivenList(): boolean[] {
    return this.world.cars.map((_, k) => this.drives(k));
  }

  private refresh() {
    const w = this.world;
    w.live!.mine = this.drivenList();
    // A car the host now drives needs a computer driver (and its crates roll at once, like any computer car's).
    w.cars.forEach((c, k) => {
      if (this.drives(k) && k !== this.you && !this.brains[k]) {
        this.brains[k] = makeBrain(seeded(this.setup.seed + 31 * k), 0.92, 'medium');
        c.bot = true;
      }
    });
  }

  /** A message from the room. */
  hear(m: Record<string, unknown>) {
    if (typeof m.h === 'number') {
      const host = m.h === this.racer;
      if (host !== this.host) {
        this.host = host;
        this.refresh();
      }
    }
    if (Array.isArray(m.o)) {
      this.taken = new Set(m.o.filter((k): k is number => Number.isInteger(k)));
      if (this.taken.has(this.you)) this.spectator = true;
      this.refresh();
    }
    if (m.sp === 1 && !this.spectator) {
      this.spectator = true;
      this.refresh();
    }
    const w = this.world;
    // An arena game: the whole score (a device that joins late or comes back), and the final order.
    if (w.arena && m.as && typeof m.as === 'object') this.takeScore(m.as as Partial<ArenaState>);
    if (typeof m.fin === 'string' && !this.fin) {
      this.fin = m.fin;
      for (const f of this.finWait.splice(0)) f();
    }
    const d = m.d as { i?: unknown[]; c?: unknown[]; a?: unknown[]; x?: unknown[] } | undefined;
    if (!d || typeof d !== 'object') return;
    // Score claims the room counted, in its order: every device applies the same ones (arena.ts).
    if (w.arena) {
      for (const x of d.x ?? []) {
        if (!Array.isArray(x) || x.length !== 4 || !x.every(Number.isInteger)) continue;
        const claim = x as Claim;
        applyEffects(w, arenaClaim(w.arena, claim), claim[3], this.arenaEv);
      }
    }
    for (const x of d.i ?? []) {
      if (!Array.isArray(x)) continue;
      const [k, at, code] = x as number[];
      if (!w.cars[k] || this.drives(k)) continue;
      this.keys[k].push({ at, code });
    }
    for (const x of d.a ?? []) {
      if (!Array.isArray(x)) continue;
      const [k, item, count] = x as number[];
      const c = w.cars[k];
      if (!c || this.drives(k) || !WEAPONS[item]) continue;
      c.item = item;
      c.itemCount = Math.max(1, Math.min(3, count));
      c.waiting = -1;
      c.itemAt = w.step;
    }
    for (const x of d.c ?? []) {
      if (!Array.isArray(x)) continue;
      const [k, at, px, pz, h, v, lap, cps, fin] = x as number[];
      const c = w.cars[k];
      if (!c || this.drives(k)) continue;
      // Where it is by now, if it kept going the way it was.
      const ahead = Math.max(0, Math.min(30, w.step - at)) * DT;
      const tx = px + Math.cos(h) * v * ahead;
      const tz = pz + Math.sin(h) * v * ahead;
      const dx = tx - c.x;
      const dz = tz - c.z;
      if (dx * dx + dz * dz > 25 * 25) {
        // Far out (a tow crane, a long stall): put it there.
        c.x = tx;
        c.z = tz;
        c.heading = h;
        c.seg = nearest(w, tx, tz);
        this.blends[k] = null;
      } else this.blends[k] = { x: dx / BLEND_STEPS, z: dz / BLEND_STEPS, h: wrap(h - c.heading) / BLEND_STEPS, left: BLEND_STEPS };
      c.speed = v;
      c.lap = lap;
      c.cps = cps;
      if (fin >= 0 && c.finished < 0) c.finished = fin;
    }
  }

  /** One race step: my keys (`myCode`), everyone else's from their devices or the host's computer drivers. */
  stepOnce(myCode: number): RaceEvent[] {
    const w = this.world;
    const me = w.cars[this.you];
    // Soft pushes off other cars (mine recorded for the replay, within the race's budget).
    for (let k = 0; k < w.cars.length; k++) {
      if (!this.drives(k)) continue;
      const p = softPush(w, k);
      if (!p) continue;
      if (k === this.you) {
        const m = Math.hypot(p[0], p[1]);
        if (this.pushTotal + m > PUSH_BUDGET) continue;
        this.pushTotal += m;
        this.pushes.push([w.step, p[0], p[1]]);
      }
      w.cars[k].px += p[0];
      w.cars[k].pz += p[1];
    }
    // Other devices' cars ease toward their last check.
    for (let k = 0; k < w.cars.length; k++) {
      const b = this.blends[k];
      if (!b || this.drives(k)) continue;
      const c = w.cars[k];
      c.x += b.x;
      c.z += b.z;
      c.heading += b.h;
      if (--b.left <= 0) this.blends[k] = null;
    }
    const inputs = w.cars.map((_, k) => {
      if (k === this.you && this.drives(k)) return decodeInput(myCode);
      if (this.drives(k)) return botInput(w, k, this.brains[k]!);
      const q = this.keys[k];
      while (q.length && q[0].at <= w.step) this.code[k] = q.shift()!.code;
      return decodeInput(this.code[k]);
    });
    if (this.drives(this.you) && me.finished < 0) this.rec.record(w.step, myCode);
    // Keys to send: my car's and the host's cars' changes.
    inputs.forEach((inp, k) => {
      if (!this.drives(k)) return;
      const c = inputCode(inp);
      if (c !== this.sentCodes[k]) {
        this.sentCodes[k] = c;
        this.out.i.push([k, w.step, c]);
      }
    });
    const events = step(w, inputs);
    if (this.arenaEv.length) events.push(...this.arenaEv.splice(0));
    for (const e of events) {
      // A crate: the next pit crew load, no question (crates past the 5th: an oil slick).
      if (e.kind === 'ask' && e.car === this.you && this.drives(this.you)) {
        const crate = e.power ?? 0;
        const load = crate < PIT_QUESTIONS ? this.loads[crate] ?? 3 : 0;
        this.arms.push([crate, w.step, load]);
        (w.arms[this.you] ??= []).push({ step: w.step, kind: LOAD_KINDS[load] });
      }
    }
    return events;
  }

  /** Sends what changed (at most every 0.1 s) and where my cars are (every 0.5 s). */
  flush(now: number) {
    if (now - this.lastSend < SEND_MS) return;
    const w = this.world;
    const msg: Record<string, unknown> = {};
    if (now - this.lastCheck >= CHECK_MS) {
      this.lastCheck = now;
      const c: number[][] = [];
      w.cars.forEach((car, k) => {
        if (this.drives(k)) c.push([k, w.step, r2(car.x), r2(car.z), r2(car.heading), r2(car.speed), car.lap, car.cps, car.finished]);
      });
      if (c.length) msg.c = c;
    }
    if (this.out.i.length) msg.i = this.out.i;
    if (this.out.a.length) msg.a = this.out.a;
    // An arena game's claims for my cars go at once (car first, so the room can check I drive it).
    const claims = w.live?.claims;
    if (claims?.length) {
      msg.x = claims.map(([kind, car, arg, at]) => [car, kind, arg, at]);
      claims.length = 0;
    }
    if (!Object.keys(msg).length) return;
    this.lastSend = now;
    this.out = { i: [], a: [] };
    this.sent++;
    this.send(JSON.stringify(msg));
  }

  /** What the finish sends (my car must have finished). */
  report(): LiveReport {
    return {
      steps: this.world.cars[this.you].finished,
      inputs: encodeLog(this.rec.log),
      arms: this.arms.slice(),
      pushes: this.pushes.slice(),
      hits: this.hits.slice(),
      rolls: this.rolls.slice(),
      ...(this.fin ? { fin: this.fin } : {}),
    };
  }

  /** An arena game: resolves once the room's final order has come (or after `ms`, without it). */
  final(ms: number): Promise<void> {
    if (this.fin) return Promise.resolve();
    return new Promise((done) => {
      const t = setTimeout(done, ms);
      this.finWait.push(() => {
        clearTimeout(t);
        done();
      });
    });
  }

  /** The room's whole score (keeping this device's own bases and crossings), and any Derby car it says is out. */
  private takeScore(a: Partial<ArenaState>) {
    const A = this.world.arena!;
    const n = A.team.length;
    const list = (v: unknown): v is number[] => Array.isArray(v) && v.length === n && v.every(Number.isInteger);
    if (list(a.lives)) A.lives = a.lives.slice();
    if (list(a.pts)) A.pts = a.pts.slice();
    if (list(a.caps)) A.caps = a.caps.slice();
    if (list(a.grace)) A.grace = a.grace.slice();
    if (list(a.outAt)) A.outAt = a.outAt.slice();
    if (Array.isArray(a.flag) && a.flag.length === 2) A.flag = [Number(a.flag[0]), Number(a.flag[1])];
    if (Array.isArray(a.score) && a.score.length === 2) A.score = [Number(a.score[0]), Number(a.score[1])];
    A.outAt.forEach((at, k) => {
      const c = this.world.cars[k];
      if (at < 0 || c.out) return;
      c.out = true;
      c.finished = at;
      c.speed = 0;
    });
  }
}

/** The track sample nearest a point (a car put far from where it was). */
function nearest(w: World, x: number, z: number): number {
  const T = w.track;
  let best = 0;
  let bd = Infinity;
  for (let i = 0; i < T.n; i++) {
    const dx = T.x[i] - x;
    const dz = T.z[i] - z;
    const d = dx * dx + dz * dz;
    if (d < bd) {
      bd = d;
      best = i;
    }
  }
  return locate(T, x, z, best).i;
}
