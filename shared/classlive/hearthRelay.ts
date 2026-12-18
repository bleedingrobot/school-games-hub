/**
 * Hearthlight's relay inside a Class Live Cloudflare room (docs/HEARTH-PLAN.md section 4). Hearthlight's own relay
 * (MIT, server/relay.mjs of github.com/Hearthlight/hearthlight.github.io) passes the phones' messages to the big screen
 * and back; this one does the same with one change: every hero is a **crew's**. The crew's steering pupil's pad (the
 * game's pad.html in a frame) speaks for the whole crew as one phone, `crew-<n>`, and the steering swaps to the next
 * crewmate every DRIVE_MS. Pure: the Durable Object (cloudflare/classlive-edge) gives it its sockets.
 *
 * Safety (Hearthlight's chat and remote play are off here): a pad may only send the message kinds in PAD_KINDS (no
 * typed chat, no names, no remote video, no host menu); its hello's name is always the crew's name.
 */

/** Each crewmate steers this long, then the next one in the crew. */
export const DRIVE_MS = 180_000;
/** Up to 8 heroes: Hearthlight's Party Mode seats. */
export const MAX_CREWS = 8;
/** A pad message bigger than this is dropped (Hearthlight's relay: 16 KB). */
export const PAD_MSG_MAX = 16 << 10;
/** Pad messages a second (a stick sends ~30), with a burst. */
export const PAD_RATE = 120;
export const PAD_BURST = 240;

/** What a steering pad may tell the big screen (everything else is dropped). */
export const PAD_KINDS: ReadonlySet<string> = new Set([
  'hi', 'start', 'in', 'b', 'hb', 'look', 'cls', 'ready', 'pick', 'tame', 'talent', 'talentReset', 'gear', 'mount', 'pet', 'quick', 'emote', 'unstuck', 'goto', 'camp', 'mapReq', 'rejoin',
]);

export interface HlCrew { n: number; name: string; members: string[] }
export interface HlSync { live: boolean; crews: HlCrew[] }
export interface HlSock { send(s: string): void; close(code: number, why: string): void }

/** What a pupil's own Class Live socket hears: their crew, who steers it and until when. */
export interface HlYou { hl: { crew: number; driver: string | null; until: number; you: boolean } }

export interface HlSaved { drivers: [number, string, number][] }

export interface HlIO {
  host(): HlSock | null;
  /** This pupil's Hearthlight pad socket, if open. */
  pad(who: string): HlSock | null;
  /** This pupil's own Class Live socket, if open (they have the game open). */
  watch(who: string): HlSock | null;
  save(s: HlSaved): void;
}

export const crewPad = (n: number) => `crew-${n}`;

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

export class HearthRelay {
  live = false;
  crews: HlCrew[] = [];
  drivers = new Map<number, { who: string; since: number }>();
  private buckets = new Map<string, { n: number; t: number }>();

  constructor(private io: HlIO, private driveMs = DRIVE_MS) {}

  restore(s: HlSaved | undefined) {
    for (const [n, who, since] of s?.drivers ?? []) this.drivers.set(n, { who, since });
  }

  crewOf(who: string): HlCrew | null {
    return this.crews.find((c) => c.members.includes(who)) ?? null;
  }

  isDriver(who: string): boolean {
    const c = this.crewOf(who);
    return !!c && this.drivers.get(c.n)?.who === who;
  }

  /** The server's crews (each save of a Hearthlight room). */
  applySync(s: HlSync, now: number) {
    const was = new Map(this.crews.map((c) => [c.n, c.members.join(',')]));
    this.live = !!s.live;
    this.crews = (Array.isArray(s.crews) ? s.crews : []).slice(0, MAX_CREWS)
      .filter((c) => isObj(c) && Number.isInteger(c.n) && Array.isArray(c.members))
      .map((c) => ({ n: c.n, name: String(c.name ?? '').slice(0, 20), members: c.members.filter((m): m is string => typeof m === 'string') }));
    for (const [n, d] of [...this.drivers]) {
      const c = this.crews.find((x) => x.n === n);
      if (!c || !c.members.includes(d.who)) this.setDriver(n, null, now);
    }
    this.tick(now);
    for (const c of this.crews) if (was.get(c.n) !== c.members.join(',')) this.tell(c);
  }

  /** Steering passes on when a turn is up or the steerer has gone; a crew with nobody steering gets someone. */
  tick(now: number) {
    let changed = false;
    for (const c of this.crews) {
      const d = this.drivers.get(c.n);
      const here = c.members.filter((m) => !!this.io.watch(m));
      if (!this.live || !here.length) {
        if (d && !this.io.watch(d.who) && !this.io.pad(d.who)) { this.setDriver(c.n, null, now); changed = true; }
        continue;
      }
      const gone = d && !this.io.watch(d.who) && !this.io.pad(d.who);
      if (!d || gone || now - d.since >= this.driveMs) {
        const from = d ? c.members.indexOf(d.who) : -1;
        let next: string | null = null;
        for (let k = 1; k <= c.members.length; k++) {
          const m = c.members[(from + k + c.members.length) % c.members.length];
          if (this.io.watch(m)) { next = m; break; }
        }
        if (next && next !== d?.who) { this.setDriver(c.n, next, now); changed = true; }
        else if (d && next === d.who && now - d.since >= this.driveMs) { d.since = now; changed = true; this.tell(c); }
      }
    }
    if (changed) this.save();
  }

