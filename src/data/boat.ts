/**
 * Paper Boat's talking to the server (docs/BOAT-PLAN.md). The `boat` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/boat/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type BoatBackend } from '../games/boat/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveBoat: BoatBackend = fromServer(async (body) => {
  return askGameFunction('boat', body, 'Paper Boat couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchBoatEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['boat_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Paper Boat settings.');
  return (row as Record<string, unknown>).boat_enabled === true;
}

/** Saves the switch (teacher_set_boat, in the server migration). */
export async function saveBoatEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_boat' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
