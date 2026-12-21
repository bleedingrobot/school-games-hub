/**
 * Snap Safari’s talking to the server (docs/SAFARI-PLAN.md). The `safari` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/safari/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type SafariBackend } from '../games/safari/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveSafari: SafariBackend = fromServer(async (body) => {
  return askGameFunction('safari', body, 'Snap Safari couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchSafariEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['safari_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Snap Safari settings.');
  return (row as Record<string, unknown>).safari_enabled === true;
}

/** Saves the switch (teacher_set_safari, in the server migration). */
export async function saveSafariEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_safari' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
