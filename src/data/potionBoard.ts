/**
 * Potion Shop's coins-a-second board on the 🎮 Game boards tab (migration 20261129114126_potion_board.sql): own school,
 * pupils only, ranked by the shop's coins a second at full speed, then coins made in all.
 */
import { supabase } from '../lib/supabase';
import type { BoardScope } from './boards';
import { FriendlyError } from './profile';

export interface PotionBoardRow {
  place: number;
  name: string;
  avatar: unknown;
  /** Coins a second at full speed. */
  speed: number;
  /** Coins made in all. */
  made: number;
  is_me: boolean;
}

/** The top 10, and the caller if they are further down. */
export async function fetchPotionBoard(scope: BoardScope): Promise<PotionBoardRow[]> {
  const { data, error } = await supabase.rpc('potion_board', { scope });
  if (error || !data) throw new FriendlyError('We couldn’t load the leaderboard.');
  return data as PotionBoardRow[];
}

export interface PotionStonesRow {
  place: number;
  name: string;
  avatar: unknown;
  stones: number;
  /** New shops opened. */
  shops: number;
  is_me: boolean;
}

/** Most moonstones (then new shops opened): the top 10, and the caller if they are further down. */
export async function fetchPotionStonesBoard(scope: BoardScope): Promise<PotionStonesRow[]> {
  const { data, error } = await supabase.rpc('potion_stones_board', { scope });
  if (error || !data) throw new FriendlyError('We couldn’t load the leaderboard.');
  return data as PotionStonesRow[];
}
