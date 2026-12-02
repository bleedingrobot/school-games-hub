/**
 * Iron Thunder's best-lap board on the 🎮 Game boards tab (migration 20261203083727_iron_rewards.sql): own school, pupils
 * only, the fastest Time Trial lap on one track. Times only, never maths.
 */
import { supabase } from '../lib/supabase';
import type { BoardScope } from './boards';
import { FriendlyError } from './profile';

/** The 4 tracks pupils race (shared/iron/race.ts RACE_TRACKS), named here so the board doesn't load the tracks. */
export const IRON_BOARD_TRACKS = [
  { id: 'scrapyard', name: 'Scrapyard' },
  { id: 'foundry', name: 'Steel Foundry' },
  { id: 'canyon', name: 'Desert Canyon' },
  { id: 'docks', name: 'Night Docks' },
] as const;

export interface IronBoardRow {
  place: number;
  name: string;
  avatar: unknown;
  /** Best lap in steps (30 a second). */
  lap: number;
  is_me: boolean;
}

/** The top 10 on one track, and the caller if they are further down. */
export async function fetchIronBoard(scope: BoardScope, track: string): Promise<IronBoardRow[]> {
  const { data, error } = await supabase.rpc('iron_board', { scope, track });
  if (error || !data) throw new FriendlyError('We couldn’t load the leaderboard.');
  return data as IronBoardRow[];
}

/** A lap time as m:ss.t. */
export function lapWords(steps: number): string {
  const t = steps / 30;
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return `${m}:${s < 10 ? '0' : ''}${s.toFixed(1)}`;
}
