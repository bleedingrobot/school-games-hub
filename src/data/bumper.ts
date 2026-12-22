/**
 * Bumper Car Battle's talking to the server (docs/BUMPER-PLAN.md). The `bumper` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/bumper/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type BumperBackend } from '../games/bumper/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveBumper: BumperBackend = fromServer(async (body) => {
  return askGameFunction('bumper', body, 'Bumper Car Battle couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchBumperEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['bumper_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Bumper Car Battle settings.');
  return (row as Record<string, unknown>).bumper_enabled === true;
}

/** Saves the switch (teacher_set_bumper, in the server migration). */
export async function saveBumperEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_bumper' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
