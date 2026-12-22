/**
 * Signed notes between the `duo` server function, the match rooms and the games' own server functions
 * (docs/game-guide/12-two-player-live.md). Only they know the secret, so a device can carry a note but never change or make
 * one. Each kind of note is signed for its own use, so a ticket can never pass as a result.
 */
export type NoteKind = 'ticket' | 'boost' | 'end';

/** Tickets and results last six hours (a school day); an answer's note only has to reach the room. */
export const NOTE_MS: Record<NoteKind, number> = { ticket: 6 * 3600_000, boost: 10 * 60_000, end: 6 * 3600_000 };

const enc = new TextEncoder();
const b64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
const fromB64url = (s: string) => Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));

const keys = new Map<string, Promise<CryptoKey>>();
const keyOf = (secret: string) => {
  const had = keys.get(secret);
  if (had) return had;
  const made = crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
  keys.set(secret, made);
  return made;
};

export async function signNote(secret: string, kind: NoteKind, note: object, now: number): Promise<string> {
  if (!secret) throw new Error('no secret');
  const body = b64url(enc.encode(JSON.stringify({ ...note, t: kind, e: now + NOTE_MS[kind] })));
  return `${body}.${b64url(new Uint8Array(await crypto.subtle.sign('HMAC', await keyOf(secret), enc.encode(body))))}`;
}

/** The note, if it is ours, of this kind and still in date; else null. */
export async function readNote<T>(secret: string, kind: NoteKind, text: unknown, now: number): Promise<T | null> {
  if (!secret || typeof text !== 'string' || text.length > 8000) return null;
  const [body, sig, extra] = text.split('.');
  if (!body || !sig || extra !== undefined) return null;
  try {
    if (!(await crypto.subtle.verify('HMAC', await keyOf(secret), fromB64url(sig), enc.encode(body)))) return null;
    const note = JSON.parse(new TextDecoder().decode(fromB64url(body))) as T & { t?: unknown; e?: unknown };
    return note.t === kind && typeof note.e === 'number' && note.e > now ? note : null;
  } catch {
    return null;
  }
}
