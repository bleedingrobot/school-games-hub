/** Literacy talking to the database (migration 20261226143730): the subject picked, and the player's own literacy records. */
import type { LiteracyFact } from '../../shared/literacy/skills';
import { supabase } from '../lib/supabase';
import { FriendlyError } from './profile';

/** Saves Maths or Literacy, so the games that have both know which to ask. */
export async function saveMySubject(subject: 'maths' | 'literacy'): Promise<void> {
  const { error } = await supabase.rpc('set_my_subject' as never, { subject } as never);
  if (error) throw new FriendlyError('We couldn’t save your pick.');
}

export async function fetchMyLiteracy(): Promise<LiteracyFact[]> {
  const { data, error } = await supabase.rpc('my_literacy' as never);
  if (error || !Array.isArray(data)) throw new FriendlyError('We couldn’t load your literacy ladder.');
  return data as LiteracyFact[];
}
