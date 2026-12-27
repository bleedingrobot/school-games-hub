/**
 * The admin's release plan (Admin, Game releases): plain functions over the list of games, their days and the star each week.
 * A star is the game the home page advertises; a week can have quiet extras beside it.
 */
import { supabase } from '../lib/supabase';
import { FriendlyError } from '../data/profile';
import { forgetSettings } from '../data/settingsMemory';

export interface PlannedGame {
  game: string;
  /** The NZ day it comes out, or null: hidden, with no day yet. */
  on: string | null;
  star: boolean;
}
export interface ReleasePlan {
  running: boolean;
  hideFrom: string | null;
  games: PlannedGame[];
}

export const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

const inOrder = (a: PlannedGame, b: PlannedGame) =>
  (a.on ?? '9999').localeCompare(b.on ?? '9999') || Number(b.star) - Number(a.star) || a.game.localeCompare(b.game);
export const sorted = (games: PlannedGame[]): PlannedGame[] => [...games].sort(inOrder);

/** The days with a game on them, in order, each with its games (the star first). */
export function weeksOf(games: PlannedGame[]): { on: string; games: PlannedGame[] }[] {
  const weeks: { on: string; games: PlannedGame[] }[] = [];
  for (const g of sorted(games)) {
    if (!g.on) continue;
    const last = weeks.at(-1);
    if (last?.on === g.on) last.games.push(g);
    else weeks.push({ on: g.on, games: [g] });
  }
  return weeks;
}

/** Each day keeps exactly one star: the one chosen, or the first game left on it. */
function oneStarEach(games: PlannedGame[], chosen?: string): PlannedGame[] {
  return weeksOf(games)
    .flatMap((w) => {
      const star = w.games.find((g) => g.game === chosen) ?? w.games[0];
      return w.games.map((g) => ({ ...g, star: g === star }));
    })
    .concat(games.filter((g) => !g.on).map((g) => ({ ...g, star: false })));
}

/** Makes a game its day's star. */
export const makeStar = (games: PlannedGame[], game: string): PlannedGame[] => oneStarEach(games, game);

/**
 * Moves a game to another day (null: no day yet). A star moved to a day that has one swaps places with it, so every week keeps
 * its game; anything else just joins that day.
 */
export function moveGame(games: PlannedGame[], game: string, on: string | null, swap = true): PlannedGame[] {
  const mine = games.find((g) => g.game === game);
  if (!mine || mine.on === on) return games;
  const theirs = swap && on && mine.star ? games.find((g) => g.on === on && g.star) : undefined;
  return oneStarEach(
    games.map((g) => (g === mine ? { ...g, on } : g === theirs ? { ...g, on: mine.on } : g)),
    theirs ? game : undefined,
  );
}

/** Adds a game a week after the last one planned. */
export function addGame(games: PlannedGame[], game: string, first: string): PlannedGame[] {
  const last = weeksOf(games).at(-1)?.on;
  return oneStarEach([...games, { game, on: last ? addDays(last, 7) : first, star: true }]);
}

/** Every game not out yet, one a week from `first`, in the order they are in now (games with no day go last). */
export function oneAWeek(games: PlannedGame[], first: string, today: string): PlannedGame[] {
  const out = games.filter((g) => g.on && g.on <= today);
  const rest = sorted(games.filter((g) => !out.includes(g)));
  // A week's quiet extras come after every star, not straight after their own.
  const order = [...rest.filter((g) => g.star), ...rest.filter((g) => !g.star)];
  return [...out, ...order.map((g, i) => ({ ...g, on: addDays(first, i * 7), star: true }))];
}

/** Moves every game not out yet by the same number of days, so the next one comes out on `first`. */
export function startOn(games: PlannedGame[], first: string, today: string): PlannedGame[] {
  const next = weeksOf(games).find((w) => w.on > today)?.on;
  if (!next) return games;
  const by = Math.round((Date.parse(`${first}T00:00:00Z`) - Date.parse(`${next}T00:00:00Z`)) / 86_400_000);
  return games.map((g) => (g.on && g.on > today ? { ...g, on: addDays(g.on, by) } : g));
}

/** What the top of the home page says on a day (the same rule as the database's `releases`). */
export function bannerOn(games: PlannedGame[], day: string) {
  const stars = sorted(games).filter((g): g is PlannedGame & { on: string } => g.star && !!g.on);
  return {
    now: stars.filter((g) => g.on <= day && g.on > addDays(day, -14)).at(-1) ?? null,
    next: stars.find((g) => g.on > day && g.on <= addDays(day, 7)) ?? null,
  };
}

const fail = (error: { code?: string; message?: string } | null, fallback: string): never => {
  throw new FriendlyError(error?.code === '22023' && error.message ? error.message : fallback);
};

export async function fetchReleasePlan(): Promise<ReleasePlan> {
  const { data, error } = await supabase.rpc('admin_game_releases');
  if (error || !data) fail(error, 'We couldn’t load the game releases.');
  const raw = data as Partial<ReleasePlan>;
  return { running: raw.running === true, hideFrom: raw.hideFrom ?? null, games: raw.games ?? [] };
}

export async function saveReleasePlan(plan: ReleasePlan): Promise<void> {
  const { error } = await supabase.rpc('admin_set_game_releases', { plan });
  forgetSettings();
  if (error) fail(error, 'We couldn’t save the game releases.');
}
