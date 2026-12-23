/**
 * A class's Booster Draft table (docs/BOOSTER-PLAN.md): one Durable Object for each class, up to 32 pupils and a big screen.
 * What happens in it is shared/booster/room.ts (`ClassRoom`); this file is only the wiring.
 *
 *   GET /table/<class>/ws?ticket=…     a pupil's (or teacher's) WebSocket, ticket from the `booster` server function
 *   GET /table/<class>/peek?ticket=…   how many are there now, asked by that function
 */
import { ClassRoom, TABLE_MATCH, TICK_MS, type RoomSaved, type TableTicket } from '../../../shared/booster/room';
import { readNote, signNote } from '../../../shared/duo/signed';
import type { DuoBoost } from '../../../shared/duo/types';
import type { CfSocket, DurableObjectState, Env } from './index';

const SAVE_MS = 3000;
const WIPE_MS = 6 * 3600_000;
declare const WebSocketPair: { new (): { 0: CfSocket; 1: CfSocket } };
/** What a socket remembers over a sleep. */
interface Tag { p: string }

export async function tableRoute(req: Request, url: URL, env: Env): Promise<Response> {
  const at = /^\/table\/([0-9a-f-]{36})\/(ws|peek)$/.exec(url.pathname);
  if (!at) return new Response('Not found', { status: 404 });
  const t = await readNote<TableTicket>(env.EDGE_SECRET, 'ticket', url.searchParams.get('ticket'), Date.now());
  if (!t || t.game !== 'booster' || t.table !== at[1] || typeof t.p !== 'string') return new Response('Bad ticket', { status: 403 });
  if (at[2] === 'ws' && req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket only', { status: 426 });
  const stub = env.TABLES.get(env.TABLES.idFromName(`booster-${t.table}`), { locationHint: 'oc' });
  return stub.fetch(at[2] === 'peek' ? new Request('https://table/peek')
    : new Request('https://table/ws', { headers: { Upgrade: 'websocket', 'x-ticket': encodeURIComponent(JSON.stringify(t)) } }));
}

export class ClassTable {
  private room: ClassRoom | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private savedAt = 0;

  constructor(private ctx: DurableObjectState, private env: Env) {
    void ctx.blockConcurrencyWhile(async () => {
      const saved = await ctx.storage.get<RoomSaved>('room');
      if (saved) this.open(saved.key, saved);
      if (ctx.getWebSockets().length) this.wake();
    });
  }
  private open(key: string, saved?: RoomSaved) {
    this.room = new ClassRoom(key, () => crypto.getRandomValues(new Uint32Array(1))[0], (id, text) => {
      for (const ws of this.ctx.getWebSockets(id)) try { ws.send(text); } catch { /* closing */ }
    }, Date.now(), saved);
  }

  async fetch(req: Request): Promise<Response> {
    if (new URL(req.url).pathname === '/peek') return Response.json(this.room?.peek() ?? { here: 0, playing: false });
    const t = JSON.parse(decodeURIComponent(req.headers.get('x-ticket') ?? '')) as TableTicket;
    if (!this.room) {
      this.open(t.table);
      await this.ctx.storage.setAlarm(Date.now() + WIPE_MS);
    }
    // One device each: the newest one plays.
    for (const old of this.ctx.getWebSockets(t.p)) {
      old.serializeAttachment(null);
      try { old.close(4000, 'replaced'); } catch { /* already gone */ }
    }
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1], [t.p]);
    pair[1].serializeAttachment({ p: t.p } satisfies Tag);
    (this.room as ClassRoom).join({ id: t.p, name: t.name, teacher: t.teacher, watch: t.watch }, Date.now());
    this.wake();
    return new Response(null, { status: 101, webSocket: pair[0] } as ResponseInit);
  }

  async webSocketMessage(ws: CfSocket, msg: string | ArrayBuffer) {
    const t = ws.deserializeAttachment() as Tag | null;
    if (!t || !this.room || typeof msg !== 'string') return;
    const back = this.room.message(t.p, msg, Date.now());
    if (back) {
      const b = await readNote<DuoBoost & { m: number; p: string }>(this.env.EDGE_SECRET, 'boost', back.boost, Date.now());
      if (b && b.m === TABLE_MATCH && b.p === t.p) this.room.boost(t.p, b);
    }
    this.wake();
  }
  webSocketClose(ws: CfSocket, code: number) {
    const t = ws.deserializeAttachment() as Tag | null;
    if (t && !this.ctx.getWebSockets(t.p).some((o) => o !== ws && o.deserializeAttachment())) this.room?.drop(t.p, Date.now());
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
    this.timer = setInterval(() => this.tick(), TICK_MS);
  }
  private tick() {
    const room = this.room;
    const now = Date.now();
    const sockets = this.ctx.getWebSockets();
    if (!room || !sockets.length || room.idle(now)) {
      if (room?.idle(now)) for (const ws of sockets) try { ws.close(4001, 'idle'); } catch { /* already gone */ }
      if (this.timer) clearInterval(this.timer);
      this.timer = null;
      this.save(now);
      return;
    }
    room.tick(now);
    const ends = room.unsigned.splice(0);
    if (ends.length) this.ctx.waitUntil(Promise.all(ends.map(async (e) => room.settle(e, await signNote(this.env.EDGE_SECRET, 'end', e, now)))).then(() => this.save(now)));
    if (now - this.savedAt >= SAVE_MS) this.save(now);
  }
  private save(now: number) {
    if (!this.room) return;
    this.savedAt = now;
    this.ctx.waitUntil(this.ctx.storage.put('room', this.room.saved()));
  }
}
