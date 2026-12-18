/**
 * Snack Hole's talking to the server (docs/SNACK-PLAN.md). The `snack` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/snack/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type SnackBackend } from '../games/snack/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveSnack: SnackBackend = fromServer(async (body) => {
  return askGameFunction('snack', body, 'Snack Hole couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchSnackEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['snack_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Snack Hole settings.');
  return (row as Record<string, unknown>).snack_enabled === true;
}

/** Saves the switch (teacher_set_snack, in the server migration). */
export async function saveSnackEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_snack' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
