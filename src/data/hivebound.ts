/**
 * Hivebound’s talking to the server (docs/HIVEBOUND-PLAN.md). The `hivebound` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/hivebound/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type HiveboundBackend } from '../games/hivebound/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveHivebound: HiveboundBackend = fromServer(async (body) => {
  return askGameFunction('hivebound', body, 'Hivebound couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchHiveboundEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['hivebound_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Hivebound settings.');
  return (row as Record<string, unknown>).hivebound_enabled === true;
}

/** Saves the switch (teacher_set_hivebound, in the server migration). */
export async function saveHiveboundEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_hivebound' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
