/**
 * A class's Booster Draft room (docs/BOOSTER-PLAN.md): one for each class, always there. Pupils who come in wait in the lobby
 * together; the host starts, computer players fill the empty seats, and somebody who comes in late takes one of those over in
 * the middle of a game. If a device goes quiet the computer plays on until it is back. The Cloudflare object `ClassTable`
 * (cloudflare/duo-rooms/src/table.ts) is only the wiring; two browsers can try it with `npm run duo:rooms`.
 *
 * A device sends: {"i":…} a move for ./table.ts, {"b":"…"} a signed answer, {"go":1} start (the host), {"ch":n} a cheer,
 * {"bye":1} leaving, {"p":n} are you there. The room sends {"r":RoomInfo}, {"g":TableView}, {"ch":[seat,n]}, {"p":n}, and
 * {"fin":"…","end":TableEnd} for each pupil's own result.
 */
import { CHEERS } from '../duo/types';
import { FEWEST_SEATS, HOUSE_NAMES, MOST_SEATS } from './config';
import { boostTable, computerTable, inputTable, places, startTable, tickTable, viewTable, type Table } from './table';

export const TICK_MS = 250;
/** The number `duo` signs answers for a class table with (friends' matches count up from 1 and never get here). */
export const TABLE_MATCH = 900_000_000_001;
/** What the ticket to a class's room says (signed by the server function `booster`). */
export interface TableTicket { game: 'booster'; table: string; p: string; name: string; teacher: boolean; watch: boolean }
const AWAY_MS = 6000;
const DROPPED_MS = 2500;
/** With nobody here this long, the next one in finds a fresh lobby. */
const EMPTY_MS = 60_000;
/** A pupil may start a game when the host (who came first) has not, after this long. */
const HOST_MS = 60_000;
export const IDLE_MS = 15 * 60_000;
const HOUSE_SKILL = 0.35;
const MAX_A_SECOND = 12;

export interface Guest { id: string; name: string; teacher: boolean; watch: boolean }
interface Person extends Guest {
  here: boolean;
  heard: number;
  closedAt: number;
  /** Their seat in the game being played, or null (watching, or it was full). */
  seat: number | null;
  /** ms of this game the computer played for them, and since when they've had the seat. */
  awayMs: number;
  since: number;
  used: string[];
  second: number;
  count: number;
  cheerAt: number;
  last: string;
  sentAt: number;
}
/** A finished game, for one pupil: signed by the room, counted once by the server function `booster`. */
export interface TableEnd { m: 0; game: 'booster'; p: string; key: string; place: number; seats: number; pupils: number; wins: number; crowns: number; seen: number; mine: number; secs: number }
export interface RoomInfo {
  phase: 'lobby' | 'play' | 'over';
  /** Everyone here: name, seat, and whether they are the big screen. */
  people: { name: string; teacher: boolean; watch: boolean; seat: number | null }[];
  /** The seats of the game: name, and is it a computer player. */
  seats: [string, 0 | 1][];
  me: { seat: number | null; host: boolean; canStart: boolean };
  /** ms until anyone may start, when the host is slow (0: now). */
  wait: number;
  game: number;
}
export interface RoomSaved { key: string; n: number; phase: RoomInfo['phase']; table: Table | null; playMs: number; people: { id: string; name: string; teacher: boolean; watch: boolean; seat: number | null; awayMs: number; since: number; used: string[] }[]; ends: Record<string, { end: TableEnd; fin: string }> }

export class ClassRoom {
  phase: RoomInfo['phase'] = 'lobby';
  table: Table | null = null;
  private n = 0;
  private playMs = 0;
  private at: number;
  private people: Person[] = [];
  private changed = true;
  private emptyAt: number;
  private lobbyAt: number;
  private didAt: number;
  private ends: Record<string, { end: TableEnd; fin: string }> = {};
  /** Results waiting to be signed. */
  unsigned: TableEnd[] = [];

  constructor(private key: string, private seed: () => number, private send: (id: string, text: string) => void, now: number, saved?: RoomSaved | null) {
    this.at = this.emptyAt = this.lobbyAt = this.didAt = now;
    if (saved) {
      this.n = saved.n;
      this.phase = saved.phase;
      this.table = saved.table;
      this.playMs = saved.playMs;
      this.ends = saved.ends;
      this.key = saved.key;
      this.people = saved.people.map((p) => ({ ...p, here: false, heard: now, closedAt: now, second: 0, count: 0, cheerAt: 0, last: '', sentAt: 0 }));
    }
  }
  saved(): RoomSaved {
    return {
      key: this.key, n: this.n, phase: this.phase, table: this.table, playMs: this.playMs, ends: this.ends,
      people: this.people.map(({ id, name, teacher, watch, seat, awayMs, since, used }) => ({ id, name, teacher, watch, seat, awayMs, since, used })),
    };
  }
  /** How many pupils are in the room now, for the button on the game's front page. */
  peek() {
    return { here: this.people.filter((p) => p.here && !p.watch).length, playing: this.phase === 'play' };
  }

