/**
 * Class Live's Cloudflare Worker (docs/plans/classlive-edge/PLAN.md): one Durable Object per Class Live room keeps the
 * room's spots in memory. The rules for spots are shared/classlive/edge.ts (`EdgeRoom`); this file is only the wiring.
 *
 *   /sd/<id>/ws and /sd/<id>/sync: the same for a Class Showdown room (C7), in its own object `sd-<id>`.
 *   GET  /iron/<id>/ws?ticket=…   an Iron Thunder live race (docs/IRON-PLAN.md, section 8): object `IronRace`, rules in
 *                                 shared/iron/room.ts; tickets from the `iron` server function.
 *   GET  /room/<id>/ws?ticket=…   a device's WebSocket (ticket from the classlive server function)
 *        …&role=host|pad          Hearthlight (docs/HEARTH-PLAN.md): the game on the big screen, or a crew's steering
 *                                 pad, relayed by `HearthRelay` (shared/classlive/hearthRelay.ts) in the same room
 *   POST /room/<id>/sync          the server function: who is a ghost, who it moved          (Bearer EDGE_SECRET)
 *   GET  /room/<id>/positions     the server function: every spot, to check for catches      (Bearer EDGE_SECRET)
 *   GET  /room/<id>/board?round=n Colour Clash: the paint board, to count a round              (Bearer EDGE_SECRET)
 *   POST /room/<id>/bomb          Colour Clash: a bomb's tiles                               (Bearer EDGE_SECRET)
 *
 * Devices send `{"m":[x,y]}` (pupils) or "ping"; the room sends pupils `{"s":PupilFrame}` and the projector
 * `{"p":{id:[x,y]}}` every 100 ms while something changed (at least every second). With the WebSocket Hibernation API
 * the object can sleep once every socket has closed and wake on the next one.
 */
import { EDGE_IDLE_MS, EDGE_TICK_MS, EdgeRoom, makeTicket, readTicket, type EdgeSync } from '../../../shared/classlive/edge';
import { IronRoom, type RoomSaved } from '../../../shared/iron/room';
import { HearthRelay, type HlSaved, type HlSock, type HlSync } from '../../../shared/classlive/hearthRelay';

/** Colour Clash: the board is saved this often while it changes, so a restarted room keeps the paint. */
const BOARD_SAVE_MS = 2000;
type SavedBoard = { round: number; tiles: [number, number][]; painted: [string, number][] };

// ---- The little of Cloudflare's types this needs (no extra package) ----
interface CfSocket extends WebSocket {
  serializeAttachment(v: unknown): void;
  deserializeAttachment(): unknown;
}
interface DurableObjectState {
  acceptWebSocket(ws: CfSocket, tags?: string[]): void;
  getWebSockets(tag?: string): CfSocket[];
  setWebSocketAutoResponse(pair: unknown): void;
  storage: { get<T>(key: string): Promise<T | undefined>; put(key: string, v: unknown): Promise<void>; deleteAll?(): Promise<void> };
  blockConcurrencyWhile<T>(fn: () => Promise<T>): Promise<T>;
}
interface Stub { fetch(req: Request): Promise<Response> }
interface Namespace { idFromName(name: string): unknown; get(id: unknown, opts?: { locationHint?: string }): Stub }
interface Env { ROOMS: Namespace; IRON: Namespace; EDGE_SECRET: string }
declare const WebSocketPair: { new (): { 0: CfSocket; 1: CfSocket } };
declare const WebSocketRequestResponsePair: { new (req: string, res: string): unknown };

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const secretOk = (req: Request, env: Env) => !!env.EDGE_SECRET && req.headers.get('Authorization') === `Bearer ${env.EDGE_SECRET}`;

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const iron = /^\/iron\/(\d{1,15})\/ws$/.exec(url.pathname);
    if (iron) {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket only', { status: 426 });
      const id = Number(iron[1]);
      const t = await readTicket(env.EDGE_SECRET, url.searchParams.get('ticket') ?? '', id, Date.now(), 'iron');
      if (!t || typeof t.s !== 'number' || typeof t.c !== 'string') return new Response('Bad ticket', { status: 403 });
      const headers = new Headers({ Upgrade: 'websocket', 'x-racer': String(t.s), 'x-car': t.c, 'x-name': encodeURIComponent(t.n ?? ''), 'x-live': String(id), 'x-wear': JSON.stringify(Array.isArray(t.w) ? t.w.slice(0, 5) : []) });
      const stub = env.IRON.get(env.IRON.idFromName(`iron-${id}`), { locationHint: 'oc' });
      return stub.fetch(new Request('https://race/ws', { headers }));
    }
    // Class Showdown rooms (C7) are /sd/<id>/(ws|sync): their own Durable Object names and tickets, since a room number means a different room there.
    const sd = /^\/sd\/(\d{1,15})\/(ws|sync)$/.exec(url.pathname);
    const m = sd ?? /^\/room\/(\d{1,15})\/(ws|sync|positions|board|bomb)$/.exec(url.pathname);
    if (!m) return url.pathname === '/' ? new Response('Class Live rooms') : new Response('Not found', { status: 404 });
    const room = Number(m[1]);
    const what = m[2];
    const headers = new Headers({ 'x-room': String(room) });
    if (what === 'ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket only', { status: 426 });
      const t = await readTicket(env.EDGE_SECRET, url.searchParams.get('ticket') ?? '', room, Date.now(), sd ? 'sd' : undefined);
      if (!t) return new Response('Bad ticket', { status: 403 });
      headers.set('x-who', t.u);
      headers.set('x-kind', t.k);
      headers.set('Upgrade', 'websocket');
    } else if (!secretOk(req, env)) return new Response('No', { status: 403 });
    // Rooms start near the school ("oc": Oceania).
    const stub = env.ROOMS.get(env.ROOMS.idFromName(`${sd ? 'sd' : 'room'}-${room}`), { locationHint: 'oc' });
    return stub.fetch(new Request(`https://room/${what}${url.search}`, { method: req.method, headers, body: what === 'sync' || what === 'bomb' ? await req.text() : undefined }));
  },
};

