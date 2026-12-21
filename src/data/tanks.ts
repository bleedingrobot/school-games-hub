/**
 * Battle Tank Arena's talking to the server (docs/TANKS-PLAN.md). The `tanks` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/tanks/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type TanksBackend } from '../games/tanks/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveTanks: TanksBackend = fromServer(async (body) => {
  return askGameFunction('tanks', body, 'Battle Tank Arena couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchTanksEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['tanks_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Battle Tank Arena settings.');
  return (row as Record<string, unknown>).tanks_enabled === true;
}

/** Saves the switch (teacher_set_tanks, in the server migration). */
export async function saveTanksEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_tanks' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
