/**
 * One live match for two (docs/game-guide/12-two-player-live.md): the part every two-player and co-op game shares. It
 * keeps who is here, starts the round, lets the computer play for a pupil whose wifi drops, gives the seat back when they
 * return, passes on cheers, runs the game's rules (types.ts DuoRules) and settles the result. The Cloudflare object
 * `DuoMatch` (cloudflare/duo-rooms) is only the wiring; a match with the computer runs this same class in the page
 * (src/duo/link.ts), and so do the tests.
 *
 * A device sends (JSON; every message may carry `a`, the newest game picture it has):
 *   {"pick":…}      what it chose, before a round          {"rd":1}   ready
 *   {"i":…}         a move for the game's rules             {"b":"…"}  a signed answer (a boost)
 *   {"ch":n}        a cheer (types.ts CHEERS)               {"again":1} another round, please
 *   {"bye":1}       leaving for good                        {"p":n}    are you there? (answered {"p":n})
 * The room sends:
 *   {"r":DuoInfo}   when it changes                         {"g":view,"k":n}  the game, when it changed
 *   {"ch":[seat,n]}                                         {"fin":"…","end":DuoEnd}  the round's signed result
 *
 * Slow wifi: a device that hasn't said it got the last HOLD pictures is sent no more until it catches up, so old pictures
 * never pile up in the pipe; then it gets only the newest.
 */
import { CHEERS, type DuoBoost, type DuoEnd, type DuoInfo, type DuoPhase, type DuoRules, type DuoTicket, type Seat } from './types';

/** A device this quiet in a round is away: the computer plays for it until it is heard again. */
export const AWAY_MS = 3000;
/** After a socket closes, how long before the computer steps in (a quick reconnect isn't noticed). */
export const DROPPED_MS = 1500;
/** Once someone is ready, the round starts this much later even if the other isn't. */
export const WAIT_MS = 20_000;
/** Pictures sent but not yet heard of before the room holds back (about 0.6 s at 50 ms a tick). */
export const HOLD = 12;
/** A held device is sent one picture this often anyway, in case its answer was lost. */
export const HOLD_MS = 1000;
/** Rounds in one match (rematches). */
export const MAX_ROUNDS = 40;
/** A room where nobody has done anything (but be connected) for this long closes. */
export const IDLE_MS = 10 * 60_000;
const MAX_A_SECOND = 45;

interface Chair {
  name: string;
  /** False: no pupil has this seat (a match against the computer). */
  person: boolean;
  here: boolean;
  heard: number;
  closedAt: number;
  gone: boolean;
  ready: boolean;
  again: boolean;
  pick: unknown;
  computer: boolean;
  computerMs: number;
  /** The questions already counted (the newest 60). */
  used: string[];
  /** The number of the newest picture sent to this seat (its own count, so a friend's pictures never use up this seat's HOLD), and the newest it says it has. */
  k: number;
  acked: number;
  sentAt: number;
  last: string;
  second: number;
  count: number;
  cheerAt: number;
}

export interface RoomSaved {
  about: DuoTicket;
  phase: DuoPhase;
  n: number;
  state: unknown;
  playMs: number;
  end: DuoEnd | null;
  fin: string | null;
  chairs: { gone: boolean; ready: boolean; again: boolean; pick: unknown; computer: boolean; computerMs: number; used: string[] }[];
}

export class DuoRoom {
  phase: DuoPhase = 'wait';
  n = 1;
  state: unknown = null;
  end: DuoEnd | null = null;
  fin: string | null = null;
  /** The clock the last tick ran at. */
  private at = 0;
  private playMs = 0;
  private startAt: number | null = null;
  private changed = true;
  private didAt = 0;
  private chairs: [Chair, Chair];

  /** `send` puts one message on a seat's socket (and does nothing if it has none). */
  constructor(private rules: DuoRules, readonly about: DuoTicket, private send: (seat: Seat, text: string) => void, now: number, saved?: RoomSaved | null) {
    const chair = (seat: Seat): Chair => ({
      name: about.names[seat], person: !(about.solo && seat === 1), here: false, heard: now, closedAt: now, gone: false, ready: false, again: false,
      pick: rules.readPick(null, seat, about.setup), computer: about.solo && seat === 1, computerMs: 0, used: [], k: 0, acked: 0, sentAt: 0, last: '', second: 0, count: 0, cheerAt: 0,
    });
    this.chairs = [chair(0), chair(1)];
    this.at = this.didAt = now;
    if (saved) {
      this.phase = saved.phase;
      this.n = saved.n;
      this.state = saved.state;
      this.playMs = saved.playMs;
      this.end = saved.end;
      this.fin = saved.fin;
      saved.chairs.forEach((c, i) => Object.assign(this.chairs[i], c));
    }
  }

