/**
 * Overdrive Riot's talking to the server (docs/OVERDRIVE-PLAN.md). The `overdrive` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/overdrive/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type OverdriveBackend } from '../games/overdrive/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveOverdrive: OverdriveBackend = fromServer(async (body) => {
  return askGameFunction('overdrive', body, 'Overdrive Riot couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchOverdriveEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['overdrive_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Overdrive Riot settings.');
  return (row as Record<string, unknown>).overdrive_enabled === true;
}

/** Saves the switch (teacher_set_overdrive, in the server migration). */
export async function saveOverdriveEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_overdrive' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
