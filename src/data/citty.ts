/**
 * Citty's talking to the server (docs/CITTY-PLAN.md). The `citty` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/citty/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type CittyBackend } from '../games/citty/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveCitty: CittyBackend = fromServer(async (body) => {
  return askGameFunction('citty', body, 'Citty couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchCittyEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['citty_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Citty settings.');
  return (row as Record<string, unknown>).citty_enabled === true;
}

/** Saves the switch (teacher_set_citty, in the server migration). */
export async function saveCittyEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_citty' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
