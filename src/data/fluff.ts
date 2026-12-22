/**
 * Fists of Fluff's talking to the server (docs/FLUFF-PLAN.md). The `fluff` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/fluff/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type FluffBackend } from '../games/fluff/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveFluff: FluffBackend = fromServer(async (body) => {
  return askGameFunction('fluff', body, 'Fists of Fluff couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchFluffEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['fluff_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Fists of Fluff settings.');
  return (row as Record<string, unknown>).fluff_enabled === true;
}

/** Saves the switch (teacher_set_fluff, in the server migration). */
export async function saveFluffEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_fluff' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
