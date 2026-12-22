/** Sea Battle's switch for teachers (docs/SEABATTLE-PLAN.md). The game itself talks to the shared `duo` function (src/data/duo.ts). */
import { supabase } from '../lib/supabase';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

export async function fetchSeaBattleEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['seabattle_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Sea Battle settings.');
  return (row as Record<string, unknown>).seabattle_enabled === true;
}

/** Saves the switch (teacher_set_seabattle, in the server migration). */
export async function saveSeaBattleEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_seabattle' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
