/** Dodgeball Duel's teacher switch (its questions, saves and matches go through the shared src/data/duo.ts). */
import { supabase } from '../lib/supabase';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

export async function fetchDodgeEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['dodge_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Dodgeball Duel settings.');
  return (row as Record<string, unknown>).dodge_enabled === true;
}

/** Saves the switch (teacher_set_dodge, in the game's migration). */
export async function saveDodgeEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_dodge' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
