/**
 * A Cloudflare room's spots over a WebSocket (shared/classlive/edge.ts, docs/plans/classlive-edge/PLAN.md). For a
 * room with `edge`, `useEdgeLink` gives back the same link with `move`, `ghostMove`, `crewMove`, `positions` and Colour Clash's `clashPaint`/`clashBoard` answered
 * from the socket at once (the latest frame the room sent); every other step still goes to the server function. A dropped socket
 * reconnects by itself (a new ticket each time) and, meanwhile, the spot calls answer null ("nothing new this time").
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EDGE_IDLE_MS, EDGE_SEND_MS, type AllFrame, type CrewFrame, type PaintFrame, type PupilFrame } from '../../../shared/classlive/edge';
import type { GhostSpots } from '../../../shared/classlive/ghostBot';
import type { HlYou } from '../../../shared/classlive/hearthRelay';
import type { ClashPaint, ClassLiveLink } from './link';

type Frame = PupilFrame | AllFrame | CrewFrame;
/** How long a socket the room replaced (the same pupil on another device) waits before connecting again (ms). */
const REPLACED_MS = 30_000;

class EdgeSocket {
  frame: Frame | null = null;
  people: Record<string, { x: number; y: number }> | null = null;
  /** Colour Clash: the board from the room's frames, and the tiles changed since the game last read it. */
  board = { round: 0, tiles: new Map<number, number>(), seen: false };
  private changed: [number, number][] = [];
  private given = -1;
  private ws: WebSocket | null = null;
  private stopped = false;
  private tries = 0;
  private ping = 0;
  private last = { x: -1, y: -1, at: 0 };
  /** The newest room view the room pushed (C4) and who wants it. */
  view: { v: unknown; n: number } | null = null;
  private watchers = new Set<{ view(v: unknown): void; open(on: boolean): void; hl?(h: HlYou['hl']): void }>();
  /** Hearthlight: this pupil's crew and who steers it (shared/classlive/hearthRelay.ts), and the socket's address with its ticket. */
  hl: HlYou['hl'] | null = null;
  url = '';
  /** How many hooks share this socket (one socket per room on a device: the room closes a second one). */
  refs = 0;

  constructor(private getTicket: () => Promise<{ status: number; body: Record<string, unknown> }>) {
    void this.connect();
  }

