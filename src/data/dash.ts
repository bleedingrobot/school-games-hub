/** Delivery Dash's teacher switch (its questions, saves and matches go through the shared src/data/duo.ts). */
import { supabase } from '../lib/supabase';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

export async function fetchDashEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['dash_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Delivery Dash settings.');
  return (row as Record<string, unknown>).dash_enabled === true;
}

/** Saves the switch (teacher_set_dash, in the game's migration). */
export async function saveDashEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_dash' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
