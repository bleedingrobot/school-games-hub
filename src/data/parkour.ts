/**
 * Parkour Universe's talking to the server (docs/PARKOUR-PLAN.md). The `parkour` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/parkour/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type ParkourBackend } from '../games/parkour/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveParkour: ParkourBackend = fromServer(async (body) => {
  return askGameFunction('parkour', body, 'Parkour Universe couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchParkourEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['parkour_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Parkour Universe settings.');
  return (row as Record<string, unknown>).parkour_enabled === true;
}

/** Saves the switch (teacher_set_parkour, in the server migration). */
export async function saveParkourEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_parkour' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