  saved(): RoomSaved {
    return {
      about: this.about, phase: this.phase, n: this.n, state: this.state, playMs: this.playMs, end: this.end, fin: this.fin,
      chairs: this.chairs.map(({ gone, ready, again, pick, computer, computerMs, used }) => ({ gone, ready, again, pick, computer, computerMs, used })),
    };
  }

  /** A pupil's device is connected (first time or again). */
  join(seat: Seat, now: number) {
    const c = this.chairs[seat];
    if (!c.person) return;
    c.here = true;
    c.gone = false;
    c.heard = now;
    c.acked = c.k;
    c.last = '';
    this.didAt = now;
    this.giveBack(seat);
    this.changed = true;
    this.tell(now);
    if (this.fin && this.end) this.send(seat, JSON.stringify({ fin: this.fin, end: this.end }));
    this.picture(seat, now);
  }

  /** Their socket closed (they may be back in a moment). */
  drop(seat: Seat, now: number) {
    const c = this.chairs[seat];
    c.here = false;
    c.closedAt = now;
  }

  /** A message from a seat's device. Gives back a signed answer to check first, if that's what it was. */
  message(seat: Seat, text: string, now: number): { boost: string } | null {
    const c = this.chairs[seat];
    if (!c.person) return null;
    const second = Math.floor(now / 1000);
    if (c.second !== second) [c.second, c.count] = [second, 0];
    if (++c.count > MAX_A_SECOND || text.length > Math.max(1500, this.rules.maxMessage ?? 600)) return null;
    let m: Record<string, unknown>;
    try {
      m = JSON.parse(text) as Record<string, unknown>;
    } catch {
      return null;
    }
    if (!m || typeof m !== 'object' || Array.isArray(m)) return null;
    c.heard = now;
    c.here = true;
    if (typeof m.a === 'number' && m.a > c.acked && m.a <= c.k) c.acked = m.a;
    this.giveBack(seat);
    if (typeof m.p === 'number') this.send(seat, JSON.stringify({ p: m.p }));
    if ('i' in m) {
      this.didAt = now;
      if (this.phase === 'play' && text.length <= (this.rules.maxMessage ?? 600)) this.rules.input(this.state, seat, m.i);
    }
    if ('pick' in m && this.phase !== 'play') {
      c.pick = this.rules.readPick(m.pick, seat, this.about.setup);
      this.changed = true;
      this.didAt = now;
    }
    if (m.rd === 1 && this.phase === 'wait' && !c.ready) {
      c.ready = true;
      this.startAt ??= now + WAIT_MS;
      this.changed = true;
      this.didAt = now;
    }
    if (m.again === 1 && this.phase === 'over' && this.n < MAX_ROUNDS && !c.again) {
      c.again = true;
      this.changed = true;
      this.didAt = now;
    }
    if (typeof m.ch === 'number' && Number.isInteger(m.ch) && m.ch >= 0 && m.ch < CHEERS.length && now - c.cheerAt > 900) {
      c.cheerAt = now;
      this.didAt = now;
      for (const s of [0, 1] as const) this.send(s, JSON.stringify({ ch: [seat, m.ch] }));
    }
    if (m.bye === 1) this.leave(seat, now);
    return typeof m.b === 'string' ? { boost: m.b } : null;
  }

  /** A checked answer: each question counts once in a match. */
  boost(seat: Seat, b: DuoBoost, now: number) {
    const c = this.chairs[seat];
    if (this.phase !== 'play' || c.used.includes(b.id)) return;
    c.used = [...c.used.slice(-59), b.id];
    this.didAt = now;
    this.rules.boost(this.state, seat, { id: b.id, right: b.right, quick: b.quick });
  }

  private leave(seat: Seat, now: number) {
    const c = this.chairs[seat];
    c.gone = true;
    c.here = false;
    c.closedAt = now - DROPPED_MS;
    c.again = c.ready = false;
    this.changed = true;
  }

  private giveBack(seat: Seat) {
    const c = this.chairs[seat];
    if (!c.computer) return;
    c.computer = false;
    if (this.phase === 'play') this.rules.computer(this.state, seat, false);
    this.changed = true;
  }

