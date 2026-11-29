/**
 * Neon Jump's Fastest robots board on the 🎮 Game boards tab (migration 20261129144003_neonjump.sql): own school, pupils
 * only, ranked by levels finished, then the total of their best times. Times only, never maths.
 */
import { supabase } from '../lib/supabase';
import type { BoardScope } from './boards';
import { FriendlyError } from './profile';

export interface NeonJumpBoardRow {
  place: number;
  name: string;
  avatar: unknown;
  /** Levels finished. */
  levels: number;
  /** The total of their best times on those levels, in seconds. */
  seconds: number;
  is_me: boolean;
}

/** The top 10, and the caller if they are further down. */
export async function fetchNeonJumpBoard(scope: BoardScope): Promise<NeonJumpBoardRow[]> {
  const { data, error } = await supabase.rpc('neonjump_board', { scope });
  if (error || !data) throw new FriendlyError('We couldn’t load the leaderboard.');
  return data as NeonJumpBoardRow[];
}