type Tag = { who: string; kind: 'p' | 't'; x?: number; y?: number; /** Hearthlight's own sockets (the game's frame), not Class Live's. */ hl?: 'host' | 'pad' };

const HL_HOST = 'hl-host';
const hlTag = (who: string) => `hl:${who}`;

export class GhostRoom {
  private room = new EdgeRoom();
  private timer: ReturnType<typeof setInterval> | null = null;
  private sent = -1;
  private sentAt = 0;
  /** Sockets that have had the whole paint board. */
  private hasBoard = new WeakSet<CfSocket>();
  private boardSavedAt = 0;
  private boardVersion = -1;
  /** Hearthlight: the crews' steering pads to the big screen. */
  private hl: HearthRelay;

  constructor(private ctx: DurableObjectState, _env: Env) {
    const one = (tag: string): HlSock | null => ctx.getWebSockets(tag)[0] ?? null;
    this.hl = new HearthRelay({
      host: () => one(HL_HOST),
      pad: (who) => one(hlTag(who)),
      watch: (who) => ctx.getWebSockets(who).find((ws) => !(ws.deserializeAttachment() as Tag | null)?.hl) ?? null,
      save: (v) => { void ctx.storage.put('hlDrivers', v); },
    });
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    // Woken from sleep: the last sync from storage, the spots from the sockets.
    void ctx.blockConcurrencyWhile(async () => {
      const s = await ctx.storage.get<EdgeSync>('sync');
      if (s) this.room.applySync({ ...s, places: [] }, Date.now());
      const hl = await ctx.storage.get<HlSync>('hl');
      this.hl.restore(await ctx.storage.get<HlSaved>('hlDrivers'));
      if (hl) this.hl.applySync(hl, Date.now());
      const b = await ctx.storage.get<SavedBoard>('board');
      if (b && b.round === this.room.board.round) this.room.board = { round: b.round, tiles: new Map(b.tiles), painted: new Map(b.painted) };
      for (const ws of ctx.getWebSockets()) {
        const tag = ws.deserializeAttachment() as Tag | null;
        if (tag?.kind === 'p' && typeof tag.x === 'number' && typeof tag.y === 'number') this.room.spots.set(tag.who, { x: tag.x, y: tag.y, at: 0, placedAt: null });
      }
    });
  }

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === '/positions') return json(this.room.positions());
    if (url.pathname === '/board') return json(this.room.boardOf(Number(url.searchParams.get('round')) || 0));
    if (url.pathname === '/bomb') {
      let b: { round?: unknown; team?: unknown; player?: unknown; tiles?: unknown };
      try {
        b = (await req.json()) as typeof b;
      } catch {
        return new Response('Bad bomb', { status: 400 });
      }
      if (typeof b.player !== 'string' || !Array.isArray(b.tiles)) return new Response('Bad bomb', { status: 400 });
      this.room.paint(Number(b.round), Number(b.team), b.player, b.tiles.map(Number));
      this.wake();
      return json({ ok: true });
    }
    if (url.pathname === '/sync') {
      let s: EdgeSync;
      try {
        s = (await req.json()) as EdgeSync;
      } catch {
        return new Response('Bad sync', { status: 400 });
      }
      if (!s || typeof s.roles !== 'object' || !Array.isArray(s.places) || !Array.isArray(s.teleports)) return new Response('Bad sync', { status: 400 });
      const had = this.room.roomView?.n ?? -1;
      // An older save's sync arriving late isn't kept (only its moves are).
      if (this.room.applySync(s, Date.now())) await this.ctx.storage.put('sync', { ...s, places: [] });
      if (s.hl) {
        this.hl.applySync(s.hl, Date.now());
        await this.ctx.storage.put('hl', s.hl);
      }
      // A new room view goes to every pupil's device straight away (C4), not on the next frame.
      const rv = this.room.roomView;
      if (rv && rv.n > had) {
        const msg = JSON.stringify(rv);
        for (const ws of this.ctx.getWebSockets()) {
          const tag = ws.deserializeAttachment() as Tag | null;
          if (tag?.kind === 'p') try { ws.send(msg); } catch { /* closing */ }
        }
      }
      this.wake();
      return json({ ok: true });
    }
    // A device's WebSocket.
    const who = req.headers.get('x-who') ?? '';
    const kind = req.headers.get('x-kind') === 't' ? 't' : 'p';
    if (!who) return new Response('No', { status: 403 });
    const role = url.searchParams.get('role');
    if (role === 'host' || role === 'pad') return this.hlSocket(who, kind, role);
    // One socket each: a reconnecting iPad replaces its old one.
    for (const old of this.ctx.getWebSockets(who)) try { old.close(4000, 'replaced'); } catch { /* already gone */ }
    const pair = new WebSocketPair();
    const server = pair[1];
    this.ctx.acceptWebSocket(server, [who, kind]);
    server.serializeAttachment({ who, kind } satisfies Tag);
    // A pupil who just (re)connected gets the room view at once.
    if (kind === 'p' && this.room.roomView) try { server.send(JSON.stringify(this.room.roomView)); } catch { /* closing */ }
    if (kind === 'p') this.hl.tellOne(who);
    this.sent = -1;
    this.wake();
    return new Response(null, { status: 101, webSocket: pair[0] } as ResponseInit);
  }

  /** Hearthlight's own sockets: the game on the teacher's big screen (`host`), or a crew's steering pad. */
  private hlSocket(who: string, kind: 'p' | 't', role: 'host' | 'pad'): Response {
    if ((role === 'host') !== (kind === 't')) return new Response('No', { status: 403 });
    const tag = role === 'host' ? HL_HOST : hlTag(who);
    for (const old of this.ctx.getWebSockets(tag)) try { old.close(4000, 'replaced'); } catch { /* already gone */ }
    const pair = new WebSocketPair();
    const server = pair[1];
    this.ctx.acceptWebSocket(server, [tag, 'hl']);
    server.serializeAttachment({ who, kind, hl: role } satisfies Tag);
    if (role === 'host') this.hl.hostOpen();
    else {
      this.hl.tick(Date.now());
      if (!this.hl.padOpen(who)) try { server.close(4003, 'not steering'); } catch { /* gone */ }
    }
    this.wake();
    return new Response(null, { status: 101, webSocket: pair[0] } as ResponseInit);
  }

  webSocketMessage(ws: CfSocket, msg: string | ArrayBuffer) {
    if (typeof msg !== 'string') return;
    const tag = ws.deserializeAttachment() as Tag | null;
    if (tag?.hl === 'host') return this.hl.hostMessage(msg);
    if (tag?.hl === 'pad') return this.hl.padMessage(tag.who, msg, Date.now());
    if (msg.length > 200) return;
    if (!tag || tag.kind !== 'p') return;
    let m: unknown;
    try {
      m = (JSON.parse(msg) as { m?: unknown }).m;
    } catch {
      return;
    }
    if (!Array.isArray(m) || m.length !== 2) return;
    if (this.room.move(tag.who, m[0], m[1], Date.now())) {
      const p = this.room.spots.get(tag.who)!;
      ws.serializeAttachment({ ...tag, x: p.x, y: p.y } satisfies Tag);
    }
    this.wake();
  }

  webSocketClose(ws: CfSocket, code: number) {
    const tag = ws.deserializeAttachment() as Tag | null;
    try { ws.close(code === 1005 ? 1000 : code, 'bye'); } catch { /* already closed */ }
    if (tag?.hl === 'host') this.hl.hostClosed();
    else if (tag?.hl === 'pad') this.hl.padClosed(tag.who);
  }

  webSocketError(ws: CfSocket) {
    try { ws.close(1011, 'error'); } catch { /* already closed */ }
  }

  /**
   * Sends while there are sockets (at least every second: invisibility runs out on the clock); stops when the last one
   * closes, so the object can sleep. A message or a sync wakes it again.
   */
  private wake() {
    if (this.timer) return;
    this.timer = setInterval(() => {
      const sockets = this.ctx.getWebSockets();
      const now = Date.now();
      if (!sockets.length) {
        clearInterval(this.timer!);
        this.timer = null;
        return;
      }
      // Hearthlight: the steering passes on when a turn is up or a steerer has gone.
      if (this.hl.crews.length) this.hl.tick(now);
      if (this.room.version === this.sent && now - this.sentAt < EDGE_IDLE_MS) return;
      this.sent = this.room.version;
      this.sentAt = now;
      let teacher: string | null = null;
      const paint = this.room.paintFrame(false);
      for (const ws of sockets) {
        const tag = ws.deserializeAttachment() as Tag | null;
        if (!tag || tag.hl) continue;
        // Colour Clash: a device's first frame has the whole board, later ones what changed.
        const c = paint && !this.hasBoard.has(ws) ? this.room.paintFrame(true) : paint;
        if (paint) this.hasBoard.add(ws);
        try {
          if (tag.kind === 't') ws.send(c === paint ? (teacher ??= JSON.stringify({ p: this.room.teacherView(), c })) : JSON.stringify({ p: this.room.teacherView(), c }));
          else ws.send(JSON.stringify({ s: this.room.frameFor(tag.who, now), c }));
        } catch {
          // A socket closing: the next frame skips it.
        }
      }
      this.room.delta = [];
      if (paint && this.room.version !== this.boardVersion && now - this.boardSavedAt >= BOARD_SAVE_MS) {
        this.boardSavedAt = now;
        this.boardVersion = this.room.version;
        const b = this.room.board;
        void this.ctx.storage.put('board', { round: b.round, tiles: [...b.tiles], painted: [...b.painted] } satisfies SavedBoard);
      }
    }, EDGE_TICK_MS);
  }
}