  private away(c: Chair, now: number): boolean {
    return !c.person || c.gone || (!c.here && now - c.closedAt >= DROPPED_MS) || now - c.heard >= AWAY_MS;
  }

  private begin() {
    this.phase = 'play';
    this.playMs = 0;
    this.end = this.fin = null;
    this.startAt = null;
    for (const c of this.chairs) {
      c.ready = c.again = false;
      c.computerMs = 0;
    }
    this.state = this.rules.start({
      seed: (this.about.seed + this.n * 7919) >>> 0,
      picks: [this.chairs[0].pick, this.chairs[1].pick],
      bots: [!this.chairs[0].person, !this.chairs[1].person],
      setup: this.about.setup,
    });
    this.changed = true;
  }

  /** Runs the match on to `now` and sends what changed. Call it every `rules.tickMs`. */
  tick(now: number) {
    const ms = Math.max(0, Math.min(250, now - this.at));
    this.at = now;
    const [a, b] = this.chairs;
    const people = this.chairs.filter((c) => c.person && !this.away(c, now));
    if (this.phase === 'wait') {
      const left = this.chairs.filter((c) => c.person && !c.gone);
      if (left.length && left.some((c) => c.ready) && (left.every((c) => c.ready) || (this.startAt !== null && now >= this.startAt && people.some((c) => c.ready)))) this.begin();
    } else if (this.phase === 'over') {
      // Another round once everyone still here wants one (a friend who has gone is played by the computer).
      if (people.length && people.every((c) => c.again)) {
        this.n++;
        this.begin();
      }
    } else if (people.length) {
      // With nobody here the round waits, just as it was.
      for (const s of [0, 1] as const) {
        const c = this.chairs[s];
        if (!c.computer && this.away(c, now)) {
          c.computer = true;
          this.changed = true;
          this.rules.computer(this.state, s, true);
        }
        if (c.computer) c.computerMs += ms;
      }
      this.playMs += ms;
      this.rules.tick(this.state, ms);
      const over = this.rules.over(this.state);
      if (over) {
        const share = (c: Chair) => (c.person ? Math.round((100 * c.computerMs) / Math.max(1, this.playMs)) / 100 : 1);
        this.phase = 'over';
        this.end = {
          m: this.about.m, game: this.about.game, n: this.n, winner: over.winner, add: over.add, best: over.best, least: over.least,
          computer: [share(a), share(b)], solo: this.about.solo, secs: Math.round(this.playMs / 1000),
        };
        this.changed = true;
      }
    }
    this.tell(now);
    if (this.phase !== 'wait') for (const s of [0, 1] as const) this.picture(s, now);
  }

  /** The round's result, waiting to be signed (then call `settle`), or null. */
  get unsigned(): DuoEnd | null {
    return this.phase === 'over' && this.end && this.fin === null ? this.end : null;
  }

  settle(fin: string) {
    this.fin = fin;
    for (const s of [0, 1] as const) this.send(s, JSON.stringify({ fin, end: this.end }));
  }

  /** Nobody has done anything for a long while: the sockets can be closed. */
  idle(now: number): boolean {
    return now - this.didAt > IDLE_MS;
  }

  info(seat: Seat, now: number): DuoInfo {
    const view = (c: Chair) => ({ name: c.name, computer: c.computer, gone: c.gone, ready: c.ready, pick: c.pick, again: c.again });
    return {
      seat, phase: this.phase, n: this.n, solo: this.about.solo, seats: [view(this.chairs[0]), view(this.chairs[1])],
      startsIn: this.phase === 'wait' && this.startAt !== null ? Math.max(0, this.startAt - now) : null,
    };
  }

  private tell(now: number) {
    if (!this.changed) return;
    this.changed = false;
    for (const s of [0, 1] as const) if (this.chairs[s].here) this.send(s, JSON.stringify({ r: this.info(s, now) }));
  }

  private picture(seat: Seat, now: number) {
    const c = this.chairs[seat];
    if (!c.here || this.state === null) return;
    if (c.k - c.acked >= HOLD && now - c.sentAt < HOLD_MS) return;
    const text = JSON.stringify(this.rules.view(this.state, seat));
    if (text === c.last) return;
    c.last = text;
    c.sentAt = now;
    this.send(seat, `{"g":${text},"k":${++c.k}}`);
  }
}
