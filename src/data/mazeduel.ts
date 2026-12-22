/** Maze Duel's teacher switch (docs/MAZEDUEL-PLAN.md). The game itself talks to the shared `duo` function (./duo.ts). */
import { supabase } from '../lib/supabase';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

export async function fetchMazeDuelEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['mazeduel_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Maze Duel settings.');
  return (row as Record<string, unknown>).mazeduel_enabled === true;
}

/** Saves the switch (teacher_set_mazeduel, in the server migration). */
export async function saveMazeDuelEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_mazeduel' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
