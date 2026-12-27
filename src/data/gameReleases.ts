/**
 * Games that come out a few at a time (docs/plans/game-releases/PLAN.md). The database's `releases` column of a person's own
 * settings row says which games their school hasn't let out yet, and the ones the top of the home page advertises.
 * applyReleases turns a held game's switch off in the row, so every card, lobby and game page treats it as switched off.
 *
 * This file imports nothing but a type, so the settings read and the "New" tags can both use it.
 */
import type { SettingsRow } from './settingsMemory';

export interface Release {
  game: string;
  /** The NZ day it comes out, YYYY-MM-DD. */
  on: string;
}

export interface Releases {
  /** Switch columns held off for this pupil (none for a teacher). */
  held: string[];
  /** Those games' ids. */
  heldGames: string[];
  /** Games let out in the last three weeks, and their day. */
  days: Record<string, string>;
  now: Release | null;
  next: Release | null;
  /** For a teacher: every game pupils can't open yet, and its day (null: no day yet). */
  waiting: Record<string, string | null>;
}

const words = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
const record = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const release = (v: unknown): Release | null => {
  const r = record(v);
  return typeof r.game === 'string' && typeof r.on === 'string' ? { game: r.game, on: r.on } : null;
};

/** The row's releases, or null when the school has no rollout running. */
export function readReleases(row: SettingsRow | null): Releases | null {
  if (!row?.releases || typeof row.releases !== 'object') return null;
  const r = record(row.releases);
  return {
    held: words(r.held),
    heldGames: words(r.heldGames),
    days: Object.fromEntries(Object.entries(record(r.days)).filter((e): e is [string, string] => typeof e[1] === 'string')),
    now: release(r.now),
    next: release(r.next),
    waiting: Object.fromEntries(Object.entries(record(r.waiting)).map(([game, on]) => [game, typeof on === 'string' ? on : null])),
  };
}

let days: Record<string, string> = {};
const listeners = new Set<() => void>();

/** The days games came out for this school (recent ones only), from the last settings read. */
export const releaseDays = (): Readonly<Record<string, string>> => days;
export function onReleaseDays(listener: () => void): void {
  listeners.add(listener);
}

/** The settings row with every held game's switch off. */
export function applyReleases(row: SettingsRow): SettingsRow {
  const releases = readReleases(row);
  const fresh = releases?.days ?? {};
  if (JSON.stringify(fresh) !== JSON.stringify(days)) {
    days = fresh;
    for (const listener of listeners) listener();
  }
  if (!releases || releases.held.length === 0) return row;
  return { ...row, ...Object.fromEntries(releases.held.map((column) => [column, false])) };
}
