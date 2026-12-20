/**
 * Deep Salvage's talking to the server (docs/SALVAGE-PLAN.md). The `salvage` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/salvage/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type SalvageBackend } from '../games/salvage/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveSalvage: SalvageBackend = fromServer(async (body) => {
  return askGameFunction('salvage', body, 'Deep Salvage couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchSalvageEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['salvage_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Deep Salvage settings.');
  return (row as Record<string, unknown>).salvage_enabled === true;
}

/** Saves the switch (teacher_set_salvage, in the server migration). */
export async function saveSalvageEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_salvage' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
