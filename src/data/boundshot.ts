/** The teacher's Boundshot switch (docs/BOUNDSHOT-PLAN.md). Playing talks to the shared `duo` function (./duo.ts). */
import { supabase } from '../lib/supabase';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

export async function fetchBoundshotEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['boundshot_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Boundshot settings.');
  return (row as Record<string, unknown>).boundshot_enabled === true;
}

export async function saveBoundshotEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_boundshot' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
