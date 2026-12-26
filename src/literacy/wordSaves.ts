/**
 * The word games' saves. Each game keeps its own save on the device as it is played (record.ts, rules.ts, engine.ts), and this
 * keeps a copy with the player's account, so it is there on every device (migration 20261227080117_word_games.sql). The
 * server counts finished goes and gives the points, achievements and trophy.
 *
 * With no internet the game still plays: the copy goes up the next time it can. When two devices have both been played,
 * `merge` keeps the best of each.
 */
import { useSyncExternalStore } from 'react';
import { loadWordGame, saveWordGame } from '../data/literacy';

export interface SaveKind<S = unknown> {
  /** What this device has, or null before the first go. */
  read(me: string): S | null;
  write(me: string, stash: S): void;
  // Methods, not arrow types, so each game's own shape fits SaveKind<unknown>.
  /** Both devices' saves as one. `mine` is what is being played right now. */
  merge(mine: S, kept: S): S;
}

/** Downloaded with the game. */
const KINDS: Record<string, () => Promise<SaveKind>> = {
  'word-battle': () => import('./word-battle/record').then((m) => m.battleSave),
  'word-factory': () => import('./word-factory/rules').then((m) => m.factorySave),
  'mega-mech': () => import('./mega-mech/engine').then((m) => m.mechSave),
  'word-wizards': () => import('./word-wizards/record').then((m) => m.wizardSave),
};

/** Waits this long after a move, so a run of moves goes up as one save. */
const WAIT_MS = 4000;
const RETRY_MS = 30_000;

interface Open {
  id: string;
  me: string;
  kind: SaveKind;
  version: number;
  finished: boolean;
  sending: boolean;
  timer?: ReturnType<typeof setTimeout>;
}
let open: Open | null = null;

/** Goes up when the game being played has just won an achievement or a trophy. */
let news = 0;
let won = 0;
const watchers = new Set<() => void>();
export const useWordNews = (): number => useSyncExternalStore((changed) => { watchers.add(changed); return () => watchers.delete(changed); }, () => news);

/** What this device knows of the copy: which version it last saw, and whether there is play it hasn't sent. */
interface Note { version: number; unsent: boolean }
const noteKey = (o: Pick<Open, 'id' | 'me'>) => `sgh-word-save-${o.id}-${o.me}`;
function readNote(o: Pick<Open, 'id' | 'me'>): Note | null {
  try {
    return JSON.parse(localStorage.getItem(noteKey(o)) ?? 'null') as Note | null;
  } catch {
    return null;
  }
}
function writeNote(o: Open, unsent: boolean) {
  try {
    localStorage.setItem(noteKey(o), JSON.stringify({ version: o.version, unsent } satisfies Note));
  } catch {
    // Storage is full or blocked: the next save still goes up.
  }
}

/** Gets this player's save ready before the game shows. Never throws: with no answer the game opens with what the device has. */
export async function openWordSave(id: string, me: string): Promise<void> {
  const load = KINDS[id];
  if (!load) return;
  const o: Open = { id, me, kind: await load(), version: 0, finished: false, sending: false };
  const note = readNote(o);
  open = o;
  o.version = note?.version ?? 0;
  const kept = await loadWordGame(id).catch(() => undefined);
  if (kept === undefined || open !== o) return;
  won = kept?.won ?? 0;
  const mine = o.kind.read(me);
  const behind = kept !== null && kept.version !== note?.version;
  o.version = kept?.version ?? 0;
  const unsent = mine !== null && (kept === null || note === null || note.unsent);
  if (behind && kept) o.kind.write(me, unsent ? o.kind.merge(mine, kept.stash) : kept.stash);
  writeNote(o, unsent);
  if (unsent) later(o, WAIT_MS);
}

function later(o: Open, ms: number) {
  clearTimeout(o.timer);
  o.timer = setTimeout(() => void send(o), ms);
}

/** A game calls this after each write to the device. `finished`: a whole go has just ended (won or not). */
export function wordSaved(id: string, me: string, finished = false) {
  const o = open;
  if (!o || o.id !== id || o.me !== me) return;
  o.finished ||= finished;
  writeNote(o, true);
  later(o, finished ? 0 : WAIT_MS);
}

/** Sends what is waiting now: the game is closing, or the page is being put away. */
export function sendWordSave() {
  if (open && readNote(open)?.unsent) void send(open);
}

async function send(o: Open): Promise<void> {
  clearTimeout(o.timer);
  const stash = o.kind.read(o.me);
  if (stash === null) return;
  // One at a time: a move made meanwhile goes up after this one.
  if (o.sending) return later(o, 1000);
  o.sending = true;
  const { finished } = o;
  o.finished = false;
  writeNote(o, false);
  try {
    const done = await saveWordGame(o.id, o.version, stash, finished);
    o.version = done.version;
    if (!done.saved) {
      o.kind.write(o.me, o.kind.merge(stash, done.stash));
      o.finished ||= finished;
      writeNote(o, true);
      later(o, 0);
      return;
    }
    writeNote(o, readNote(o)?.unsent ?? false);
    if (done.won > won && open === o) {
      won = done.won;
      news++;
      watchers.forEach((changed) => changed());
    }
  } catch {
    o.finished ||= finished;
    writeNote(o, true);
    later(o, RETRY_MS);
  } finally {
    o.sending = false;
  }
}
