/**
 * Demolition Derby's talking to the server (docs/DERBY-PLAN.md). The `derby` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/derby/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type DerbyBackend } from '../games/derby/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveDerby: DerbyBackend = fromServer(async (body) => {
  return askGameFunction('derby', body, 'Demolition Derby couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchDerbyEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['derby_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Demolition Derby settings.');
  return (row as Record<string, unknown>).derby_enabled === true;
}

/** Saves the switch (teacher_set_derby, in the server migration). */
export async function saveDerbyEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_derby' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