type IronTag = { racer: number; car: string; name: string; ready?: boolean; live?: number; wear?: string[] };
/** An arena game's signed result lasts this long (the finish is sent at once, or retried soon after). */
const FIN_MS = 3 * 3600_000;

/**
 * An Iron Thunder live race (docs/IRON-PLAN.md, section 8): the rules are shared/iron/room.ts (`IronRoom`); this is only
 * the wiring. One message to every device every 0.1 s while anything changed; stops when the last socket closes.
 */
export class IronRace {
  private room = new IronRoom();
  private timer: ReturnType<typeof setInterval> | null = null;
  private savedRace = false;
  /** An arena game: the live race's number, the signed final order once settled, and the score version last saved. */
  private live = 0;
  private fin: string | null = null;
  private signing = false;
  private savedScore = 0;
  private scoreSavedAt = 0;

  constructor(private ctx: DurableObjectState, private env: Env) {
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    // Woken from sleep: the race (if it started) from storage, the racers from their sockets.
    void ctx.blockConcurrencyWhile(async () => {
      const s = await ctx.storage.get<RoomSaved>('race');
      this.room.restore(s);
      this.savedRace = !!s;
      this.fin = (await ctx.storage.get<string>('fin')) ?? null;
      const now = Date.now();
      for (const ws of ctx.getWebSockets()) {
        const t = ws.deserializeAttachment() as IronTag | null;
        if (t) this.room.join(t.racer, t.car, t.name, now, !!t.ready, t.wear);
        if (t?.live) this.live = t.live;
      }
    });
  }

