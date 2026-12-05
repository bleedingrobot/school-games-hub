/**
 * Keeps a pupil's ladder in step while they play, so the games can cheer when it moves (ladderCheers.ts, James 5 Dec 2026).
 *
 * The website hands it a way to read the pupil's ladder (`setLadderSource`, App.tsx, pupils only). The first question box of
 * a visit reads it (and again when it is over ten minutes old); every answer the question box marks is then applied to that copy
 * with the same box rules the server uses (leitner.ts `afterAnswer`, untimed and two-step times as in recordAnswers.ts), and the
 * skill map before and after is compared. Help me answers never move the ladder, so they are left out here too.
 *
 * Cheers wait in a queue until the pop-up (LadderCheer.tsx) shows them between questions. Each skill cheers each kind once
 * (kept on the device per pupil), so a fact that slips and comes back doesn't cheer again.
 */
import { useSyncExternalStore } from 'react';
import { afterAnswer, newStats, type FactStats } from '../../shared/maths/leitner';
import { quickMsForPack } from '../../shared/maths/config';
import { packIdOfKey } from '../../shared/maths/ladder';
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

type Source = { player: string; read: () => Promise<LadderCopy | null> };

/** A copy older than this is read again when the next question box opens. */
export const STALE_MS = 10 * 60_000;
/** At most this many cheers wait at once (the most exciting are kept). */
const MAX_WAITING = 2;

let source: Source | null = null;
let facts: Map<string, FactStats> | null = null;
let copy: LadderCopy | null = null;
let map: StudentMap | null = null;
let readAt = 0;
let reading: Promise<void> | null = null;
let queue: Cheer[] = [];
const watchers = new Set<() => void>();

const changed = () => watchers.forEach((w) => w());

/** Set by the website for a signed-in pupil (null for a teacher or no one). */
export function setLadderSource(next: Source | null): void {
  if (next?.player === source?.player && !!next === !!source) {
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
  changed();
}

function mapOf(): StudentMap | null {
  if (!copy?.ladder?.on || !facts) return null;
  return studentMap(facts.values(), copy.ladder, copy.settings);
}

/** A question box opened: read the ladder if there is no fresh copy. Never throws. */
export function ladderQuestionShown(now = Date.now()): Promise<void> {
  if (!source || reading || (facts && now - readAt < STALE_MS)) return reading ?? Promise.resolve();
  const from = source;
  reading = from
    .read()
    .then(
      (got) => {
        if (source !== from) return;
        copy = got;
        facts = got ? new Map(got.facts.map((f) => [f.key, f])) : null;
        map = mapOf();
        readAt = now;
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

/** A marked answer from the question box. `helped` = Help me was opened for it (it doesn't count). */
export function noteLadderAnswer(answer: { key: string | undefined; correct: boolean; ms: number; helped?: boolean }, at = Date.now()): void {
  try {
    const { key } = answer;
    if (!source || !facts || !map || !key || answer.helped || !isLadderKey(key)) return;
    // The placement check is saved its own way and never moves the boxes.
    if (typeof window !== 'undefined' && /placement/i.test(window.location.hash)) return;
    const before = map;
    facts.set(key, afterAnswer(facts.get(key) ?? newStats(key), answer.correct, answer.ms, at, quickMsOf(key)));
    const after = mapOf();
    if (!after) return;
    map = after;
    const seen = alreadyShown(source.player);
    const fresh = cheersBetween(before, after).filter((c) => !seen.has(`${c.skillId}:${c.kind}`));
    if (!fresh.length) return;
    remember(
      source.player,
      fresh.map((c) => `${c.skillId}:${c.kind}`),
    );
    queue = mergeCheers(queue, fresh).slice(0, MAX_WAITING);
    changed();
  } catch {
    // A cheer is never worth breaking a game.
  }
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
export function setLadderCopyForTest(player: string, got: LadderCopy | null, now = Date.now()): void {
  setLadderSource({ player, read: async () => got });
  copy = got;
  facts = got ? new Map(got.facts.map((f) => [f.key, f])) : null;
  map = mapOf();
  readAt = now;
}
