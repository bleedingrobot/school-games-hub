/**
 * Cranky Coop’s talking to the server (docs/CRANKY-PLAN.md). The `cranky` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/cranky/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type CrankyBackend } from '../games/cranky/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveCranky: CrankyBackend = fromServer(async (body) => {
  return askGameFunction('cranky', body, 'Cranky Coop couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchCrankyEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['cranky_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Cranky Coop settings.');
  return (row as Record<string, unknown>).cranky_enabled === true;
}

/** Saves the switch (teacher_set_cranky, in the server migration). */
export async function saveCrankyEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_cranky' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