  async fetch(req: Request): Promise<Response> {
    const racer = Number(req.headers.get('x-racer'));
    const car = req.headers.get('x-car') ?? '';
    let name = '';
    try {
      name = decodeURIComponent(req.headers.get('x-name') ?? '').slice(0, 30);
    } catch { /* no name */ }
    let wear: string[] = [];
    try {
      const w = JSON.parse(req.headers.get('x-wear') ?? '[]');
      if (Array.isArray(w)) wear = w.filter((id): id is string => typeof id === 'string' && id.length <= 30).slice(0, 5);
    } catch { /* plain car */ }
    if (!Number.isInteger(racer) || racer < 0 || racer > 3 || !car) return new Response('No', { status: 403 });
    const live = Number(req.headers.get('x-live'));
    if (Number.isInteger(live) && live > 0) this.live = live;
    for (const old of this.ctx.getWebSockets(String(racer))) try { old.close(4000, 'replaced'); } catch { /* already gone */ }
    const pair = new WebSocketPair();
    const server = pair[1];
    this.ctx.acceptWebSocket(server, [String(racer)]);
    server.serializeAttachment({ racer, car, name, live: this.live, wear } satisfies IronTag);
    for (const m of this.room.join(racer, car, name, Date.now(), false, wear)) try { server.send(m); } catch { /* closing */ }
    if (this.fin) try { server.send(JSON.stringify({ fin: this.fin })); } catch { /* closing */ }
    this.wake();
    return new Response(null, { status: 101, webSocket: pair[0] } as ResponseInit);
  }