  join(g: Guest, now: number) {
    if (!this.people.some((p) => p.here) && now - this.emptyAt > EMPTY_MS) this.reset(now);
    let p = this.people.find((x) => x.id === g.id);
    if (!p) {
      p = { ...g, here: true, heard: now, closedAt: now, seat: null, awayMs: 0, since: 0, used: [], second: 0, count: 0, cheerAt: 0, last: '', sentAt: 0 };
      this.people.push(p);
    }
    // From playing to the big screen: their seat goes to the computer.
    if (g.watch && p.seat !== null && this.table && this.phase === 'play') { computerTable(this.table, p.seat, HOUSE_SKILL); p.seat = null; }
    Object.assign(p, g, { here: true, heard: now, last: '' });
    this.didAt = now;
    if (this.phase === 'play' && this.table && !p.watch) {
      if (p.seat === null) this.squeezeIn(p);
      if (p.seat !== null) computerTable(this.table, p.seat, null);
    }
    this.changed = true;
    const e = this.ends[p.id];
    if (e) this.send(p.id, JSON.stringify(e));
  }
  /** A latecomer takes over the computer player who is doing best, so nobody starts far behind. */
  private squeezeIn(p: Person) {
    const t = this.table as Table;
    const free = t.seats.map((s, i) => ({ s, i })).filter(({ s, i }) => s.bot !== null && !this.people.some((x) => x.seat === i));
    if (!free.length) return;
    free.sort((a, b) => b.s.crowns - a.s.crowns);
    p.seat = free[0].i;
    p.awayMs = 0;
    p.since = this.playMs;
    t.seats[p.seat].name = p.name;
    for (const s of t.seats) s.v++;
  }
  drop(id: string, now: number) {
    const p = this.people.find((x) => x.id === id);
    if (!p) return;
    p.here = false;
    p.closedAt = now;
    if (!this.people.some((x) => x.here)) this.emptyAt = now;
    if (this.phase !== 'play') this.changed = true;
  }
  private reset(now: number) {
    this.phase = 'lobby';
    this.table = null;
    this.people = [];
    this.ends = {};
    this.lobbyAt = now;
  }
  /** Teachers host first, then whoever has been here longest. */
  private host(): Person | null {
    const here = this.people.filter((p) => p.here);
    return here.find((p) => p.teacher) ?? here[0] ?? null;
  }
  private canStart(p: Person, now: number) {
    const h = this.host();
    return this.phase !== 'play' && this.people.some((x) => x.here && !x.watch) && (h === p || (!h?.teacher && now - this.lobbyAt >= HOST_MS));
  }

  message(id: string, text: string, now: number): { boost: string } | null {
    const p = this.people.find((x) => x.id === id);
    if (!p || text.length > 1500) return null;
    const second = Math.floor(now / 1000);
    if (p.second !== second) [p.second, p.count] = [second, 0];
    if (++p.count > MAX_A_SECOND) return null;
    let m: Record<string, unknown>;
    try { m = JSON.parse(text) as Record<string, unknown>; } catch { return null; }
    if (!m || typeof m !== 'object' || Array.isArray(m)) return null;
    p.heard = now;
    p.here = true;
    if (typeof m.p === 'number') this.send(id, JSON.stringify({ p: m.p }));
    else this.didAt = now;
    if (this.phase === 'play' && this.table && p.seat !== null) {
      computerTable(this.table, p.seat, null);
      if ('i' in m) inputTable(this.table, p.seat, m.i);
    }
    if (m.go === 1 && this.canStart(p, now)) this.begin();
    if (typeof m.ch === 'number' && Number.isInteger(m.ch) && m.ch >= 0 && m.ch < CHEERS.length && now - p.cheerAt > 2500) {
      p.cheerAt = now;
      // To the pupils' own opponent and the big screen, so thirty cheers don't fly over every device.
      const t = this.table;
      const pair = t && p.seat !== null ? t.pairs.find((x) => x.a === p.seat || x.b === p.seat) : null;
      for (const q of this.people) if (q.here && (q === p || q.watch || (pair && q.seat !== null && (q.seat === pair.a || q.seat === pair.b)))) this.send(q.id, JSON.stringify({ ch: [p.name, m.ch] }));
    }
    if (m.bye === 1) {
      if (this.phase === 'play' && this.table && p.seat !== null) computerTable(this.table, p.seat, HOUSE_SKILL);
      this.people = this.people.filter((x) => x !== p);
      if (!this.people.some((x) => x.here)) this.emptyAt = now;
      this.changed = true;
    }
    return typeof m.b === 'string' ? { boost: m.b } : null;
  }
  /** A checked answer, once each. */
  boost(id: string, b: { id: string; right: boolean }) {
    const p = this.people.find((x) => x.id === id);
    if (!p || p.seat === null || !this.table || this.phase !== 'play' || p.used.includes(b.id)) return;
    p.used = [...p.used.slice(-39), b.id];
    boostTable(this.table, p.seat, b.right);
  }

