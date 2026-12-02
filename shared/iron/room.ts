/**
 * One live Iron Thunder race's room (docs/IRON-PLAN.md, section 8): the rules the Cloudflare Durable Object `IronRace`
 * runs (cloudflare/classlive-edge), kept pure so Node tests run them. No physics here: the room only passes on what each
 * device says about its own cars, ten times a second, and keeps the race going when a device goes quiet.
 *
 * A device sends (JSON, at most 10 a second, live.ts SEND_MS):
 *   {"i":[[car,step,code]]}                  key changes of cars it drives (inputs.ts codes)
 *   {"c":[[car,step,x,z,heading,speed,lap,cps,finished]]}  where its cars are, every 0.5 s
 *   {"a":[[car,item,count]]}                 a crate's weapon landed on one of its cars
 *   {"rd":1}                                 the racer has answered the pit crew (the waiting room shows a tick)
 *   {"go":<setup>}                           the host starts the race (setup from the `iron` function's live-start)
 *   {"x":[[car,kind,arg,step]]}              an arena game: score claims for its cars (arena.ts Claim, car first)
 * Each device drives its own car; the host also drives the computer cars and any car taken over.
 *
 * The room sends every device, every 0.1 s while anything changed, one message with what changed: "d" {"i":[…],"c":[…],"a":[…]}
 * from the other devices, and when they change "l" [[racer,car,name,ready,here,wear]…] with "h" the host (the waiting room),
 * "go" {"s":setup,"in":ms}, "o" [car…] (cars the host now drives). A racer whose car was taken over gets {"sp":1}: they watch.
 * An arena game (Stage 7b): the room keeps the score. It applies each claim in the order it comes (arena.ts arenaClaim)
 * and passes on the ones that counted in "d" "x", so every device applies the same claims in the same order; a device
 * that (re)joins gets the whole score as {"as":state}. At the whistle (or when one Derby car is left) `final` holds the
 * order, which the Worker signs and sends as {"fin":ticket} for the finish (the preview sends it unsigned).
 */
import { arenaClaim, arenaOrder, freshArena, isArenaMode, type ArenaState, type Claim } from './arena';
import { DT } from './config';

/** The room waits this long past the whistle for the last claims before it settles the order. */
const FINAL_WAIT_MS = 1500;

/** A racer silent this long in a race is taken over by a computer car (live.ts SILENT_MS). */
const SILENT_MS = 5000;
/** The most a device may send in a second (messages over it are dropped). */
const MAX_A_SECOND = 15;
const MAX_MESSAGE = 4000;

interface Racer {
  car: string;
  name: string;
  /** Garage item ids the car wears (looks only; garage.ts lookOfWorn reads them). */
  wear: string[];
  here: boolean;
  heard: number;
  ready: boolean;
  /** Messages in the current second (rate guard). */
  count: number;
  second: number;
}

const isInt = (n: unknown): n is number => Number.isInteger(n);
const isFin = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);

/** What the room keeps between wake-ups (the Worker saves it). */
export interface RoomSaved {
  setup: unknown;
  own: number[];
  goAt: number;
  taken: number[];
  arena?: ArenaState | null;
  final?: number[] | null;
}

export class IronRoom {
  racers = new Map<number, Racer>();
  state: 'wait' | 'race' = 'wait';
  setup: unknown = null;
  /** Per car: the racer who drives it, or −1 for a computer car. */
  own: number[] = [];
  goAt = 0;
  host = -1;
  /** Cars the host drives now because their racer went quiet. */
  taken = new Set<number>();
  private d = { i: [] as unknown[], c: [] as unknown[], a: [] as unknown[], x: [] as unknown[] };
  /** An arena game's score (null in a race), and once it is over, the order (car numbers, first to last). */
  arena: ArenaState | null = null;
  final: number[] | null = null;
  /** Bumped by every claim that counted (the Worker saves the score when it changes). */
  scoreVersion = 0;
  private lobbyChanged = true;
  private takenChanged = false;
  private goNew = false;
  private hostLast = -2;
  /** Messages in and out (the class-sized test counts them). */
  counted = { in: 0, out: 0 };

