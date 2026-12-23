/**
 * The live rooms for two-player and co-op games (docs/game-guide/12-two-player-live.md): one Durable Object per match keeps
 * the game running. What a match does is shared/duo/room.ts (`DuoRoom`) with the game's own rules (shared/<id>/duo.ts, found
 * by folder); this file is only the wiring.
 *
 *   GET /duo/<game>/<match>/ws?ticket=…   a pupil's WebSocket (ticket from the `duo` server function)
 *   GET /table/<class>/ws|peek?ticket=…   a whole class at one Booster Draft table (./table.ts)
 *
 * The object ticks only while a socket is open. Its state is saved every few seconds, so a publish or a restart carries on
 * from there, and it is wiped six hours after it was last used.
 */
import { DuoRoom, type RoomSaved } from '../../../shared/duo/room';
import { readNote, signNote } from '../../../shared/duo/signed';
import type { DuoBoost, DuoRules, DuoTicket, Seat } from '../../../shared/duo/types';
import { GAMES } from './games.gen.mjs';
import { ClassTable, tableRoute } from './table';

export { ClassTable };

/** The match is saved this often while it is played (and whenever a round starts or ends). */
const SAVE_MS = 3000;
const WIPE_MS = 6 * 3600_000;

// ---- The little of Cloudflare's types this needs (no extra package) ----
export interface CfSocket extends WebSocket {
  serializeAttachment(v: unknown): void;
  deserializeAttachment(): unknown;
}
export interface DurableObjectState {
  acceptWebSocket(ws: CfSocket, tags?: string[]): void;
  getWebSockets(tag?: string): CfSocket[];
  storage: { get<T>(key: string): Promise<T | undefined>; put(key: string, v: unknown): Promise<void>; deleteAll(): Promise<void>; setAlarm(at: number): Promise<void> };
  blockConcurrencyWhile<T>(fn: () => Promise<T>): Promise<T>;
  waitUntil(p: Promise<unknown>): void;
}
export interface Env {
  MATCHES: { idFromName(name: string): unknown; get(id: unknown, opts?: { locationHint?: string }): { fetch(req: Request): Promise<Response> } };
  TABLES: Env['MATCHES'];
  EDGE_SECRET: string;
}
declare const WebSocketPair: { new (): { 0: CfSocket; 1: CfSocket } };

type Ticket = DuoTicket & { p: string };
/** What a socket remembers over a sleep. */
interface Tag { seat: Seat; p: string }

const rulesOf = (game: string): DuoRules | null => (Object.hasOwn(GAMES, game) ? GAMES[game] : null);

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/table/')) return tableRoute(req, url, env);
    const at = /^\/duo\/([a-z][a-z0-9-]{1,30})\/(\d{1,15})\/ws$/.exec(url.pathname);
    if (!at) return url.pathname === '/' ? new Response(`Two-player rooms: ${Object.keys(GAMES).join(', ')}`) : new Response('Not found', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket only', { status: 426 });
    const t = await readNote<Ticket>(env.EDGE_SECRET, 'ticket', url.searchParams.get('ticket'), Date.now());
    if (!t || t.game !== at[1] || t.m !== Number(at[2]) || (t.seat !== 0 && t.seat !== 1) || t.solo) return new Response('Bad ticket', { status: 403 });
    if (!rulesOf(t.game)) return new Response('No such game', { status: 404 });
    // Matches run near the schools ("oc": Oceania). Match numbers are one list for every game.
    const stub = env.MATCHES.get(env.MATCHES.idFromName(`match-${t.m}`), { locationHint: 'oc' });
    return stub.fetch(new Request('https://match/ws', { headers: { Upgrade: 'websocket', 'x-ticket': encodeURIComponent(JSON.stringify(t)) } }));
  },
};

export class DuoMatch {
  private room: DuoRoom | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private savedAt = 0;
  private savedAs = '';
  private signing = false;

  constructor(private ctx: DurableObjectState, private env: Env) {
    void ctx.blockConcurrencyWhile(async () => {
      const saved = await ctx.storage.get<RoomSaved>('room');
      if (saved) this.open(saved.about, saved);
      for (const ws of ctx.getWebSockets()) {
        const t = ws.deserializeAttachment() as Tag | null;
        if (t) this.room?.join(t.seat, Date.now());
      }
      if (ctx.getWebSockets().length) this.wake();
    });
  }

