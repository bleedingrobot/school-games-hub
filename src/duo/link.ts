/**
 * A device's side of one live match (docs/game-guide/12-two-player-live.md). Two kinds, used the same way:
 *
 *   openRoom    a friend's match in a Cloudflare room. It finds its own way back after a drop: it notices silence, asks for a
 *               new ticket and connects again, waiting a little longer each time.
 *   openLocal   a match with the computer: the same room (shared/duo/room.ts) running in this page, so it works with bad
 *               wifi, answers at once and costs nothing. It stops while the page is hidden.
 *
 * Both say "I'm here" every second and tell the room which picture they have, so it never sends more than bad wifi can take.
 */
import { DuoRoom } from '../../shared/duo/room';
import type { DuoBoost, DuoEnd, DuoInfo, DuoRules, DuoTicket, Seat } from '../../shared/duo/types';
import { DuoError, type JoinReply } from './backend';

export interface LinkHandlers {
  onInfo(info: DuoInfo): void;
  onView(view: unknown): void;
  /** A round's result (again after a reconnect: go by `end.n`). `fin` is the signed one, for a friend's match. */
  onEnd(end: DuoEnd, fin: string | null): void;
  onCheer(seat: Seat, cheer: number): void;
  /** live: messages flow. joining: the first connection. back: finding the way back after a drop. */
  onState(state: 'joining' | 'live' | 'back'): void;
  /** It can't go on (the match is over, friends' games were turned off, the game is open on another device). */
  onFail(words: string): void;
}

export interface DuoLink {
  /** A match with the computer, in this page. */
  local: boolean;
  /** The match's number, to send with answers (friends only). */
  match: number | undefined;
  send(message: Record<string, unknown>): void;
  /** Hands a marked answer to the room. */
  boost(answer: { id: string; right: boolean; quick: boolean; note?: string }): void;
  /** How long a message takes there and back, ms (0 in this page). */
  lag(): number;
  /** Leaves. With `bye`, for good: the computer plays on for the friend. */
  close(bye?: boolean): void;
}

const HERE_MS = 1000;
/** Pictures are answered this often when nothing else is being sent. */
const ACK_MS = 200;
/** Nothing heard for this long: the connection is dead, whatever the browser says. */
export const DEAD_MS = 5000;
export const BACK_MS = [300, 1000, 2000, 4000, 6000];

/** Reads what a room sends and tells the handlers. Gives back the newest picture's number. */
function hear(text: string, h: LinkHandlers): { k?: number; p?: number } {
  let m: { r?: DuoInfo; g?: unknown; k?: number; ch?: [Seat, number]; fin?: string; end?: DuoEnd; p?: number };
  try {
    m = JSON.parse(text) as typeof m;
  } catch {
    return {};
  }
  if (m.r) h.onInfo(m.r);
  if ('g' in m) h.onView(m.g);
  if (m.ch) h.onCheer(m.ch[0], m.ch[1]);
  if (m.end) h.onEnd(m.end, m.fin || null);
  return { k: m.k, p: m.p };
}

