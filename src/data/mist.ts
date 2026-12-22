/**
 * Marble Mist’s talking to the server (docs/MIST-PLAN.md). The `mist` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/mist/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type MistBackend } from '../games/mist/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveMist: MistBackend = fromServer(async (body) => {
  return askGameFunction('mist', body, 'Marble Mist couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchMistEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['mist_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Marble Mist settings.');
  return (row as Record<string, unknown>).mist_enabled === true;
}

/** Saves the switch (teacher_set_mist, in the server migration). */
export async function saveMistEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_mist' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
