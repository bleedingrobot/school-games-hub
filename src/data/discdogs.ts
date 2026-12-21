/**
 * Disc Dogs' talking to the server (docs/DISCDOGS-PLAN.md). The `discdogs` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/discdogs/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type DiscDogsBackend } from '../games/discdogs/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveDiscDogs: DiscDogsBackend = fromServer(async (body) => {
  return askGameFunction('discdogs', body, 'Disc Dogs couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchDiscDogsEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['discdogs_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Disc Dogs settings.');
  return (row as Record<string, unknown>).discdogs_enabled === true;
}

/** Saves the switch (teacher_set_discdogs, in the server migration). */
export async function saveDiscDogsEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_discdogs' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
