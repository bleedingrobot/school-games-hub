/**
 * Squirm’s talking to the server (docs/SQUIRM-PLAN.md). The `squirm` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/squirm/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type SquirmBackend } from '../games/squirm/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveSquirm: SquirmBackend = fromServer(async (body) => {
  return askGameFunction('squirm', body, 'Squirm couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchSquirmEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['squirm_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Squirm settings.');
  return (row as Record<string, unknown>).squirm_enabled === true;
}

/** Saves the switch (teacher_set_squirm, in the server migration). */
export async function saveSquirmEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_squirm' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
