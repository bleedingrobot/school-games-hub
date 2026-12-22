/** Tandem Drift' teacher switch (its questions, saves and matches go through the shared src/data/duo.ts). */
import { supabase } from '../lib/supabase';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

export async function fetchTandemEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['tandem_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Tandem Drift settings.');
  return (row as Record<string, unknown>).tandem_enabled === true;
}

/** Saves the switch (teacher_set_tandem, in the game's migration). */
export async function saveTandemEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_tandem' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
