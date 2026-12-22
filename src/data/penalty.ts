/** Penalty Shootout's switch on the teacher's Games tab (docs/PENALTY-PLAN.md). Playing goes through src/data/duo.ts. */
import { supabase } from '../lib/supabase';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

export async function fetchPenaltyEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['penalty_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Penalty Shootout settings.');
  return (row as Record<string, unknown>).penalty_enabled === true;
}

/** Saves the switch (teacher_set_penalty, in the game's migration). */
export async function savePenaltyEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_penalty' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
