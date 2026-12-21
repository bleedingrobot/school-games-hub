/**
 * The leaderboard redesign's boards (docs/LEADERBOARD-PLAN.md, migration 20261113000100): most achievements, the hard workers
 * (school days played), one schoolmate's achievements per game, and the home page's New trophies. Game feats and turning up
 * only: never a maths result, never anyone's year.
 */
import { supabase } from '../lib/supabase';
import { FriendlyError } from './profile';
import type { Tier } from './trophies';

/**
 * Who is on a board: the whole school, pupils in my year, or my class. Teachers (no year or class of their own) pick one:
 * `year:<n>` or `class:<id>`.
 */
export type BoardScope = 'school' | 'year' | 'class' | `year:${number}` | `class:${string}`;

export interface AchievementsRow {
  place: number;
  name: string;
  avatar: unknown;
  /** Every achievement held (the ones that measure maths level are left out). */
  count: number;
  /** Earned since Monday. */
  week: number;
  /** Played on 4 or 5 school days this week. */
  hard: boolean;
  is_me: boolean;
}

export async function fetchAchievementsBoard(board: 'all-time' | 'week', scope: BoardScope): Promise<AchievementsRow[]> {
  const { data, error } = await supabase.rpc('achievements_board', { board, scope });
  if (error || !Array.isArray(data)) throw new FriendlyError('We couldn’t load the leaderboard.');
  return data as AchievementsRow[];
}

export interface HardWorkerRow {
  place: number;
  name: string;
  avatar: unknown;
  /** School days (Monday to Friday) with a finished game. */
  days: number;
  games: number;
  is_me: boolean;
}

export interface HardWorkers {
  rows: HardWorkerRow[];
  /** Everyone with 4 or more school days this week. */
  everyone: { name: string; avatar: unknown; days: number }[];
  season: number;
}

export async function fetchHardWorkers(board: 'week' | 'season', scope: BoardScope): Promise<HardWorkers> {
  const { data, error } = await supabase.rpc('hard_workers_board', { board, scope });
  if (error || !data || typeof data !== 'object') throw new FriendlyError('We couldn’t load the leaderboard.');
  const d = data as Partial<HardWorkers>;
  return { rows: d.rows ?? [], everyone: d.everyone ?? [], season: d.season ?? 0 };
}

export interface GameAchievements {
  game: string;
  count: number;
  /** Up to three, newest first, each with its emoji in front. */
  names: string[];
}

export async function fetchAchievementsByGame(player: string): Promise<GameAchievements[]> {
  const { data, error } = await supabase.rpc('achievements_by_game', { player });
  if (error || !Array.isArray(data)) throw new FriendlyError('We couldn’t load those achievements.');
  return data as GameAchievements[];
}

export interface GameBoardRow {
  place: number;
  name: string;
  avatar: unknown;
  /** Achievements in this game (not the ones that measure maths level). */
  count: number;
  /** Of them, earned since Monday. */
  week: number;
  /** Games of it finished. */
  games: number;
  is_me: boolean;
}

export async function fetchGameBoard(game: string, board: 'all-time' | 'week', scope: BoardScope): Promise<GameBoardRow[]> {
  const { data, error } = await supabase.rpc('game_board', { game, board, scope });
  if (error || !Array.isArray(data)) throw new FriendlyError('We couldn’t load the leaderboard.');
  return data as GameBoardRow[];
}

export interface TrophiesRow {
  place: number;
  name: string;
  avatar: unknown;
  /** Different trophies held. */
  count: number;
  /** Every win (a trophy won in two seasons counts twice). */
  wins: number;
  /** Wins this hub season. */
  season: number;
  is_me: boolean;
}

export async function fetchTrophiesBoard(board: 'all-time' | 'season', scope: BoardScope): Promise<TrophiesRow[]> {
  const { data, error } = await supabase.rpc('trophies_board', { board, scope });
  if (error || !Array.isArray(data)) throw new FriendlyError('We couldn’t load the leaderboard.');
  return data as TrophiesRow[];
}

/** One of a schoolmate's trophies, for their row on the trophies board. */
export interface TheirTrophy {
  trophy: string;
  title: string;
  how: string;
  game: string;
  kind: 'trophy' | 'picture';
  tier: Tier;
  wins: number;
}

export async function fetchTrophiesOf(player: string): Promise<TheirTrophy[]> {
  const { data, error } = await supabase.rpc('trophies_of', { player });
  if (error || !Array.isArray(data)) throw new FriendlyError('We couldn’t load those trophies.');
  return data as TheirTrophy[];
}

/** A trophy won at my school this week, for the home page strip. `name` is null for a pupil without a made-up name. */
export interface RecentTrophy {
  trophy: string;
  title: string;
  how: string;
  game: string;
  kind: 'trophy' | 'picture';
  tier: Tier;
  name: string | null;
  avatar: unknown;
  at: string;
}

/** The recentTrophies part of my_home_page, read safely. */
export function readRecentTrophies(raw: unknown): RecentTrophy[] {
  return Array.isArray(raw)
    ? raw.filter((t): t is RecentTrophy => !!t && typeof t === 'object' && typeof (t as RecentTrophy).trophy === 'string')
    : [];
}


/** One thing a game's board can rank (public.game_measures, docs/game-guide/11-leaderboards.md). */
export interface GameMeasure {
  id: string;
  label: string;
  emoji: string;
  /** `time` (the value is seconds) or the word after the number. */
  unit: string;
  decimals: number;
  /** Smaller is better (a fastest time). */
  lower: boolean;
  about: string;
}

export interface GameBestRow {
  place: number;
  name: string;
  avatar: unknown;
  value: number;
  is_me: boolean;
}

export interface GameBests {
  /** Everything this game ranks besides achievements; empty for a game with none. */
  measures: GameMeasure[];
  measure: string | null;
  rows: GameBestRow[];
}

/** A game's best scores: the measure asked for, or its first one (null). */
export async function fetchGameBests(game: string, measure: string | null, scope: BoardScope): Promise<GameBests> {
  const { data, error } = await supabase.rpc('game_bests_board', { game, measure, scope });
  if (error || !data || typeof data !== 'object') throw new FriendlyError('We couldn’t load the leaderboard.');
  const d = data as Partial<GameBests>;
  return { measures: d.measures ?? [], measure: d.measure ?? null, rows: d.rows ?? [] };
}

/** A best as pupils read it: 1:23.4 for a time, 12,345 points for the rest. */
export function bestWords(value: number, measure: Pick<GameMeasure, 'unit' | 'decimals'>): string {
  if (measure.unit !== 'time') {
    const n = value.toLocaleString('en-NZ', { minimumFractionDigits: measure.decimals, maximumFractionDigits: measure.decimals });
    // "1 star", "1 match", never "1 stars".
    const unit = value === 1 ? measure.unit.replace(/(ch|sh)es$|([a-z]{2})s$/, '$1$2') : measure.unit;
    return `${n} ${unit}`;
  }
  const tenths = Math.round(value * 10 ** measure.decimals);
  const perMinute = 60 * 10 ** measure.decimals;
  const secs = ((tenths % perMinute) / 10 ** measure.decimals).toFixed(measure.decimals);
  return `${Math.floor(tenths / perMinute)}:${secs.padStart(measure.decimals ? 3 + measure.decimals : 2, '0')}`;
}
