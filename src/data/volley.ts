/** Blobby Beach Volley's teacher switch (docs/VOLLEY-PLAN.md). The game itself talks to the shared `duo` function (./duo.ts). */
import { supabase } from '../lib/supabase';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

export async function fetchVolleyEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['volley_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Blobby Beach Volley settings.');
  return (row as Record<string, unknown>).volley_enabled === true;
}

/** Saves the switch (teacher_set_volley, in the game's migration). */
export async function saveVolleyEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_volley' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
