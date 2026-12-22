/** Toot Together' teacher switch (its questions, saves and matches go through the shared src/data/duo.ts). */
import { supabase } from '../lib/supabase';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

export async function fetchTootEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['toot_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Toot Together settings.');
  return (row as Record<string, unknown>).toot_enabled === true;
}

/** Saves the switch (teacher_set_toot, in the game's migration). */
export async function saveTootEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_toot' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
