/**
 * Sky Bashers's talking to the server (docs/BASHERS-PLAN.md). The `bashers` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/bashers/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type BashersBackend } from '../games/bashers/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveBashers: BashersBackend = fromServer(async (body) => {
  return askGameFunction('bashers', body, 'Sky Bashers couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchBashersEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['bashers_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Sky Bashers settings.');
  return (row as Record<string, unknown>).bashers_enabled === true;
}

/** Saves the switch (teacher_set_bashers, in the server migration). */
export async function saveBashersEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_bashers' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