  private setDriver(n: number, who: string | null, now: number) {
    const old = this.drivers.get(n);
    if (old) {
      const pad = this.io.pad(old.who);
      if (pad) {
        pad.close(4001, 'swap');
        this.io.host()?.send(JSON.stringify({ t: 'leave', id: crewPad(n) }));
      }
    }
    if (who) this.drivers.set(n, { who, since: now });
    else this.drivers.delete(n);
    const c = this.crews.find((x) => x.n === n);
    if (c) this.tell(c);
  }

  private save() {
    this.io.save({ drivers: [...this.drivers].map(([n, d]) => [n, d.who, d.since]) });
  }

  /** Every crewmate hears who steers now. */
  private tell(c: HlCrew) {
    for (const m of c.members) this.tellOne(m, c);
  }

  tellOne(who: string, c = this.crewOf(who)) {
    const sock = this.io.watch(who);
    if (!sock || !c) return;
    const d = this.drivers.get(c.n);
    const you: HlYou = { hl: { crew: c.n, driver: d?.who ?? null, until: d ? d.since + this.driveMs : 0, you: d?.who === who } };
    sock.send(JSON.stringify(you));
  }

  /** A pupil's pad wants in: only the crew's steerer. */
  padOpen(who: string): boolean {
    const c = this.crewOf(who);
    if (!c || this.drivers.get(c.n)?.who !== who) return false;
    const host = this.io.host();
    this.io.pad(who)?.send(JSON.stringify({ t: 'hello', code: 'HUBS', host: !!host }));
    host?.send(JSON.stringify({ t: 'join', id: crewPad(c.n) }));
    return true;
  }

  padClosed(who: string) {
    const c = this.crewOf(who);
    if (c && this.drivers.get(c.n)?.who === who) this.io.host()?.send(JSON.stringify({ t: 'leave', id: crewPad(c.n) }));
  }

  /** A steering pad's message, checked, to the big screen as the crew's phone. */
  padMessage(who: string, raw: string, now: number) {
    if (raw.length > PAD_MSG_MAX || !this.take(who, now)) return;
    const c = this.crewOf(who);
    if (!c || this.drivers.get(c.n)?.who !== who) return;
    let d: unknown;
    try {
      d = JSON.parse(raw);
    } catch {
      return;
    }
    if (!isObj(d) || typeof d.t !== 'string' || !PAD_KINDS.has(d.t)) return;
    if (d.t === 'hi') {
      d = { t: 'hi', name: c.name, look: d.look, cls: d.cls };
    }
    this.io.host()?.send(JSON.stringify({ t: 'msg', id: crewPad(c.n), d }));
  }

  /** The big screen (re)connected: its room, and the crews whose steerers are here. */
  hostOpen() {
    const host = this.io.host();
    if (!host) return;
    host.send(JSON.stringify({ t: 'room', code: 'HUBS', token: '', remote: false, frames: 0, iceServers: [] }));
    for (const c of this.crews) {
      const d = this.drivers.get(c.n);
      if (d && this.io.pad(d.who)) {
        host.send(JSON.stringify({ t: 'join', id: crewPad(c.n) }));
        this.io.pad(d.who)?.send(JSON.stringify({ t: 'hostback' }));
      }
    }
  }

  hostClosed() {
    for (const d of this.drivers.values()) this.io.pad(d.who)?.send(JSON.stringify({ t: 'hostgone' }));
  }

  /** The big screen's message: to one crew's steering pad, or every one. Only `send` is passed on. */
  hostMessage(raw: string) {
    let m: unknown;
    try {
      m = JSON.parse(raw);
    } catch {
      return;
    }
    if (!isObj(m) || m.t !== 'send' || typeof m.id !== 'string' || !isObj(m.d)) return;
    const payload = JSON.stringify(m.d);
    if (m.id === '*') {
      for (const d of this.drivers.values()) this.io.pad(d.who)?.send(payload);
      return;
    }
    const n = /^crew-(\d)$/.exec(m.id);
    const d = n ? this.drivers.get(Number(n[1])) : undefined;
    if (d) this.io.pad(d.who)?.send(payload);
  }

  private take(who: string, now: number): boolean {
    const b = this.buckets.get(who) ?? { n: PAD_BURST, t: now };
    b.n = Math.min(PAD_BURST, b.n + ((now - b.t) / 1000) * PAD_RATE);
    b.t = now;
    this.buckets.set(who, b);
    if (b.n < 1) return false;
    b.n -= 1;
    return true;
  }
}
