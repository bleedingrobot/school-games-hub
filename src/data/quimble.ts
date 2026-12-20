/**
 * Quimbleshaw’s talking to the server (docs/QUIMBLE-PLAN.md). The `quimble` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/quimble/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type QuimbleBackend } from '../games/quimble/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveQuimble: QuimbleBackend = fromServer(async (body) => {
  return askGameFunction('quimble', body, 'Quimbleshaw couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchQuimbleEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['quimble_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Quimbleshaw settings.');
  return (row as Record<string, unknown>).quimble_enabled === true;
}

/** Saves the switch (teacher_set_quimble, in the server migration). */
export async function saveQuimbleEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_quimble' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
