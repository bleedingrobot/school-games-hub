/**
 * Cozy Island's talking to the server (docs/COZY-PLAN.md). The `cozy` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/cozy/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type CozyBackend } from '../games/cozy/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveCozy: CozyBackend = fromServer(async (body) => {
  return askGameFunction('cozy', body, 'Cozy Island couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchCozyEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['cozy_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Cozy Island settings.');
  return (row as Record<string, unknown>).cozy_enabled === true;
}

/** Saves the switch (teacher_set_cozy, in the server migration). */
export async function saveCozyEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_cozy' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
