/**
 * Keeps a pupil's ladder in step while they play, so the games can cheer when it moves (ladderCheers.ts, James 5 Dec 2026).
 *
 * The website hands it a way to read the player's ladder (`setLadderSource`, App.tsx, pupils and teachers). The first question
 * box of a visit reads it (and again when it is over ten minutes old). An answer the page marked (the question has its fact key)
 * is applied to that copy with the same box rules the server uses (leitner.ts `afterAnswer`, untimed and two-step times as in
 * recordAnswers.ts); an answer the game's server marked (no fact key on the page) makes the page read the ladder again a few
 * seconds later (at most every 40 s). Either way the skill map before and after is compared. Help me answers never move the
 * ladder, so they are left out here too.
 *
 * Cheers wait in a queue until the pop-up (LadderCheer.tsx) shows them between questions. Each skill cheers each kind once
 * (kept on the device per pupil), so a fact that slips and comes back doesn't cheer again.
 */
import { useSyncExternalStore } from 'react';
import { afterAnswer, newStats, type FactStats } from '../../shared/maths/leitner';
import { quickMsForPack } from '../../shared/maths/config';
import { FACT_NEEDS, packIdOfKey } from '../../shared/maths/ladder';
import { quickMsForKey } from '../../shared/maths/slow';
import { isLadderKey, isUntimed, UNTIMED_MS } from '../../shared/maths/untimed';
import { studentMap, type StudentMap } from '../../shared/maths/skillMap';
import type { LadderInfo } from '../../shared/maths/place';
import { cheersBetween, mergeCheers, type Cheer } from './ladderCheers';

export interface LadderCopy {
  facts: FactStats[];
  settings: { enabledTables?: number[]; division?: boolean };
  ladder: LadderInfo | undefined;
}

interface Source {
  player: string;
  read: () => Promise<LadderCopy | null>;
  /** The literacy ladder (src/literacy/cheers.ts): the server marks every answer, so its cheers come from two reads compared. */
  compare?: (before: readonly FactStats[], after: readonly FactStats[]) => Cheer[];
}

/** A copy older than this is read again when the next question box opens. */
export const STALE_MS = 10 * 60_000;
/** Server-marked answers: read the ladder again at most this often, */
export const RECHECK_MS = 40_000;
/** and no sooner than this after the answer (time for the save). */
const SAVE_WAIT_MS = 2500;
/** At most this many cheers wait at once (the most exciting are kept). */
const MAX_WAITING = 2;

let source: Source | null = null;
let facts: Map<string, FactStats> | null = null;
let copy: LadderCopy | null = null;
let map: StudentMap | null = null;
let readAt = 0;
let reading: Promise<void> | null = null;
let queue: Cheer[] = [];
/** Ladder answers marked by a game's server (no fact key on the page) since the last read. */
let unseen = 0;
let recheck: number | null = null;
const watchers = new Set<() => void>();

const changed = () => watchers.forEach((w) => w());

/** Set by the website for whoever is signed in (null for no one). */
export function setLadderSource(next: Source | null): void {
  if (next?.player === source?.player && !!next === !!source && !!next?.compare === !!source?.compare) {
    source = next;
    return;
  }
  source = next;
  facts = null;
  copy = null;
  map = null;
  readAt = 0;
  reading = null;
  queue = [];
  unseen = 0;
  if (recheck !== null) window.clearTimeout(recheck);
  recheck = null;
  changed();
}

function mapOf(): StudentMap | null {
  if (!copy?.ladder?.on || !facts) return null;
  return studentMap(facts.values(), copy.ladder, copy.settings);
}

/** Reads the ladder from the server. With `cheer`, the change since the copy we had is cheered (answers a game's server marked). */
function readLadder(now: number, cheer: boolean): Promise<void> {
  if (!source) return Promise.resolve();
  if (reading) return reading;
  const from = source;
  unseen = 0;
  reading = from
    .read()
    .then(
      (got) => {
        if (source !== from) return;
        const before = map;
        const known = facts;
        copy = got;
        facts = got ? new Map(got.facts.map((f) => [f.key, f])) : null;
        map = mapOf();
        readAt = now;
        if (from.compare) {
          if (cheer && known && got) addCheers(from.compare([...known.values()], got.facts));
        } else if (cheer && before && map) addCheers(cheersBetween(before, map));
      },
      () => {
        readAt = now; // try again later, not on every question
      },
    )
    .finally(() => {
      reading = null;
    });
  return reading;
}