  webSocketMessage(ws: CfSocket, msg: string | ArrayBuffer) {
    if (typeof msg !== 'string') return;
    const t = ws.deserializeAttachment() as IronTag | null;
    if (!t) return;
    const back = this.room.message(t.racer, msg, Date.now());
    if (back) try { ws.send(back); } catch { /* closing */ }
    const r = this.room.racers.get(t.racer);
    if (r?.ready && !t.ready) ws.serializeAttachment({ ...t, ready: true } satisfies IronTag);
    if (!this.savedRace) {
      const s = this.room.saved();
      if (s) {
        this.savedRace = true;
        void this.ctx.storage.put('race', s);
      }
    }
    this.wake();
  }

  webSocketClose(ws: CfSocket, code: number) {
    const t = ws.deserializeAttachment() as IronTag | null;
    if (t && !this.ctx.getWebSockets(String(t.racer)).some((o) => o !== ws)) this.room.leave(t.racer, Date.now());
    try { ws.close(code === 1005 ? 1000 : code, 'bye'); } catch { /* already closed */ }
  }

  webSocketError(ws: CfSocket) {
    try { ws.close(1011, 'error'); } catch { /* already closed */ }
  }

  private wake() {
    if (this.timer) return;
    this.timer = setInterval(() => {
      const sockets = this.ctx.getWebSockets();
      if (!sockets.length) {
        clearInterval(this.timer!);
        this.timer = null;
        return;
      }
      const msg = this.room.tick(Date.now());
      const s = this.room.saved();
      const now = Date.now();
      // Saved when cars are taken over, and an arena game's score at most every 5 s while it changes.
      const scoreDue = this.room.scoreVersion !== this.savedScore && now - this.scoreSavedAt > 5000;
      if (s && (this.room.taken.size !== this.lastTaken || scoreDue)) {
        this.lastTaken = this.room.taken.size;
        this.savedScore = this.room.scoreVersion;
        this.scoreSavedAt = now;
        void this.ctx.storage.put('race', s);
      }
      if (this.room.final && !this.fin && !this.signing && this.live > 0) this.sign(this.room.final);
      if (!msg) return;
      for (const ws of sockets) try { ws.send(msg); } catch { /* closing */ }
    }, EDGE_TICK_MS);
  }

  private lastTaken = 0;

  /** An arena game is over: its order, signed for the `iron` function's live-finish (shared/iron/arena.ts), to everyone. */
  private sign(order: number[]) {
    this.signing = true;
    void makeTicket(this.env.EDGE_SECRET, { r: this.live, u: 'result', k: 't', e: Date.now() + FIN_MS, g: 'iron', p: order }).then(async (t) => {
      this.fin = t;
      await this.ctx.storage.put('fin', t);
      const msg = JSON.stringify({ fin: t });
      for (const ws of this.ctx.getWebSockets()) try { ws.send(msg); } catch { /* closing */ }
    }).finally(() => {
      this.signing = false;
    });
  }
}
