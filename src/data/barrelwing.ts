/**
 * Barrelwing's talking to the server (docs/BARRELWING-PLAN.md). The `barrelwing` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/barrelwing/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type BarrelwingBackend } from '../games/barrelwing/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveBarrelwing: BarrelwingBackend = fromServer(async (body) => {
  return askGameFunction('barrelwing', body, 'Barrelwing couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchBarrelwingEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['barrelwing_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Barrelwing settings.');
  return (row as Record<string, unknown>).barrelwing_enabled === true;
}

/** Saves the switch (teacher_set_barrelwing, in the server migration). */
export async function saveBarrelwingEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_barrelwing' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
