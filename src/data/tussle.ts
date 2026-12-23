/** Tower Tussle's switch for teachers (docs/TUSSLE-PLAN.md). The game itself talks to the shared `duo` function (src/data/duo.ts). */
import { supabase } from '../lib/supabase';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

export async function fetchTussleEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['tussle_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Tower Tussle settings.');
  return (row as Record<string, unknown>).tussle_enabled === true;
}

/** Saves the switch (teacher_set_tussle, in the server migration). */
export async function saveTussleEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_tussle' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