  restore(s: RoomSaved | undefined) {
    if (!s) return;
    this.state = 'race';
    this.setup = s.setup;
    this.own = s.own;
    this.goAt = s.goAt;
    this.taken = new Set(s.taken);
    this.arena = s.arena ?? null;
    this.final = s.final ?? null;
  }

  saved(): RoomSaved | null {
    return this.state === 'race' ? { setup: this.setup, own: this.own, goAt: this.goAt, taken: [...this.taken], arena: this.arena, final: this.final } : null;
  }

  /** A racer's device connects (or reconnects). What to send it straight away. */
  join(racer: number, car: string, name: string, now: number, ready = false, wear: unknown = []): string[] {
    const was = this.racers.get(racer);
    const worn = Array.isArray(wear) ? wear.filter((id): id is string => typeof id === 'string' && id.length <= 30).slice(0, 5) : [];
    this.racers.set(racer, { car, name, wear: worn, here: true, heard: now, ready: was?.ready ?? ready, count: 0, second: 0 });
    this.lobbyChanged = true;
    this.pickHost(now);
    const out = [this.lobbyMsg()];
    if (this.state === 'race') {
      out.push(JSON.stringify({ go: { s: this.setup, in: this.goAt - now } }));
      if (this.taken.size) out.push(JSON.stringify({ o: [...this.taken] }));
      const k = this.own.indexOf(racer);
      if (k < 0 || this.taken.has(k)) out.push('{"sp":1}');
      if (this.arena) out.push(JSON.stringify({ as: this.arena }));
    }
    return out;
  }

  leave(racer: number, now: number) {
    const r = this.racers.get(racer);
    if (!r) return;
    r.here = false;
    this.lobbyChanged = true;
    this.pickHost(now);
  }

  /** Does this racer drive car k now? */
  drives(racer: number, k: number): boolean {
    if (this.state !== 'race' || !isInt(k) || k < 0 || k >= this.own.length) return false;
    if (this.own[k] === -1 || this.taken.has(k)) return racer === this.host;
    return this.own[k] === racer;
  }

  /** A device's message. Returns a message for that device alone when it needs one (it was taken over: it watches). */
  message(racer: number, raw: string, now: number): string | null {
    const r = this.racers.get(racer);
    if (!r || raw.length > MAX_MESSAGE) return null;
    const second = Math.floor(now / 1000);
    if (r.second !== second) {
      r.second = second;
      r.count = 0;
    }
    if (++r.count > MAX_A_SECOND) return null;
    this.counted.in++;
    r.heard = now;
    if (!r.here) {
      r.here = true;
      this.lobbyChanged = true;
    }
    let m: Record<string, unknown>;
    try {
      m = JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return null;
    }
    if (!m || typeof m !== 'object') return null;
    if (this.state === 'wait') {
      if (m.rd === 1 && !r.ready) {
        r.ready = true;
        this.lobbyChanged = true;
      }
      if (m.go && typeof m.go === 'object' && racer === this.host) this.start(m.go as { cars?: unknown }, now);
      return null;
    }
    const k = this.own.indexOf(racer);
    if (k >= 0 && this.taken.has(k) && racer !== this.host) return '{"sp":1}';
    this.take(m.i, 3, racer, this.d.i, (x) => isInt(x[1]) && isInt(x[2]) && x[2] >= 0 && x[2] <= 71);
    this.take(m.c, 9, racer, this.d.c, (x) => x.slice(1).every(isFin));
    this.take(m.a, 3, racer, this.d.a, (x) => isInt(x[1]) && isInt(x[2]));
    if (this.arena && !this.final) {
      const claims: unknown[] = [];
      // On the wire a claim leads with its car ([car, kind, arg, step]) so the room checks the sender drives it.
      this.take(m.x, 4, racer, claims, (x) => (x[1] === 0 || x[1] === 1 || x[1] === 2) && isInt(x[2]) && isInt(x[3]));
      for (const c of claims) {
        const [car, kind, arg, step] = c as number[];
        const claim: Claim = [kind as 0 | 1 | 2, car, arg, step];
        if (arenaClaim(this.arena, claim).length) {
          this.d.x.push(claim);
          this.scoreVersion++;
        }
      }
    }
    return null;
  }

