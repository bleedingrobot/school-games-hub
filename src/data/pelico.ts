/**
 * Pelico Mania's talking to the server (docs/PELICO-PLAN.md). The `pelico` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/pelico/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type PelicoBackend } from '../games/pelico/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const livePelico: PelicoBackend = fromServer(async (body) => {
  return askGameFunction('pelico', body, 'Pelico Mania couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchPelicoEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['pelico_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Pelico Mania settings.');
  return (row as Record<string, unknown>).pelico_enabled === true;
}

/** Saves the switch (teacher_set_pelico, in the server migration). */
export async function savePelicoEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_pelico' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
