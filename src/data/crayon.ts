/**
 * Crayon Contraptions’s talking to the server (docs/CRAYON-PLAN.md). The `crayon` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/crayon/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type CrayonBackend } from '../games/crayon/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveCrayon: CrayonBackend = fromServer(async (body) => {
  return askGameFunction('crayon', body, 'Crayon Contraptions couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchCrayonEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['crayon_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Crayon Contraptions settings.');
  return (row as Record<string, unknown>).crayon_enabled === true;
}

/** Saves the switch (teacher_set_crayon, in the server migration). */
export async function saveCrayonEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_crayon' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
