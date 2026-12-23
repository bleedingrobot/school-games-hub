/** Rumblewild's switch for teachers (docs/RUMBLE-PLAN.md). The game itself talks to the shared `duo` function (src/data/duo.ts). */
import { supabase } from '../lib/supabase';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

export async function fetchRumbleEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['rumble_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Rumblewild settings.');
  return (row as Record<string, unknown>).rumble_enabled === true;
}

/** Saves the switch (teacher_set_rumble, in the server migration). */
export async function saveRumbleEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_rumble' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