  private begin() {
    const seed = this.seed();
    // Whoever isn't here any more leaves the list between games.
    this.people = this.people.filter((p) => p.here);
    const pupils = this.people.filter((p) => !p.watch).slice(0, MOST_SEATS);
    const most = Math.max(FEWEST_SEATS, pupils.length + (pupils.length % 2));
    const names = HOUSE_NAMES.map((name, i) => ({ name, k: Math.imul(seed ^ (i * 2654435761), 1597334677) >>> 0 })).sort((a, b) => a.k - b.k).map((x) => x.name);
    // Pupils and computer players mixed round the table.
    const all = [...pupils.map((p) => ({ p: p as Person | null, name: p.name })), ...names.slice(0, most - pupils.length).map((name) => ({ p: null, name }))]
      .map((x, i) => ({ ...x, k: Math.imul(seed + i * 7919, 2654435761) >>> 0 })).sort((a, b) => a.k - b.k);
    for (const p of this.people) Object.assign(p, { seat: null, awayMs: 0, since: 0, last: '' });
    all.forEach((x, i) => { if (x.p) x.p.seat = i; });
    this.table = startTable({ seed, clocks: true, seats: all.map((x) => ({ name: x.name, bot: x.p ? null : HOUSE_SKILL })) });
    this.n++;
    this.phase = 'play';
    this.playMs = 0;
    this.ends = {};
    this.key = `${this.key.split(':')[0]}:${seed.toString(36)}${this.n}`;
    this.changed = true;
  }

  tick(now: number) {
    const ms = Math.max(0, Math.min(1000, now - this.at));
    this.at = now;
    const t = this.table;
    if (this.phase === 'play' && t) {
      const here = this.people.filter((p) => p.here);
      for (const p of this.people) {
        const away = (!p.here && now - p.closedAt >= DROPPED_MS) || (p.here && now - p.heard >= AWAY_MS);
        if (p.seat === null || !away) continue;
        if (t.seats[p.seat].bot === null) computerTable(t, p.seat, HOUSE_SKILL);
        p.awayMs += ms;
      }
      if (here.length) {
        this.playMs += ms;
        tickTable(t, ms);
      }
      if (t.phase === 'over') {
        this.phase = 'over';
        this.lobbyAt = now;
        this.changed = true;
        const place = places(t);
        const real = this.people.filter((p) => p.seat !== null);
        for (const p of real) {
          const i = p.seat as number;
          const s = t.seats[i];
          // Their place among the pupils: a computer player never stands in front of anyone.
          const mine = 1 + real.filter((q) => place[q.seat as number] < place[i]).length;
          const played = Math.max(0, this.playMs - p.since - p.awayMs);
          this.unsigned.push({ m: 0, game: 'booster', p: p.id, key: this.key, place: mine, seats: t.seats.length, pupils: real.length, wins: s.wins, crowns: s.crowns, seen: s.seen.length, mine: Math.round((100 * played) / Math.max(1, this.playMs)) / 100, secs: Math.round(this.playMs / 1000) });
        }
      }
    }
    if (this.phase !== 'play' && this.people.some((p) => p.here && now - p.heard >= 20_000)) {
      for (const p of this.people) if (now - p.heard >= 20_000) p.here = false;
      this.changed = true;
    }
    if (this.changed) {
      this.changed = false;
      for (const p of this.people) if (p.here) this.send(p.id, JSON.stringify({ r: this.info(p, now) }));
    }
    if (t) for (const p of this.people) {
      if (!p.here) continue;
      const text = JSON.stringify(viewTable(t, p.seat));
      // Everyone's little ticks go out at most once a second; my own pack at once.
      if (text === p.last || (now - p.sentAt < 1000 && mineOf(text) === mineOf(p.last))) continue;
      p.last = text;
      p.sentAt = now;
      this.send(p.id, `{"g":${text}}`);
    }
  }
  settle(end: TableEnd, fin: string) {
    this.ends[end.p] = { end, fin };
    this.send(end.p, JSON.stringify({ fin, end }));
  }
  idle(now: number) { return now - this.didAt > IDLE_MS; }

  info(p: Person, now: number): RoomInfo {
    const here = this.people.filter((x) => x.here);
    return {
      phase: this.phase, game: this.n,
      people: here.map((x) => ({ name: x.name, teacher: x.teacher, watch: x.watch, seat: x.seat })),
      seats: (this.table?.seats ?? []).map((s, i) => [s.name, this.people.some((x) => x.seat === i) ? 0 : 1]),
      me: { seat: this.table ? p.seat : null, host: this.host() === p, canStart: this.canStart(p, now) },
      wait: this.phase === 'play' || this.host()?.teacher ? -1 : Math.max(0, HOST_MS - (now - this.lobbyAt)),
    };
  }
}
/** A picture without everyone else's ticks. */
const mineOf = (text: string) => text.replace(/"all":\[(\[[^\]]*\],?)*\]/, '');
