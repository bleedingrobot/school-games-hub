/**
 * Merry’s Big Escape's talking to the server (docs/MERRY-PLAN.md). The `merry` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/merry/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type MerryBackend } from '../games/merry/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveMerry: MerryBackend = fromServer(async (body) => {
  return askGameFunction('merry', body, 'Merry’s Big Escape couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchMerryEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['merry_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Merry’s Big Escape settings.');
  return (row as Record<string, unknown>).merry_enabled === true;
}

/** Saves the switch (teacher_set_merry, in the server migration). */
export async function saveMerryEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_merry' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
