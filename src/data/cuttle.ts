/** Cuttle Cove's switch for teachers (docs/CUTTLE-PLAN.md). The game itself talks to the shared `duo` function (src/data/duo.ts). */
import { supabase } from '../lib/supabase';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

export async function fetchCuttleEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['cuttle_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Cuttle Cove settings.');
  return (row as Record<string, unknown>).cuttle_enabled === true;
}

/** Saves the switch (teacher_set_cuttle, in the server migration). */
export async function saveCuttleEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_cuttle' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
