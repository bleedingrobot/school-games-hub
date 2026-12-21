/**
 * Wobble Rush's talking to the server (docs/WOBBLE-PLAN.md). The `wobble` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/wobble/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type WobbleBackend } from '../games/wobble/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveWobble: WobbleBackend = fromServer(async (body) => {
  return askGameFunction('wobble', body, 'Wobble Rush couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchWobbleEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['wobble_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Wobble Rush settings.');
  return (row as Record<string, unknown>).wobble_enabled === true;
}

/** Saves the switch (teacher_set_wobble, in the server migration). */
export async function saveWobbleEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_wobble' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