  get open() {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  private async connect() {
    if (this.stopped) return;
    let url = '';
    try {
      const out = await this.getTicket();
      const b = out.body as { url?: unknown; ticket?: unknown };
      if (out.status === 200 && typeof b.url === 'string' && typeof b.ticket === 'string') url = `${b.url}?ticket=${encodeURIComponent(b.ticket)}`;
    } catch {
      // Tried again below.
    }
    if (this.stopped) return;
    if (!url) return this.retry();
    this.url = url;
    const ws = new WebSocket(url);
    this.ws = ws;
    ws.onopen = () => { this.tries = 0; this.last.at = 0; for (const w of this.watchers) w.open(true); };
    ws.onmessage = (e) => {
      if (typeof e.data !== 'string' || e.data === 'pong') return;
      try {
        const m = JSON.parse(e.data) as { s?: Frame; p?: Record<string, [number, number]>; c?: PaintFrame; v?: unknown; n?: unknown; hl?: HlYou['hl'] };
        if (m.hl) {
          this.hl = m.hl;
          for (const w of this.watchers) w.hl?.(m.hl);
        }
        if (m.v !== undefined && typeof m.n === 'number' && m.n > (this.view?.n ?? -1)) {
          this.view = { v: m.v, n: m.n };
          for (const w of this.watchers) w.view(m.v);
        }
        if (m.s) this.frame = m.s;
        if (m.c) this.paint(m.c);
        if (m.p) this.people = Object.fromEntries(Object.entries(m.p).map(([id, [x, y]]) => [id, { x, y }]));
      } catch {
        // A frame that can't be read: the next one comes in 0.1 s.
      }
    };
    // Closed with 4000: the room took this pupil's socket from another device or tab of theirs. Coming straight back
    // would take it back, and the two would swap all lesson, a new ticket (a server call) each time: wait a while instead.
    ws.onclose = (e) => { if (this.ws === ws) { this.ws = null; for (const w of this.watchers) w.open(false); this.retry(e.code === 4000 ? REPLACED_MS : undefined); } };
    window.clearInterval(this.ping);
    // gated: a keep-alive ping on the open socket, not a server call.
    this.ping = window.setInterval(() => { if (this.ws?.readyState === WebSocket.OPEN) this.ws.send('ping'); }, 20_000);
  }

  private paint(c: PaintFrame) {
    if (c.full || c.n !== this.board.round) {
      this.board = { round: c.n, tiles: new Map(c.d), seen: true };
      this.changed = [];
      // A whole board (just joined, or back after a drop): hand the game all of it next read.
      if (c.full) this.given = -1;
      return;
    }
    for (const [i, team] of c.d) { this.board.tiles.set(i, team); this.changed.push([i, team]); }
  }

  /** Like classlive_clash_board: the whole board when asked afresh or the round changed, else what changed since the last read. */
  read(since: number | null): Omit<ClashPaint, 'spots'> | null {
    if (!this.board.seen) return null;
    const fresh = since === null || this.given !== this.board.round;
    const tiles = fresh ? [...this.board.tiles] : this.changed;
    this.changed = [];
    this.given = this.board.round;
    return { round: this.board.round, now: Date.now(), tiles };
  }

  private retry(after?: number) {
    if (this.stopped) return;
    // A random part, so a class whose sockets all dropped at once (a Worker deploy) doesn't come back at once.
    const wait = (after ?? Math.min(8000, 500 * 2 ** this.tries++)) * (0.75 + Math.random() * 0.5);
    window.setTimeout(() => void this.connect(), wait);
  }

  /** Says where I am, unless I haven't moved and said so less than a second ago. */
  move(x: number, y: number) {
    if (!this.open) return false;
    const now = Date.now();
    const same = Math.abs(x - this.last.x) < 0.0005 && Math.abs(y - this.last.y) < 0.0005;
    if (same && now - this.last.at < EDGE_IDLE_MS) return true;
    this.last = { x, y, at: now };
    this.ws!.send(JSON.stringify({ m: [Math.round(x * 10000) / 10000, Math.round(y * 10000) / 10000] }));
    return true;
  }

  watch(w: { view(v: unknown): void; open(on: boolean): void; hl?(h: HlYou['hl']): void }) {
    this.watchers.add(w);
    return () => void this.watchers.delete(w);
  }

  close() {
    this.stopped = true;
    window.clearInterval(this.ping);
    try { this.ws?.close(1000, 'bye'); } catch { /* already closed */ }
    this.ws = null;
  }
}

/** One socket per room on this device, shared by every hook that wants it (the pad and the Controller's room view). */
/** Keys are `cl:<room>` (Class Live) and `sd:<room>` (Class Showdown): a room number means a different room in each. */
const shared = new Map<string, EdgeSocket>();

function acquire(key: string, getTicket: () => Promise<{ status: number; body: Record<string, unknown> }>): EdgeSocket {
  let s = shared.get(key);
  if (!s) { s = new EdgeSocket(getTicket); shared.set(key, s); }
  s.refs++;
  return s;
}

function release(key: string, s: EdgeSocket) {
  if (--s.refs > 0) return;
  s.close();
  if (shared.get(key) === s) shared.delete(key);
}

/** The link to use for this room: the Cloudflare one for a pilot room, else `link` itself. */
export function useEdgeLink(link: ClassLiveLink, room: number | null, edge: boolean | undefined): ClassLiveLink & { sendMs?: number; readMs?: number } {
  const sock = useRef<EdgeSocket | null>(null);
  const on = !!edge && room !== null;
  useEffect(() => {
    if (!on || room === null) return;
    const s = acquire(`cl:${room}`, () => link.send({ action: 'edge', room }));
    sock.current = s;
    return () => { release(`cl:${room}`, s); if (sock.current === s) sock.current = null; };
  }, [on, room, link]);
  return useMemo(() => {
    if (!on) return link;
    return {
      ...link,
      sendMs: EDGE_SEND_MS,
      readMs: EDGE_SEND_MS,
      async move(_room, x, y) {
        const s = sock.current;
        if (!s?.move(x, y)) return null;
        return s.frame ? s.frame.spots.map(([sx, sy]) => ({ x: sx, y: sy })) : [];
      },
      async ghostMove(_room, x, y): Promise<GhostSpots | null> {
        const s = sock.current;
        if (!s?.move(x, y) || !s.frame || !('me' in s.frame) || !('ghost' in s.frame.me)) return null;
        return s.frame as PupilFrame;
      },
      async crewMove(_room, x, y) {
        const s = sock.current;
        if (!s?.move(x, y) || !s.frame || !('me' in s.frame) || !('glitch' in s.frame.me)) return null;
        return s.frame as CrewFrame;
      },
      async clashPaint(_room, x, y, since) {
        const s = sock.current;
        if (!s?.move(x, y)) return null;
        const b = s.read(since);
        if (!b) return null;
        return { ...b, spots: s.frame ? s.frame.spots.map(([sx, sy]) => ({ x: sx, y: sy })) : [] };
      },
      async clashBoard(_room, since) {
        return sock.current?.read(since) ?? null;
      },
      async positions() {
        return sock.current?.people ?? null;
      },
    };
  }, [on, link]);
}

/**
 * The room view a Cloudflare room pushes (C4, docs/plans/cloudflare-move/PLAN.md): `onView` gets each new one. Gives
 * true while the socket is open, so the caller can ask the server less often.
 */
export function useEdgeView(link: ClassLiveLink, room: number | null, edge: boolean, onView: (v: unknown) => void): boolean {
  const getTicket = useCallback(() => link.send({ action: 'edge', room }), [link, room]);
  return useEdgeViewWith(room === null ? null : `cl:${room}`, getTicket, edge, onView);
}

/** The same for any game: `key` names the room's socket on this device (null: none), `getTicket` fetches a ticket from that game's server function. */
export function useEdgeViewWith(key: string | null, getTicket: () => Promise<{ status: number; body: Record<string, unknown> }>, on: boolean, onView: (v: unknown) => void): boolean {
  const [open, setOpen] = useState(false);
  const latest = useRef(onView);
  latest.current = onView;
  const ticket = useRef(getTicket);
  ticket.current = getTicket;
  useEffect(() => {
    if (!on || key === null) return;
    const s = acquire(key, () => ticket.current());
    const stop = s.watch({ view: (v) => latest.current(v), open: setOpen });
    setOpen(s.open);
    if (s.view) latest.current(s.view.v);
    return () => { stop(); release(key, s); setOpen(false); };
  }, [on, key]);
  return open;
}

/**
 * Hearthlight (docs/HEARTH-PLAN.md): who steers this pupil's crew, from the room's own socket, and the address (with
 * its ticket) the game's pad.html frame connects to when it's this pupil's turn (`&role=pad`).
 */
export function useEdgeHearth(link: ClassLiveLink, room: number | null, on: boolean): { hl: HlYou['hl'] | null; url: string } {
  const [hl, setHl] = useState<HlYou['hl'] | null>(null);
  const [url, setUrl] = useState('');
  const ticket = useRef(() => link.send({ action: 'edge', room }));
  ticket.current = () => link.send({ action: 'edge', room });
  useEffect(() => {
    if (!on || room === null) return;
    const key = `cl:${room}`;
    const s = acquire(key, () => ticket.current());
    const stop = s.watch({ view: () => undefined, open: () => setUrl(s.url), hl: (h) => { setHl(h); setUrl(s.url); } });
    setHl(s.hl);
    setUrl(s.url);
    return () => { stop(); release(key, s); };
  }, [on, room]);
  return { hl, url };
}
