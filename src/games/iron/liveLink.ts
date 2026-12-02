/**
 * A device's line to its live race's room (docs/IRON-PLAN.md, section 8): a WebSocket to the Cloudflare room
 * (cloudflare/classlive-edge, `IronRace`) that reconnects by itself, or, in the preview (a `pretend:` address), a room run
 * in the opener's browser tab and shared with other tabs over a BroadcastChannel, so two tabs can race each other.
 */
import { IronRoom } from '../../../shared/iron/room';

export interface RoomLink {
  send(msg: string): void;
  close(): void;
}

export type LinkState = 'open' | 'lost' | 'closed';

/** Opens the room. `hear` gets each message from it; `state` says when the line drops and comes back. */
export function openRoom(room: { url: string; ticket: string }, hear: (m: Record<string, unknown>) => void, state: (s: LinkState) => void): RoomLink {
  return room.url.startsWith('pretend:') ? pretendRoom(room, hear, state) : socketRoom(room, hear, state);
}

const parse = (raw: unknown): Record<string, unknown> | null => {
  if (typeof raw !== 'string') return null;
  try {
    const m = JSON.parse(raw) as unknown;
    return m && typeof m === 'object' ? (m as Record<string, unknown>) : null;
  } catch {
    return null;
  }
};

function socketRoom(room: { url: string; ticket: string }, hear: (m: Record<string, unknown>) => void, state: (s: LinkState) => void): RoomLink {
  let ws: WebSocket | null = null;
  let closed = false;
  let tries = 0;
  let ping = 0;
  let retry = 0;
  const connect = () => {
    if (closed) return;
    const s = new WebSocket(`${room.url}?ticket=${encodeURIComponent(room.ticket)}`);
    ws = s;
    s.onopen = () => {
      tries = 0;
      state('open');
    };
    s.onmessage = (e) => {
      const m = parse(e.data);
      if (m) hear(m);
    };
    s.onclose = (e) => {
      if (ws !== s) return;
      ws = null;
      if (closed) return;
      // A bad ticket (403 on the upgrade shows as 1006 too) stops after a few tries; replaced = another tab took over.
      if (e.code === 4000 || tries >= 8) {
        state('closed');
        return;
      }
      state('lost');
      tries++;
      retry = window.setTimeout(connect, Math.min(4000, 500 * tries));
    };
  };
  connect();
  // gated: a keep-alive on the open race-room socket (Cloudflare, not the database), every 20 s, only while it is open.
  ping = window.setInterval(() => {
    if (ws?.readyState === WebSocket.OPEN) ws.send('ping');
  }, 20_000);
  return {
    send(msg) {
      if (ws?.readyState === WebSocket.OPEN) ws.send(msg);
    },
    close() {
      closed = true;
      window.clearInterval(ping);
      window.clearTimeout(retry);
      ws?.close(1000, 'bye');
      ws = null;
    },
  };
}

type Wire = { to: 'room'; racer: number; join?: { car: string; name: string }; raw?: string } | { from: 'room'; racer?: number; msg: string };

/** The preview's room: the opener's tab runs `IronRoom`; other tabs reach it over a BroadcastChannel. */
function pretendRoom(room: { url: string; ticket: string }, hear: (m: Record<string, unknown>) => void, state: (s: LinkState) => void): RoomLink {
  const t = JSON.parse(room.ticket) as { r: number; s: number; c: string; n: string };
  const ch = new BroadcastChannel(`iron-room-${t.r}`);
  const deliver = (msg: string) => {
    const m = parse(msg);
    if (m) hear(m);
  };
  let timer = 0;
  if (t.s === 0) {
    // The opener's tab is the room.
    const r = new IronRoom();
    const post = (w: Wire) => ch.postMessage(w);
    for (const m of r.join(0, t.c, t.n, Date.now())) deliver(m);
    ch.onmessage = (e: MessageEvent<Wire>) => {
      const w = e.data;
      if (!('to' in w)) return;
      if (w.join) for (const m of r.join(w.racer, w.join.car, w.join.name, Date.now())) post({ from: 'room', racer: w.racer, msg: m });
      if (w.raw) {
        const back = r.message(w.racer, w.raw, Date.now());
        if (back) post({ from: 'room', racer: w.racer, msg: back });
      }
    };
    let finSent = false;
    timer = window.setInterval(() => {
      const msg = r.tick(Date.now());
      if (msg) {
        post({ from: 'room', msg });
        deliver(msg);
      }
      // An arena game's order: unsigned in the preview (the pretend server reads it as it is).
      if (r.final && !finSent) {
        finSent = true;
        const fin = JSON.stringify({ fin: `pretend:${JSON.stringify(r.final)}` });
        post({ from: 'room', msg: fin });
        deliver(fin);
      }
    }, 100);
    window.setTimeout(() => state('open'), 0);
    return {
      send(msg) {
        const back = r.message(0, msg, Date.now());
        if (back) deliver(back);
      },
      close() {
        window.clearInterval(timer);
        ch.close();
      },
    };
  }
  ch.onmessage = (e: MessageEvent<Wire>) => {
    const w = e.data;
    if ('from' in w && (w.racer === undefined || w.racer === t.s)) deliver(w.msg);
  };
  ch.postMessage({ to: 'room', racer: t.s, join: { car: t.c, name: t.n } } satisfies Wire);
  window.setTimeout(() => state('open'), 0);
  return {
    send(msg) {
      ch.postMessage({ to: 'room', racer: t.s, raw: msg } satisfies Wire);
    },
    close() {
      ch.close();
    },
  };
}