/** A question box opened: read the ladder if there is no fresh copy. Never throws. */
export function ladderQuestionShown(now = Date.now()): Promise<void> {
  if (!source || reading || (facts && now - readAt < STALE_MS)) return reading ?? Promise.resolve();
  return readLadder(now, !!facts);
}

/**
 * A question the game's server marked (Potion Shop, Diamond Drop, Century Club, Class Live …) doesn't tell the page its fact, so
 * the page can't work out the change itself: the server already saved it, so the ladder is read again soon after, at most once
 * every `RECHECK_MS`, and the change is cheered.
 */
function recheckSoon(): void {
  if (recheck !== null || typeof window === 'undefined') return;
  const wait = Math.max(SAVE_WAIT_MS, readAt + RECHECK_MS - Date.now());
  recheck = window.setTimeout(() => {
    recheck = null;
    if (unseen > 0) void readLadder(Date.now(), true);
  }, wait);
}

/** The time under which a right answer counts as quick for this key, as the server judges it. */
export function quickMsOf(key: string): number {
  const pack = packIdOfKey(key);
  if (isUntimed(key, pack)) return UNTIMED_MS;
  return quickMsForKey(key, quickMsForPack(pack));
}

const shownKey = (player: string) => `ladderCheers:${player}`;

function alreadyShown(player: string): Set<string> {
  try {
    const raw = localStorage.getItem(shownKey(player));
    const list: unknown = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

function remember(player: string, ids: readonly string[]): void {
  try {
    const all = [...alreadyShown(player), ...ids].slice(-600);
    localStorage.setItem(shownKey(player), JSON.stringify(all));
  } catch {
    // Private mode: they may see a cheer twice, which is fine.
  }
}

/**
 * A marked answer from the question box. `helped` = Help me was opened for it (it doesn't count). `ladderSkill` without a `key`
 * = a question the game's server marked (it keeps the fact to itself).
 */
export function noteLadderAnswer(
  answer: { key: string | undefined; ladderSkill?: string; correct: boolean; ms: number; helped?: boolean },
  at = Date.now(),
): void {
  try {
    const { key } = answer;
    if (source?.compare && facts && !answer.helped) {
      unseen += 1;
      recheckSoon();
      return;
    }
    if (!source || !facts || !map || answer.helped) return;
    // The placement check is saved its own way and never moves the boxes.
    if (typeof window !== 'undefined' && /placement/i.test(window.location.hash)) return;
    if (!key) {
      if (answer.ladderSkill) {
        unseen += 1;
        recheckSoon();
      }
      return;
    }
    if (!isLadderKey(key)) return;
    const before = map;
    facts.set(key, afterAnswer(facts.get(key) ?? newStats(key), answer.correct, answer.ms, at, quickMsOf(key)));
    // A pick-one type needs three right in a row, and only the database knows how many they had before: ask it soon.
    if (answer.correct && FACT_NEEDS.get(key)?.run) {
      unseen += 1;
      recheckSoon();
    }
    const after = mapOf();
    if (!after) return;
    map = after;
    addCheers(cheersBetween(before, after));
  } catch {
    // A cheer is never worth breaking a game.
  }
}

function addCheers(found: readonly Cheer[]): void {
  if (!source || !found.length) return;
  const seen = alreadyShown(source.player);
  const fresh = found.filter((c) => !seen.has(`${c.skillId}:${c.kind}`));
  if (!fresh.length) return;
  remember(
    source.player,
    fresh.map((c) => `${c.skillId}:${c.kind}`),
  );
  queue = mergeCheers(queue, fresh).slice(0, MAX_WAITING);
  changed();
}

/** The cheer waiting to show, if any. */
export function nextCheer(): Cheer | null {
  return queue[0] ?? null;
}

/** The pop-up has shown this cheer (default: the first waiting). */
export function cheerShown(cheer: Cheer | null = queue[0] ?? null): void {
  queue = queue.filter((c) => c !== cheer);
  changed();
}

export function useNextCheer(): Cheer | null {
  return useSyncExternalStore(
    (w) => {
      watchers.add(w);
      return () => watchers.delete(w);
    },
    nextCheer,
    () => null,
  );
}

/** For tests: start with this copy, already read. */
export function setLadderCopyForTest(player: string, got: LadderCopy | null, now = Date.now(), read: Source['read'] = async () => got): void {
  setLadderSource({ player, read });
  copy = got;
  facts = got ? new Map(got.facts.map((f) => [f.key, f])) : null;
  map = mapOf();
  readAt = now;
}
