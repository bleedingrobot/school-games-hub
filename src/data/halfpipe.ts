/**
 * Skateboard Halfpipe’s talking to the server (docs/HALFPIPE-PLAN.md). The `halfpipe` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/halfpipe/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type HalfpipeBackend } from '../games/halfpipe/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveHalfpipe: HalfpipeBackend = fromServer(async (body) => {
  return askGameFunction('halfpipe', body, 'Skateboard Halfpipe couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchHalfpipeEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['halfpipe_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Skateboard Halfpipe settings.');
  return (row as Record<string, unknown>).halfpipe_enabled === true;
}

/** Saves the switch (teacher_set_halfpipe, in the server migration). */
export async function saveHalfpipeEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_halfpipe' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