  private open(about: DuoTicket, saved?: RoomSaved) {
    const rules = rulesOf(about.game);
    if (!rules) return;
    this.room = new DuoRoom(rules, about, (seat, text) => {
      for (const ws of this.ctx.getWebSockets(`seat-${seat}`)) try { ws.send(text); } catch { /* closing */ }
    }, Date.now(), saved);
  }

  async fetch(req: Request): Promise<Response> {
    const { p, ...about } = JSON.parse(decodeURIComponent(req.headers.get('x-ticket') ?? '')) as Ticket;
    if (!this.room) {
      this.open(about);
      await this.ctx.storage.setAlarm(Date.now() + WIPE_MS);
    }
    if (!this.room) return new Response('No such game', { status: 404 });
    // One device a seat: the newest one plays.
    for (const old of this.ctx.getWebSockets(`seat-${about.seat}`)) {
      old.serializeAttachment(null);
      try { old.close(4000, 'replaced'); } catch { /* already gone */ }
    }
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1], [`seat-${about.seat}`]);
    pair[1].serializeAttachment({ seat: about.seat, p } satisfies Tag);
    this.room.join(about.seat, Date.now());
    this.wake();
    return new Response(null, { status: 101, webSocket: pair[0] } as ResponseInit);
  }

  async webSocketMessage(ws: CfSocket, msg: string | ArrayBuffer) {
    const t = ws.deserializeAttachment() as Tag | null;
    if (!t || !this.room || typeof msg !== 'string') return;
    const back = this.room.message(t.seat, msg, Date.now());
    if (back) {
      const b = await readNote<DuoBoost & { m: number; p: string }>(this.env.EDGE_SECRET, 'boost', back.boost, Date.now());
      if (b && b.m === this.room.about.m && b.p === t.p) this.room.boost(t.seat, b, Date.now());
    }
    this.wake();
  }

  webSocketClose(ws: CfSocket, code: number) {
    const t = ws.deserializeAttachment() as Tag | null;
    if (t && !this.ctx.getWebSockets(`seat-${t.seat}`).some((o) => o !== ws && o.deserializeAttachment())) this.room?.drop(t.seat, Date.now());
    try { ws.close(code === 1005 || code === 1006 ? 1000 : code, 'bye'); } catch { /* already closed */ }
  }

  webSocketError(ws: CfSocket) {
    this.webSocketClose(ws, 1011);
  }

  async alarm() {
    if (this.ctx.getWebSockets().length) return this.ctx.storage.setAlarm(Date.now() + WIPE_MS);
    await this.ctx.storage.deleteAll();
    this.room = null;
  }

  private wake() {
    if (this.timer || !this.room) return;
    this.timer = setInterval(() => this.tick(), rulesOf(this.room.about.game)?.tickMs ?? 100);
  }

  private stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  private tick() {
    const room = this.room;
    if (!room) return this.stop();
    const now = Date.now();
    const sockets = this.ctx.getWebSockets();
    if (room.idle(now)) for (const ws of sockets) try { ws.close(4001, 'idle'); } catch { /* already gone */ }
    if (!sockets.length || room.idle(now)) {
      this.stop();
      this.save(now);
      return;
    }
    room.tick(now);
    const end = room.unsigned;
    if (end && !this.signing) {
      this.signing = true;
      const done = signNote(this.env.EDGE_SECRET, 'end', end, now).then((fin) => {
        room.settle(fin);
        this.save(now);
      }).finally(() => {
        this.signing = false;
      });
      this.ctx.waitUntil(done);
    }
    const as = `${room.phase}:${room.n}`;
    if (as !== this.savedAs || (room.phase === 'play' && now - this.savedAt >= SAVE_MS)) this.save(now);
  }

  private save(now: number) {
    if (!this.room) return;
    this.savedAt = now;
    this.savedAs = `${this.room.phase}:${this.room.n}`;
    this.ctx.waitUntil(this.ctx.storage.put('room', this.room.saved()));
  }
}