  private take(list: unknown, len: number, racer: number, into: unknown[], ok: (x: unknown[]) => boolean) {
    if (!Array.isArray(list) || list.length > 40) return;
    for (const x of list) if (Array.isArray(x) && x.length === len && this.drives(racer, x[0] as number) && ok(x)) into.push(x);
  }

  private start(setup: { cars?: unknown }, now: number) {
    if (!Array.isArray(setup.cars) || setup.cars.length < 2 || setup.cars.length > 8) return;
    this.state = 'race';
    this.setup = setup;
    this.own = setup.cars.map((c) => {
      const n = (c as { racer?: unknown })?.racer;
      return isInt(n) && this.racers.has(n) ? n : -1;
    });
    this.goAt = now + 2500;
    this.goNew = true;
    const mode = (setup as { mode?: unknown }).mode;
    this.arena = isArenaMode(mode) ? freshArena(mode, setup.cars.length) : null;
    this.final = null;
    for (const r of this.racers.values()) r.heard = now;
  }

  /** The host: the lowest racer here and not quiet (in a race, never one whose car was taken over). */
  private pickHost(now: number) {
    let best = -1;
    for (const [n, r] of this.racers) {
      if (!r.here && !(this.state === 'race' && now - r.heard < SILENT_MS)) continue;
      if (this.state === 'race') {
        const k = this.own.indexOf(n);
        if ((k >= 0 && this.taken.has(k)) || now - r.heard >= SILENT_MS) continue;
      }
      if (best < 0 || n < best) best = n;
    }
    if (best !== this.host) {
      this.host = best;
      this.lobbyChanged = true;
    }
  }

  private lobbyMsg(): string {
    return JSON.stringify({ l: [...this.racers].sort((a, b) => a[0] - b[0]).map(([n, r]) => [n, r.car, r.name, r.ready ? 1 : 0, r.here ? 1 : 0, r.wear]), h: this.host });
  }

  /** Every 0.1 s: take over quiet racers, then the one message for every device (null if nothing changed). */
  tick(now: number): string | null {
    if (this.state === 'race' && now >= this.goAt) {
      for (const [n, r] of this.racers) {
        const k = this.own.indexOf(n);
        if (k >= 0 && !this.taken.has(k) && now - r.heard >= SILENT_MS) {
          this.taken.add(k);
          this.takenChanged = true;
        }
      }
      // A racer in the grid who never came to the race: their car too.
      this.own.forEach((n, k) => {
        if (n >= 0 && !this.racers.has(n) && !this.taken.has(k)) {
          this.taken.add(k);
          this.takenChanged = true;
        }
      });
    }
    this.pickHost(now);
    // An arena game is over: at the whistle (and a moment for the last claims), or when one Derby car is left.
    const A = this.arena;
    if (A && !this.final && this.state === 'race') {
      const whistle = this.goAt + A.ends * DT * 1000 + FINAL_WAIT_MS;
      if (now >= whistle || (A.mode === 'derby' && A.outAt.filter((x) => x < 0).length <= 1)) this.final = arenaOrder(A);
    }
    const out: Record<string, unknown> = {};
    if (this.goNew) {
      this.goNew = false;
      out.go = { s: this.setup, in: this.goAt - now };
    }
    if (this.lobbyChanged || this.host !== this.hostLast) {
      this.lobbyChanged = false;
      this.hostLast = this.host;
      Object.assign(out, JSON.parse(this.lobbyMsg()));
    }
    if (this.takenChanged) {
      this.takenChanged = false;
      out.o = [...this.taken];
    }
    const d = this.d;
    if (d.i.length || d.c.length || d.a.length || d.x.length) {
      const frame: Record<string, unknown[]> = {};
      if (d.i.length) frame.i = d.i;
      if (d.c.length) frame.c = d.c;
      if (d.a.length) frame.a = d.a;
      if (d.x.length) frame.x = d.x;
      out.d = frame;
      this.d = { i: [], c: [], a: [], x: [] };
    }
    if (!Object.keys(out).length) return null;
    this.counted.out += [...this.racers.values()].filter((r) => r.here).length;
    return JSON.stringify(out);
  }
}
