/**
 * Snowball Siege's talking to the server (docs/SIEGE-PLAN.md). The `siege` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/siege/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type SiegeBackend } from '../games/siege/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveSiege: SiegeBackend = fromServer(async (body) => {
  return askGameFunction('siege', body, 'Snowball Siege couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchSiegeEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['siege_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Snowball Siege settings.');
  return (row as Record<string, unknown>).siege_enabled === true;
}

/** Saves the switch (teacher_set_siege, in the server migration). */
export async function saveSiegeEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_siege' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