export function openRoom(match: number, join: () => Promise<JoinReply>, h: LinkHandlers): DuoLink {
  let ws: WebSocket | null = null;
  let closed = false;
  let tries = 0;
  let heardAt = 0;
  let newest = 0;
  let told = 0;
  let lag = 0;
  let again: ReturnType<typeof setTimeout> | null = null;
  /** What a room must know after a reconnect: my pick, and answers it never got (it counts each once). */
  let pick: Record<string, unknown> | null = null;
  const notes: string[] = [];

  const put = (m: Record<string, unknown>) => {
    if (ws?.readyState !== WebSocket.OPEN) return false;
    // A pipe already full of old moves: leave this one out (the next says the same and is newer).
    if (ws.bufferedAmount > 20_000 && 'i' in m) return false;
    ws.send(JSON.stringify(newest > told ? { ...m, a: newest } : m));
    told = newest;
    return true;
  };
  const retry = () => {
    if (closed || again) return;
    ws = null;
    h.onState(tries === 0 && heardAt === 0 ? 'joining' : 'back');
    again = setTimeout(() => {
      again = null;
      void connect();
    }, BACK_MS[Math.min(tries++, BACK_MS.length - 1)] * (0.8 + Math.random() * 0.4));
  };
  const fail = (words: string) => {
    if (closed) return;
    closed = true;
    stop();
    h.onFail(words);
  };
  const connect = async () => {
    let way: JoinReply;
    try {
      way = await join();
    } catch (e) {
      // The server said no for good; anything else (no internet, busy) is tried again.
      if (e instanceof DuoError && e.code && e.code !== 'busy') return fail(e.message);
      return retry();
    }
    if (closed) return;
    const mine = new WebSocket(way.url);
    ws = mine;
    heardAt = Date.now();
    mine.onopen = () => {
      newest = told = 0;
      if (pick) put(pick);
      for (const b of notes) put({ b });
    };
    mine.onmessage = (e) => {
      if (ws !== mine || typeof e.data !== 'string') return;
      if (tries || !newest) h.onState('live');
      tries = 0;
      heardAt = Date.now();
      const got = hear(e.data, h);
      if (got.k) newest = got.k;
      if (got.p) lag = Math.max(0, Date.now() - got.p);
    };
    mine.onclose = (e) => {
      if (ws !== mine || closed) return;
      if (e.code === 4000) return fail('This game is open on another screen.');
      if (e.code === 4001) return fail('This game has been quiet for a while, so it closed.');
      retry();
    };
  };
  const beat = setInterval(() => {
    if (closed || !ws) return;
    if (Date.now() - heardAt > DEAD_MS) {
      const old = ws;
      ws = null;
      old.onclose = null;
      old.close();
      retry();
    } else put({ p: Date.now() });
  }, HERE_MS);
  const ack = setInterval(() => newest > told && put({}), ACK_MS);
  // Back from another tab or a sleeping iPad: don't wait for the next try.
  const showing = () => {
    if (document.visibilityState !== 'visible' || closed || !again) return;
    clearTimeout(again);
    again = null;
    tries = 1;
    void connect();
  };
  document.addEventListener('visibilitychange', showing);
  window.addEventListener('online', showing);
  function stop() {
    clearInterval(beat);
    clearInterval(ack);
    if (again) clearTimeout(again);
    document.removeEventListener('visibilitychange', showing);
    window.removeEventListener('online', showing);
    const old = ws;
    ws = null;
    if (old) {
      old.onclose = null;
      old.close(1000);
    }
  }
  h.onState('joining');
  void connect();
  return {
    local: false,
    match,
    send(m) {
      if ('pick' in m) pick = { ...pick, ...m };
      put(m);
    },
    boost(a) {
      if (!a.note) return;
      notes.push(a.note);
      if (notes.length > 4) notes.shift();
      put({ b: a.note });
    },
    lag: () => lag,
    close(bye = false) {
      if (closed) return;
      closed = true;
      if (bye) put({ bye: 1 });
      stop();
    },
  };
}

/** `about.names[1]` is the computer player's name; `setup` is what the match is about (the rival, the course). */
export function openLocal(rules: DuoRules, about: { names: [string, string]; setup: unknown; seed?: number }, h: LinkHandlers): DuoLink {
  const ticket: DuoTicket = { m: 0, game: rules.id, seat: 0, solo: true, seed: about.seed ?? Math.floor(Math.random() * 2 ** 31), ...about };
  // Its own clock, which stops while the page is hidden.
  let clock = 0;
  let last = performance.now();
  let toldAt = 0;
  let closed = false;
  let newest = 0;
  const room = new DuoRoom(rules, ticket, (seat, text) => {
    if (seat !== 0 || closed) return;
    const got = hear(text, h);
    if (got.k) newest = got.k;
  }, clock);
  h.onState('live');
  room.join(0, clock);
  const timer = setInterval(() => {
    const now = performance.now();
    const ms = Math.min(250, now - last);
    last = now;
    if (document.visibilityState === 'hidden') return;
    clock += ms;
    // "I'm here" and the picture it has, a few times a second.
    if (clock - toldAt >= ACK_MS) {
      toldAt = clock;
      room.message(0, `{"a":${newest}}`, clock);
    }
    room.tick(clock);
    if (room.unsigned) room.settle('');
  }, rules.tickMs);
  return {
    local: true,
    match: undefined,
    send: (m) => void (closed || room.message(0, JSON.stringify(m), clock)),
    boost: (a: DuoBoost) => void (closed || room.boost(0, a, clock)),
    lag: () => 0,
    close() {
      closed = true;
      clearInterval(timer);
    },
  };
}
