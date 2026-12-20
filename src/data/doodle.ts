/**
 * Doodle Drive’s talking to the server (docs/DOODLE-PLAN.md). The `doodle` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/doodle/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type DoodleBackend } from '../games/doodle/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveDoodle: DoodleBackend = fromServer(async (body) => {
  return askGameFunction('doodle', body, 'Doodle Drive couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchDoodleEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['doodle_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Doodle Drive settings.');
  return (row as Record<string, unknown>).doodle_enabled === true;
}

/** Saves the switch (teacher_set_doodle, in the server migration). */
export async function saveDoodleEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_doodle' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
